import { NextResponse } from 'next/server'
import {
  validarMensajes, armarPeticion, leerRespuesta, respuestaDemo, instruccionesSistema,
  detalleParaConsola, esContenidoJson, origenPermitido, leerCuerpoConLimite, rolDelPanel,
  LIMITES_ASISTENTE,
} from '@tienda/shared/asistente'
import { siteConfig } from '@tienda/shared/site-config'
import { leerSesionStaff } from '@/lib/auth'
import { configAsistente } from '@/lib/asistente'
import { permitirUsoAsistente } from '@/lib/limite-uso'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

// ============================================================
// POST /api/asistente — el asistente de IA interno del panel.
//
// Recibe { mensajes: [{ rol, texto }], ruta } desde components/asistente,
// le pregunta al proveedor configurado (ASISTENTE_PROVEEDOR) y devuelve
// { respuesta } o { error }.
//
// PRIVACIDAD: no se lee la base de datos. Al proveedor solo le llega lo que
// la persona escribió y las instrucciones de instruccionesSistema() (nombre
// de la tienda, nicho y la guía de las pantallas de su rol). Tampoco se
// guarda la conversación: cada petición trae su propio historial y no hay
// memoria compartida entre personas.
//
// Defensas, en orden (las reglas y sus pruebas están en packages/shared/asistente.ts):
//   1. Origin de otro sitio → 403 (CSRF)
//   2. Sin sesión del equipo → 401 / 403
//   3. Sin configurar → 503
//   4. Cuerpo que no es JSON → 415; de más de 64 KB → 413
//   5. Mensajes inválidos → 400 (campos extra como proveedor o url se ignoran)
//   6. Más de 20 mensajes por minuto por persona (user_id) → 429
//   7. Tope de tokens y 30 s máximo de espera al proveedor
// Todas las respuestas llevan Cache-Control: no-store.
// ============================================================

// Mensaje igual para cualquier falla del proveedor: el detalle va a la consola del servidor
const ERROR_PROVEEDOR = marca('El asistente no pudo responder. Revisa la configuración del proveedor.')

// Respuesta JSON que ningún navegador ni proxy debe guardar en caché
function responder(datos: { respuesta: string } | { error: string }, status = 200) {
  return NextResponse.json(datos, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
}

export async function POST(req: Request) {
  const traductor = await leerTraductor()
  const { t } = traductor
  // 1. Defensa CSRF: si el navegador dice de qué sitio viene, tiene que ser este
  const hosts = [req.headers.get('host'), req.headers.get('x-forwarded-host')]
  if (!origenPermitido(req.headers.get('origin'), hosts)) {
    return responder({ error: t('Origen no permitido.') }, 403)
  }

  // 2. Solo cuentas activas del equipo (el proxy ya lo revisó; se vuelve a revisar aquí)
  const sesion = await leerSesionStaff()
  if (sesion.estado === 'sin-sesion') {
    return responder({ error: t('Inicia sesión en el panel.') }, 401)
  }
  if (sesion.estado === 'no-staff') {
    return responder({ error: t('Tu cuenta no es del equipo.') }, 403)
  }

  // 3. ¿Está configurado?
  const config = configAsistente()
  if (!config.activo) {
    return responder({ error: t('El asistente no está configurado.') }, 503)
  }

  // 4. Solo JSON y como máximo 64 KB (se cuentan los bytes reales al leer)
  if (!esContenidoJson(req.headers.get('content-type'))) {
    return responder({ error: t('La petición debe ser JSON.') }, 415)
  }
  const crudo = await leerCuerpoConLimite(req, LIMITES_ASISTENTE.cuerpoMaxBytes)
  if (crudo === null) {
    return responder({ error: t('La conversación es muy larga. Empieza una nueva.') }, 413)
  }

  // 5. Validar lo que llegó del navegador: solo se toman mensajes y ruta
  let cuerpo: unknown
  try {
    cuerpo = JSON.parse(crudo)
  } catch {
    return responder({ error: t('Petición inválida.') }, 400)
  }
  const validacion = validarMensajes(cuerpo, traductor)
  if (!validacion.ok) {
    return responder({ error: validacion.error }, 400)
  }
  const { mensajes, ruta } = validacion

  // 6. Límite de uso por persona (por user_id, nunca compartido)
  if (!permitirUsoAsistente(sesion.user.id)) {
    return responder({ error: t('Enviaste muchos mensajes seguidos. Espera un minuto.') }, 429)
  }

  // Modo demo: responde sin llamar a nadie (para probar la interfaz)
  if (config.proveedor === 'demo') {
    return responder({ respuesta: respuestaDemo(mensajes[mensajes.length - 1].texto, traductor) })
  }

  // 7. Preguntarle al proveedor, con tiempo máximo. El rol sale de la sesión
  // (nunca del cuerpo) y decide qué pantallas conoce el modelo.
  const sistema = instruccionesSistema({
    nombre: siteConfig.name,
    nicho: siteConfig.nicho,
    ruta,
    rol: rolDelPanel(sesion.staff.role),
  }, traductor)
  const { url, init } = armarPeticion(config, sistema, mensajes)

  const control = new AbortController()
  const temporizador = setTimeout(() => control.abort(), LIMITES_ASISTENTE.tiempoMaxMs)
  try {
    const res = await fetch(url, { ...init, signal: control.signal, cache: 'no-store' })
    const texto = await res.text()

    if (!res.ok) {
      // Se registra el código y el inicio del error del proveedor (nunca la llave ni los mensajes)
      console.error(`[asistente] ${config.proveedor} respondió ${res.status}: ${detalleParaConsola(texto, config.llave)}`)
      return responder({ error: t(ERROR_PROVEEDOR) }, 502)
    }

    let json: unknown = null
    try { json = JSON.parse(texto) } catch { /* se trata abajo como respuesta vacía */ }
    // Solo se toma texto: si el modelo pidiera usar una herramienta, se ignora
    const respuesta = leerRespuesta(config.proveedor, json)
    if (!respuesta) {
      console.error(`[asistente] ${config.proveedor} respondió sin texto (modelo ${config.modelo})`)
      return responder({ error: t(ERROR_PROVEEDOR) }, 502)
    }

    return responder({ respuesta })
  } catch (e) {
    const motivo = control.signal.aborted
      ? `no respondió en ${LIMITES_ASISTENTE.tiempoMaxMs / 1000} s`
      : detalleParaConsola(e instanceof Error ? e.message : String(e), config.llave)
    // Se anota solo el servidor (host), no la dirección completa
    console.error(`[asistente] no se pudo llamar a ${config.proveedor} (${url.split('/')[2] ?? ''}): ${motivo}`)
    return responder({ error: t(ERROR_PROVEEDOR) }, control.signal.aborted ? 504 : 502)
  } finally {
    clearTimeout(temporizador)
  }
}
