// ============================================================
// @tienda/shared/idiomas-partes — frases con negritas o enlaces adentro.
//
// La frase se traduce completa y las marcas <1>…</1> dicen dónde va cada
// parte, así cada idioma puede moverla de lugar:
//     conPartes(t('Tu pedido <1>{numero}</1> quedó registrado.', { numero }),
//               { 1: texto => <strong>{texto}</strong> })
// Sirve igual en componentes de servidor y de cliente. El texto lo pinta
// React, así que nada se interpreta como HTML.
// ============================================================

import { createElement, Fragment, type ReactNode } from 'react'

export function conPartes(frase: string, partes: Record<number, (texto: string) => ReactNode>): ReactNode[] {
  // split con dos grupos: [texto, número, contenido, texto, número, contenido, …]
  const pedazos = frase.split(/<(\d+)>([\s\S]*?)<\/\1>/)
  const salida: ReactNode[] = []
  for (let i = 0; i < pedazos.length; i += 3) {
    if (pedazos[i]) salida.push(pedazos[i])
    if (i + 2 < pedazos.length) {
      const pintar = partes[Number(pedazos[i + 1])]
      const contenido = pedazos[i + 2]
      salida.push(createElement(Fragment, { key: i }, pintar ? pintar(contenido) : contenido))
    }
  }
  return salida
}
