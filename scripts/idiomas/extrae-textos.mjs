#!/usr/bin/env node
/**
 * extrae-textos.mjs — junta todos los textos que pasan por el traductor.
 *
 *   node scripts/idiomas/extrae-textos.mjs                 # escribe scripts/idiomas/textos.json
 *   node scripts/idiomas/extrae-textos.mjs --faltan ja     # imprime lo que falta traducir al japonés
 *   node scripts/idiomas/extrae-textos.mjs --dinamicos     # lista los t(variable), para revisarlos a mano
 *
 * Lee el código con el compilador de TypeScript y busca estas llamadas:
 *   t('texto', variables?, 'contexto'?)
 *   tn(n, 'singular', 'plural', variables?, 'contexto'?)
 *   marca('texto', 'contexto'?)
 * Un t(variable) no se puede leer desde aquí: su texto debe venir de una lista
 * constante marcada con marca(). También junta los textos de las plantillas de
 * correo (docs/correos/*.html).
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

const aqui = path.dirname(fileURLToPath(import.meta.url))
export const raiz = path.resolve(aqui, '..', '..')
// TypeScript sale del node_modules del proyecto (no hay que instalar nada extra)
export const ts = createRequire(path.join(raiz, 'package.json'))('typescript')

export const CARPETA_CATALOGOS = path.join(raiz, 'packages/shared/idiomas')
const CARPETAS_CODIGO = ['packages/shared', 'storefront', 'backoffice']
const SALIDA = path.join(aqui, 'textos.json')

/** Archivos .ts y .tsx que puede ver una persona: sin pruebas, tipos ni configuración. */
export function archivosDeCodigo() {
  const lista = []
  const recorrer = (carpeta) => {
    for (const e of fs.readdirSync(carpeta, { withFileTypes: true })) {
      const ruta = path.join(carpeta, e.name)
      if (e.isDirectory()) {
        if (e.name !== 'node_modules' && !e.name.startsWith('.')) recorrer(ruta)
      } else if (/\.tsx?$/.test(e.name) && !/(\.test\.ts|\.d\.ts|\.types\.ts|\.config\.ts)$/.test(e.name)) {
        lista.push(path.relative(raiz, ruta).split(path.sep).join('/'))
      }
    }
  }
  for (const c of CARPETAS_CODIGO) recorrer(path.join(raiz, c))
  return lista.sort()
}

