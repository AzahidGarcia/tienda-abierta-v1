import { NextResponse } from 'next/server'
import {
  validarMensajes, armarPeticion, leerRespuesta, respuestaDemo, instruccionesSistema,
  LIMITES_ASISTENTE,
} from '@tienda/shared/asistente'
import { siteConfig } from '@tienda/shared/site-config'
import { leerSesionStaff } from '@/lib/auth'
import { configAsistente } from '@/lib/asistente'
import { permitirUso } from '@/lib/limite-uso'

// ============================================================
// POST /api/asistente — el asistente de IA interno del panel.
//
// Recibe { mensajes: [{ rol, texto }], ruta } desde components/asistente,
// le pregunta al proveedor configurado (ASISTENTE_PROVEEDOR) y devuelve
// { respuesta } o { error }.
//
// PRIVACIDAD: no se lee la base de datos. Al proveedor solo le llega lo que
// la persona escribió y las instrucciones de instruccionesSistema() (nombre
// de la tienda, nicho y guía del panel). Tampoco se guarda la conversación.
// ============================================================

// Mensaje igual para cualquier falla del proveedor: el detalle va a la consola del servidor
const ERROR_PROVEEDOR = 'El asistente no pudo responder. Revisa la configuración del proveedor.'

export async function POST(req: Request) {
  // 1. Solo cuentas activas del equipo (el proxy ya lo revisó; se vuelve a revisar aquí)
  const sesion = await leerSesionStaff()
  if (sesion.estado === 'sin-sesion') {
    return NextResponse.json({ error: 'Inicia sesión en el panel.' }, { status: 401 })
  }
  if (sesion.estado === 'no-staff') {
    return NextResponse.json({ error: 'Tu cuenta no es del equipo.' }, { status: 403 })
  }

  // 2. ¿Está configurado?
  const config = configAsistente()
  if (!config.activo) {
    return NextResponse.json({ error: 'El asistente no está configurado.' }, { status: 503 })
  }

  // 3. Límite de uso por persona
  if (!permitirUso(`asistente:${sesion.user.id}`, LIMITES_ASISTENTE.mensajesPorMinuto)) {
    return NextResponse.json({ error: 'Enviaste muchos mensajes seguidos. Espera un minuto.' }, { status: 429 })
  }

  // 4. Validar lo que llegó del navegador
  let cuerpo: unknown
  try {
    cuerpo = await req.json()
  } catch {
    return NextResponse.json({ error: 'Petición inválida.' }, { status: 400 })
  }
  const validacion = validarMensajes(cuerpo)
  if (!validacion.ok) {
    return NextResponse.json({ error: validacion.error }, { status: 400 })
  }
  const { mensajes, ruta } = validacion

  // 5. Modo demo: responde sin llamar a nadie (para probar la interfaz)
  if (config.proveedor === 'demo') {
    return NextResponse.json({ respuesta: respuestaDemo(mensajes[mensajes.length - 1].texto) })
  }

  // 6. Preguntarle al proveedor, con tiempo máximo
  const sistema = instruccionesSistema({ nombre: siteConfig.name, nicho: siteConfig.nicho, ruta })
  const { url, init } = armarPeticion(config, sistema, mensajes)

  // Quita la llave de cualquier texto antes de escribirlo en la consola
  const sinLlave = (texto: string) => (config.llave ? texto.split(config.llave).join('***') : texto)

  const control = new AbortController()
  const temporizador = setTimeout(() => control.abort(), LIMITES_ASISTENTE.tiempoMaxMs)
  try {
    const res = await fetch(url, { ...init, signal: control.signal, cache: 'no-store' })
    const texto = await res.text()

    if (!res.ok) {
      // Se registra el código y el inicio del error del proveedor (nunca la llave ni los mensajes)
      console.error(`[asistente] ${config.proveedor} respondió ${res.status}: ${sinLlave(texto.slice(0, 500))}`)
      return NextResponse.json({ error: ERROR_PROVEEDOR }, { status: 502 })
    }

    let json: unknown = null
    try { json = JSON.parse(texto) } catch { /* se trata abajo como respuesta vacía */ }
    const respuesta = leerRespuesta(config.proveedor, json)
    if (!respuesta) {
      console.error(`[asistente] ${config.proveedor} respondió sin texto (modelo ${config.modelo})`)
      return NextResponse.json({ error: ERROR_PROVEEDOR }, { status: 502 })
    }

    return NextResponse.json({ respuesta })
  } catch (e) {
    const motivo = control.signal.aborted
      ? `no respondió en ${LIMITES_ASISTENTE.tiempoMaxMs / 1000} s`
      : sinLlave(e instanceof Error ? e.message : String(e))
    // Se anota solo el servidor (host), no la dirección completa
    console.error(`[asistente] no se pudo llamar a ${config.proveedor} (${url.split('/')[2] ?? ''}): ${motivo}`)
    return NextResponse.json({ error: ERROR_PROVEEDOR }, { status: control.signal.aborted ? 504 : 502 })
  } finally {
    clearTimeout(temporizador)
  }
}
