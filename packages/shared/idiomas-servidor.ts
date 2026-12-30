// ============================================================
// @tienda/shared/idiomas-servidor — el idioma de quien hace la petición.
//
// Para páginas, layouts, server actions y rutas de API de las dos apps:
//     const { t, tn, locale } = await leerTraductor()
// Es de los pocos archivos de este paquete que dependen de Next (cookies()).
// En componentes 'use client' usa useIdioma() (idiomas-react.tsx).
// ============================================================

import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { COOKIE_IDIOMA, elegirIdioma, type Traductor } from './idiomas.ts'
import { traductorDe } from './idiomas-catalogos.ts'

/** Traductor del idioma elegido por la persona (cookie) o el de la instalación. */
export async function leerTraductor(): Promise<Traductor> {
  const cookie = (await cookies()).get(COOKIE_IDIOMA)?.value
  return traductorDe(elegirIdioma(cookie, process.env.IDIOMA_POR_DEFECTO))
}

/**
 * Título de la pestaña traducido. En la página:
 *     export const generateMetadata = tituloTraducido(marca('Mis pedidos'))
 */
export function tituloTraducido(titulo: string) {
  return async (): Promise<Metadata> => ({ title: (await leerTraductor()).t(titulo) })
}

/**
 * Traductor del idioma de la instalación (IDIOMA_POR_DEFECTO). Para avisos que
 * no lee quien hace la petición, como el mensaje de Slack al equipo.
 */
export function traductorDeInstalacion(): Traductor {
  return traductorDe(elegirIdioma(undefined, process.env.IDIOMA_POR_DEFECTO))
}