export function leerArbol(archivo) {
  const codigo = fs.readFileSync(path.join(raiz, archivo), 'utf8')
  return ts.createSourceFile(archivo, codigo, ts.ScriptTarget.Latest, true, archivo.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
}

/** Texto de 'a' o de 'a' + 'b'. Devuelve null si depende de una variable. */
export function textoLiteral(nodo) {
  if (!nodo) return null
  if (ts.isStringLiteral(nodo) || ts.isNoSubstitutionTemplateLiteral(nodo)) return nodo.text
  if (ts.isParenthesizedExpression(nodo)) return textoLiteral(nodo.expression)
  if (ts.isBinaryExpression(nodo) && nodo.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const [a, b] = [textoLiteral(nodo.left), textoLiteral(nodo.right)]
    return a === null || b === null ? null : a + b
  }
  return null
}

/** ¿Hay un texto fijo adentro, como en t(a ? 'uno' : 'otro')? Así no se podría extraer. */
function tieneTextoFijo(nodo) {
  if (ts.isConditionalExpression(nodo)) return [nodo.whenTrue, nodo.whenFalse].some(n => textoLiteral(n) !== null || tieneTextoFijo(n))
  if (ts.isTemplateExpression(nodo)) return true
  if (ts.isBinaryExpression(nodo)) return [nodo.left, nodo.right].some(n => textoLiteral(n) !== null || tieneTextoFijo(n))
  return false
}

/** Nombre de la función llamada: t(...), marca(...) o traductor.t(...). */
export function nombreLlamada(nodo) {
  if (ts.isIdentifier(nodo.expression)) return nodo.expression.text
  if (ts.isPropertyAccessExpression(nodo.expression)) return nodo.expression.name.text
  return ''
}

/** Textos de las plantillas de correo: uno por etiqueta. {{ .Email }} se vuelve {correo}. */
export function textosDeCorreo(html) {
  return [...html.matchAll(/>([^<>\n]+)</g)].map(m => m[1].replaceAll('{{ .Email }}', '{correo}'))
}

export function extraer() {
  const textos = new Map()     // clave → { archivos, plural? }
  const dinamicos = []
  const errores = []

  function anotar(texto, contexto, archivo, plural) {
    const clave = contexto ? `${texto}||${contexto}` : texto
    const previo = textos.get(clave)
    if (previo && previo.plural !== plural) {
      errores.push(`${archivo}: "${clave}" ya se usa ${previo.plural ? `con el plural "${previo.plural}"` : 'sin plural'}. Agrega un contexto para distinguirlos.`)
      return
    }
    if (previo) { if (!previo.archivos.includes(archivo)) previo.archivos.push(archivo) }
    else textos.set(clave, { archivos: [archivo], ...(plural ? { plural } : {}) })
  }

  for (const archivo of archivosDeCodigo()) {
    const arbol = leerArbol(archivo)
    const visitar = (nodo) => {
      if (ts.isCallExpression(nodo)) {
        const nombre = nombreLlamada(nodo)
        const args = nodo.arguments
        const linea = () => `${archivo}:${arbol.getLineAndCharacterOfPosition(nodo.getStart()).line + 1}`
        if ((nombre === 't' || nombre === 'marca') && args.length > 0) {
          const texto = textoLiteral(args[0])
          const nodoContexto = args[nombre === 't' ? 2 : 1]
          if (texto === null && tieneTextoFijo(args[0])) errores.push(`${linea()}: usa un t() en cada rama: a ? t('uno') : t('otro').`)
          else if (texto === null) dinamicos.push(`${linea()}  ${nodo.getText().replace(/\s+/g, ' ')}`)
          else if (nodoContexto && textoLiteral(nodoContexto) === null) errores.push(`${linea()}: el contexto debe ser un texto fijo.`)
          else anotar(texto, textoLiteral(nodoContexto), archivo)
        }
        if (nombre === 'tn') {
          const [uno, varios, contexto] = [textoLiteral(args[1]), textoLiteral(args[2]), textoLiteral(args[4])]
          if (uno === null || varios === null) errores.push(`${linea()}: tn() necesita el singular y el plural como textos fijos.`)
          else anotar(uno, contexto, archivo, varios)
        }
      }
      ts.forEachChild(nodo, visitar)
    }
    visitar(arbol)
  }

  const correos = path.join(raiz, 'docs/correos')
  for (const f of fs.readdirSync(correos).filter(f => f.endsWith('.html')).sort()) {
    for (const texto of textosDeCorreo(fs.readFileSync(path.join(correos, f), 'utf8'))) anotar(texto, null, `docs/correos/${f}`)
  }

  const ordenados = Object.fromEntries([...textos].sort(([a], [b]) => (a < b ? -1 : 1)))
  return { textos: ordenados, dinamicos, errores }
}

export function leerCatalogo(idioma) {
  const ruta = path.join(CARPETA_CATALOGOS, `${idioma}.json`)
  if (!fs.existsSync(ruta)) throw new Error(`No existe ${path.relative(raiz, ruta)}`)
  return JSON.parse(fs.readFileSync(ruta, 'utf8'))
}

/** Formas plurales que hay que escribir en un idioma ("many" solo aplica a millones: es opcional). */
export function formasPlurales(idioma) {
  return new Intl.PluralRules(idioma).resolvedOptions().pluralCategories.filter(f => f !== 'many')
}

/** Lo que falta en un catálogo, listo para llenarse: textos vacíos y formas plurales vacías. */
export function faltantes(textos, idioma) {
  const catalogo = leerCatalogo(idioma)
  const faltan = {}
  for (const [clave, { plural }] of Object.entries(textos)) {
    if (catalogo[clave]) continue
    faltan[clave] = plural ? Object.fromEntries(formasPlurales(idioma).map(f => [f, ''])) : ''
  }
  return faltan
}

function principal() {
  const args = process.argv.slice(2)
  const { textos, dinamicos, errores } = extraer()
  if (errores.length > 0) {
    console.error(errores.join('\n'))
    process.exit(1)
  }
  if (args[0] === '--faltan') {
    if (!args[1]) { console.error('Uso: extrae-textos.mjs --faltan <idioma>'); process.exit(1) }
    console.log(JSON.stringify(faltantes(textos, args[1]), null, 2))
    return
  }
  if (args[0] === '--dinamicos') {
    console.log(dinamicos.join('\n'))
    return
  }
  fs.writeFileSync(SALIDA, JSON.stringify(textos, null, 2) + '\n')
  console.log(`${Object.keys(textos).length} textos en ${path.relative(raiz, SALIDA)}`)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) principal()
