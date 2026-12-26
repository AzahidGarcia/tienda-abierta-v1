// ============================================================
// @tienda/shared/idiomas — el traductor de la tienda y del panel.
//
// Regla que vive aquí: la CLAVE de cada texto es el propio texto en español.
//     t('Guardar cambios')
//     t('Faltan {n} piezas', { n: 3 })
//     t('Estado', undefined, 'dirección')          ← mismo texto, otro sentido
//     tn(n, '{n} pedido', '{n} pedidos')           ← singular y plural
// Si falta la traducción sale el español: la pantalla nunca se rompe.
//
// En el catálogo (packages/shared/idiomas/<LANG>.json, clave → traducción):
//     "Guardar cambios": "Save changes"
//     "Estado||dirección": "State"                 ← texto||contexto
//     "{n} pedido": { "one": "{n} order", "other": "{n} orders" }
//                                                  ← en tn la clave es el singular
//
// Los textos de listas constantes (fuera de una función) se marcan con marca()
// y se traducen al pintarlos con t(); si se tradujeran ahí, quedarían fijos en
// el idioma del arranque.
//
// La MONEDA y la ZONA HORARIA no dependen del idioma: salen de dinero.ts y
// site-config.ts. Nunca guardes ni compares un texto ya traducido.
//
// Este archivo no lee cookies ni catálogos (así se prueba con npm test):
//   idiomas-servidor.ts  → páginas, acciones y rutas
//   idiomas-react.tsx    → componentes 'use client'
//   idiomas-catalogos.ts → los .json
// Guía completa: scripts/idiomas/README.md
// ============================================================

// Cada idioma con su nombre en su propio idioma (así sale en el selector).
export const IDIOMAS = {
  'es-MX':  'Español (México)',
  'es-419': 'Español (Latinoamérica)',
  'en':     'English',
  'en-GB':  'English (UK)',
  'zh-CN':  '简体中文',
  'ja':     '日本語',
  'pt-BR':  'Português (Brasil)',
  'pt-PT':  'Português (Portugal)',
  'de':     'Deutsch',
} as const

// "pseudo" no es un idioma: es el modo de prueba (solo en desarrollo) que
// alarga y acentúa los textos para ver cuáles no pasan por el catálogo.
export type Idioma = keyof typeof IDIOMAS | 'pseudo'
export const IDIOMA_BASE = 'es-MX' satisfies Idioma

// Variantes regionales: su .json solo trae lo distinto y lo demás sale del
// idioma de la derecha. Ejemplo: pt-PT → pt-BR → español.
export const IDIOMA_PADRE: Partial<Record<Idioma, Idioma>> = { 'pt-PT': 'pt-BR', 'en-GB': 'en' }

// Cookie donde se guarda la elección del selector
export const COOKIE_IDIOMA = 'idioma'

export function esIdioma(valor: unknown): valor is Idioma {
  if (valor === 'pseudo') return process.env.NODE_ENV !== 'production'
  return typeof valor === 'string' && Object.hasOwn(IDIOMAS, valor)
}

// Qué idioma se usa: lo que eligió la persona, si no el de la instalación
// (IDIOMA_POR_DEFECTO) y si no español de México. No se deduce del navegador.
export function elegirIdioma(cookie: string | undefined, porDefecto?: string): Idioma {
  if (esIdioma(cookie)) return cookie
  const instalacion = String(porDefecto ?? '').trim()
  return esIdioma(instalacion) ? instalacion : IDIOMA_BASE
}

// Código para <html lang> y para Intl (fechas, números y dinero).
export function localeDe(idioma: Idioma): string {
  return idioma === 'pseudo' ? IDIOMA_BASE : idioma
}

export type Variables = Record<string, string | number>
export type FormasPlural = Partial<Record<Intl.LDMLPluralRule, string>>
export type Catalogo = Record<string, string | FormasPlural>

export interface Traductor {
  idioma: Idioma
  // Para Intl y formatCurrency(centavos, locale)
  locale: string
  t: (texto: string, variables?: Variables, contexto?: string) => string
  tn: (n: number, singular: string, plural: string, variables?: Variables, contexto?: string) => string
}

// Clave del catálogo: el texto, y si hay contexto "texto||contexto".
export function claveDe(texto: string, contexto?: string): string {
  return contexto ? `${texto}||${contexto}` : texto
}

