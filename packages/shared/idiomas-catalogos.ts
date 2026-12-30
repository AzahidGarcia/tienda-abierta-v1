// ============================================================
// @tienda/shared/idiomas-catalogos — junta los .json de packages/shared/idiomas/.
//
// SOLO SERVIDOR: si lo importas en un componente 'use client', el navegador
// descarga todos los idiomas. Al navegador solo le llega el catálogo activo,
// por <ProveedorIdioma> (idiomas-react.tsx).
//
// Para agregar un idioma: agrégalo a IDIOMAS (idiomas.ts), crea su .json e
// impórtalo aquí. El español no lleva archivo: las claves ya son el español.
// ============================================================

import { crearTraductor, resolverCatalogo, type Catalogo, type Idioma, type Traductor } from './idiomas.ts'
import de from './idiomas/de.json' with { type: 'json' }
import en from './idiomas/en.json' with { type: 'json' }
import enGB from './idiomas/en-GB.json' with { type: 'json' }
import es419 from './idiomas/es-419.json' with { type: 'json' }
import ja from './idiomas/ja.json' with { type: 'json' }
import ptBR from './idiomas/pt-BR.json' with { type: 'json' }
import ptPT from './idiomas/pt-PT.json' with { type: 'json' }
import zhCN from './idiomas/zh-CN.json' with { type: 'json' }

const CATALOGOS: Partial<Record<Idioma, Catalogo>> = {
  'de': de, 'en': en, 'en-GB': enGB, 'es-419': es419,
  'ja': ja, 'pt-BR': ptBR, 'pt-PT': ptPT, 'zh-CN': zhCN,
}

/** Catálogo de un idioma, con lo que hereda de su padre (pt-PT ← pt-BR). */
export function catalogoDe(idioma: Idioma): Catalogo {
  return resolverCatalogo(idioma, CATALOGOS)
}

// Cada traductor se arma una sola vez por proceso
const traductores = new Map<Idioma, Traductor>()

export function traductorDe(idioma: Idioma): Traductor {
  let traductor = traductores.get(idioma)
  if (!traductor) {
    traductor = crearTraductor(idioma, catalogoDe(idioma))
    traductores.set(idioma, traductor)
  }
  return traductor
}
