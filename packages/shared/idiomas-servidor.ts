// ============================================================
// @tienda/shared/idiomas-servidor — el idioma de quien hace la petición.
//
// Para páginas, layouts, server actions y rutas de API de las dos apps:
//     const { t, tn, locale } = await leerTraductor()
// Es de los pocos archivos de este paquete que dependen de Next (cookies()).
// En componentes 'use client' usa useIdioma() (idiomas-react.tsx).
// ============================================================

import type { Metadata } from 'next'
import { cookies, headers } from 'next/headers'
import {
  COOKIE_IDIOMA, COOKIE_IDIOMA_SYNC, elegirIdioma, esIdioma, opcionesCookieIdioma, opcionesCookieSync,
  type Idioma, type Traductor,
} from './idiomas.ts'
import { traductorDe } from './idiomas-catalogos.ts'

/**
 * Idioma general de la plataforma: el que fija un admin en Panel → Configuración
 * (app_config, llave "idioma_general"). Devuelve undefined si no hay uno, si
 * faltan las variables de Supabase o si la base no responde: nunca tumba la página.
 *
 * Usa la llave pública (anon): la política config_public_read_safe_keys deja
 * leer esta llave a cualquiera (migración 008). Va con fetch directo para no
 * meter la librería de Supabase en este paquete.
 * La respuesta se guarda 10 segundos, igual que la apariencia de la tienda:
 * un cambio en el panel se nota a lo mucho 10 segundos después.
 */
export async function leerIdiomaGeneral(): Promise<string | undefined> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const llave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !llave) return undefined
  // Las llaves nuevas (sb_publishable_...) no son JWT: solo van en "apikey"
  const encabezados: Record<string, string> = { apikey: llave }
  if (!llave.startsWith('sb_')) encabezados.Authorization = `Bearer ${llave}`
  try {
    const respuesta = await fetch(`${url}/rest/v1/app_config?key=eq.idioma_general&select=value`, {
      headers: encabezados,
      next: { revalidate: 10 },
      // Una base lenta no debe detener la página: sin respuesta en 3 s, se sigue sin él
      signal: AbortSignal.timeout(3000),
    })
    if (!respuesta.ok) return undefined
    const filas = (await respuesta.json()) as { value?: unknown }[]
    const valor = Array.isArray(filas) ? filas[0]?.value : undefined
    return typeof valor === 'string' ? valor : undefined
  } catch {
    return undefined
  }
}

/**
 * Traductor de quien hace la petición. Orden: cookie del selector (que el proxy
 * ya sincronizó con el idioma guardado en su cuenta) > idioma general de la
 * plataforma > IDIOMA_POR_DEFECTO > es-MX.
 */
export async function leerTraductor(): Promise<Traductor> {
  const cookie = (await cookies()).get(COOKIE_IDIOMA)?.value
  // Si la persona ya eligió uno, no hace falta preguntar a la base
  const general = esIdioma(cookie) ? undefined : await leerIdiomaGeneral()
  return traductorDe(elegirIdioma(cookie, general, process.env.IDIOMA_POR_DEFECTO))
}

/**
 * Título de la pestaña traducido. En la página:
 *     export const generateMetadata = tituloTraducido(marca('Mis pedidos'))
 */
export function tituloTraducido(titulo: string) {
  return async (): Promise<Metadata> => ({ title: (await leerTraductor()).t(titulo) })
}

/**
 * Traductor del idioma general de la plataforma (Panel → Configuración y, si no
 * hay, IDIOMA_POR_DEFECTO). Para avisos que no lee quien hace la petición,
 * como el mensaje de Slack al equipo.
 */
export async function traductorGeneral(): Promise<Traductor> {
  return traductorDe(elegirIdioma(await leerIdiomaGeneral(), process.env.IDIOMA_POR_DEFECTO))
}

/** ¿La petición llegó por https? Detrás de un proxy (Render, Vercel) lo dice x-forwarded-proto. */
export async function conexionSegura(): Promise<boolean> {
  const proto = (await headers()).get('x-forwarded-proto') ?? ''
  return proto.split(',')[0].trim() === 'https'
}

/**
 * Pone la cookie del idioma desde una server action. Si se pasa el id del
 * usuario, también la marca de "ya sincronizado con su cuenta" (ver
 * COOKIE_IDIOMA_SYNC), para que el proxy no vuelva a consultar la base enseguida.
 */
export async function ponerCookiesIdioma(idioma: Idioma, userId?: string): Promise<void> {
  const segura = await conexionSegura()
  const almacen = await cookies()
  almacen.set(COOKIE_IDIOMA, idioma, opcionesCookieIdioma(segura))
  if (userId) almacen.set(COOKIE_IDIOMA_SYNC, userId, opcionesCookieSync(segura))
}