// Cambia {nombre} por su valor. Una variable que no llegó se deja como está.
function ponerVariables(texto: string, variables?: Variables): string {
  if (!variables) return texto
  return texto.replace(/\{(\w+)\}/g, (todo, nombre: string) =>
    Object.hasOwn(variables, nombre) ? String(variables[nombre]) : todo)
}

/** Arma el traductor de un idioma con su catálogo ya resuelto (ver resolverCatalogo). */
export function crearTraductor(idioma: Idioma, catalogo: Catalogo = {}): Traductor {
  const locale = localeDe(idioma)
  const plurales = new Intl.PluralRules(locale)
  // Último paso, después de traducir y antes de poner las variables
  const acabado = idioma === 'pseudo' ? pseudotraducir : (texto: string) => texto

  function buscar(clave: string): string | FormasPlural | undefined {
    return Object.hasOwn(catalogo, clave) ? catalogo[clave] : undefined
  }

  return {
    idioma,
    locale,
    t(texto, variables, contexto) {
      const traducido = buscar(claveDe(texto, contexto))
      return ponerVariables(acabado(typeof traducido === 'string' && traducido ? traducido : texto), variables)
    },
    tn(n, singular, plural, variables, contexto) {
      const categoria = plurales.select(n)
      const formas = buscar(claveDe(singular, contexto))
      const traducido = typeof formas === 'object' ? formas[categoria] || formas.other : undefined
      // Sin traducción se decide con la regla del español: solo el 1 es singular
      return ponerVariables(acabado(traducido || (n === 1 ? singular : plural)), { n, ...variables })
    },
  }
}

/** Junta el catálogo de un idioma con el de su padre: gana lo más específico. */
export function resolverCatalogo(idioma: Idioma, catalogos: Partial<Record<Idioma, Catalogo>>): Catalogo {
  const padre = IDIOMA_PADRE[idioma]
  const propio = Object.entries(catalogos[idioma] ?? {}).filter(([, v]) => v !== '')
  return { ...(padre ? resolverCatalogo(padre, catalogos) : {}), ...Object.fromEntries(propio) }
}

/** El español de siempre. Lo usan las reglas compartidas si nadie les pasa un traductor. */
export const TRADUCTOR_BASE: Traductor = crearTraductor(IDIOMA_BASE)

/**
 * Marca un texto constante para que scripts/idiomas/extrae-textos.mjs lo vea.
 * No traduce: devuelve el mismo texto. Se traduce al pintarlo, con t(texto)
 * (y el mismo contexto, si lleva).
 */
export function marca<T extends string>(texto: T, _contexto?: string): T {
  return texto
}

/**
 * Para valores que pueden ser de fábrica o escritos por la gente (una
 * categoría, el eslogan): traduce solo si es uno de los de fábrica.
 */
export function traducirSiEsDeFabrica(t: Traductor['t'], valor: string, deFabrica: readonly string[]): string {
  return deFabrica.includes(valor) ? t(valor) : valor
}

// ── Modo de prueba "pseudo" ─────────────────────────────────
const ACENTOS: Record<string, string> = {
  a: 'à', e: 'ë', i: 'ï', o: 'ö', u: 'ü', n: 'ñ', c: 'ç', s: 'š', y: 'ÿ', z: 'ž',
  A: 'Å', E: 'Ë', I: 'Ï', O: 'Ö', U: 'Ü', N: 'Ñ', C: 'Ç', S: 'Š', Y: 'Ÿ', Z: 'Ž',
}

/** "Guardar" → "[Güàrdàr ~~~]": 35 % más largo; respeta {variables} y marcas <1>. */
export function pseudotraducir(texto: string): string {
  const partes = texto.split(/(\{\w+\}|<\/?\d+>)/)
  const acentuado = partes
    .map((p, i) => (i % 2 === 1 ? p : p.replace(/[a-z]/gi, letra => ACENTOS[letra] ?? letra)))
    .join('')
  // Los [ ] cuentan como parte del alargamiento. El relleno va en pedazos de 7,
  // como palabras: de corrido no cabría en el renglón y parecería un desborde.
  const relleno = '~~~~~~~ '.repeat(Math.ceil(texto.length / 8)).slice(0, Math.max(1, Math.ceil(texto.length * 0.35) - 3))
  return `[${acentuado} ${relleno}]`
}
