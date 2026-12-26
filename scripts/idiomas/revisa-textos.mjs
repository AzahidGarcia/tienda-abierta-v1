#!/usr/bin/env node
/**
 * revisa-textos.mjs — revisa los catálogos de packages/shared/idiomas/.
 *
 *   node scripts/idiomas/revisa-textos.mjs        # todos
 *   node scripts/idiomas/revisa-textos.mjs ja     # solo uno, con el detalle de lo que sobra
 *   node scripts/idiomas/revisa-textos.mjs --ordena   # deja las claves en orden alfabético
 *
 * Por idioma cuenta lo que falta (sale en español) y lo que sobra (ya no se
 * usa). Termina con error solo en lo que rompe una pantalla: variables {x} o
 * marcas <1> que no coinciden y formas plurales incompletas.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { CARPETA_CATALOGOS, extraer, faltantes, formasPlurales, leerCatalogo, raiz } from './extrae-textos.mjs'

// Variantes regionales: es normal que les falte casi todo (lo heredan)
const REGIONALES = new Set(['en-GB', 'es-419', 'pt-PT'])

const variables = (texto) => [...new Set(texto.match(/\{\w+\}/g) ?? [])].sort().join(' ')
const marcas = (texto) => (texto.match(/<\/?\d+>/g) ?? []).sort().join(' ')

/** Errores de un catálogo. `textos` es lo que devuelve extraer(). */
export function revisarCatalogo(idioma, catalogo, textos) {
  const errores = []
  const sobran = []

  for (const [clave, traduccion] of Object.entries(catalogo)) {
    const original = textos[clave]
    if (!original) { sobran.push(clave); continue }
    if (traduccion === '') continue   // sin traducir: cuenta como faltante

    const texto = clave.split('||')[0]
    if (Boolean(original.plural) !== (typeof traduccion === 'object')) {
      errores.push(`"${clave}": ${original.plural ? 'necesita formas plurales' : 'debe ser un texto, no formas plurales'}`)
      continue
    }
    const formas = typeof traduccion === 'object' ? traduccion : { texto: traduccion }
    if (original.plural) {
      const necesarias = formasPlurales(idioma)
      for (const f of necesarias) if (!formas[f]) errores.push(`"${clave}": falta la forma "${f}"`)
      for (const f of Object.keys(formas)) if (f !== 'many' && !necesarias.includes(f)) errores.push(`"${clave}": la forma "${f}" no existe en ${idioma}`)
    }
    for (const [forma, valor] of Object.entries(formas)) {
      // En singular se puede escribir "un pedido" sin {n}
      const esperadas = variables(original.plural ?? texto)
      const sinN = esperadas.replace(/\{n\} ?/, '').trim()
      const bien = variables(valor) === esperadas || (forma === 'one' && variables(valor) === sinN)
      if (!bien) errores.push(`"${clave}"${original.plural ? ` (${forma})` : ''}: variables ${variables(valor) || 'ninguna'}, se esperaban ${esperadas || 'ninguna'}`)
      // Los manuales que se mencionan deben existir (cada idioma apunta al suyo)
      for (const ruta of valor.match(/docs\/[\w./-]+\.md/g) ?? []) {
        if (!fs.existsSync(path.join(raiz, ruta))) errores.push(`"${clave}": no existe ${ruta}`)
      }
      if (marcas(valor) !== marcas(texto)) errores.push(`"${clave}": las marcas <1>…</1> no coinciden`)
    }
  }
  return { errores, sobran }
}

// El mismo orden que textos.json
const ordenar = (catalogo) => Object.fromEntries(Object.entries(catalogo).sort(([a], [b]) => (a < b ? -1 : 1)))

function ordenarCatalogos() {
  for (const f of fs.readdirSync(CARPETA_CATALOGOS)) {
    const catalogo = ordenar(leerCatalogo(path.basename(f, '.json')))
    fs.writeFileSync(path.join(CARPETA_CATALOGOS, f), JSON.stringify(catalogo, null, 2) + '\n')
  }
}

function principal() {
  if (process.argv[2] === '--ordena') return ordenarCatalogos()
  const soloUno = process.argv[2]
  const { textos, errores: erroresCodigo } = extraer()
  let mal = erroresCodigo.length > 0
  for (const e of erroresCodigo) console.log(`código: ${e}`)

  const guardado = path.join(raiz, 'scripts/idiomas/textos.json')
  if (!fs.existsSync(guardado) || fs.readFileSync(guardado, 'utf8') !== JSON.stringify(textos, null, 2) + '\n') {
    console.log('scripts/idiomas/textos.json está desactualizado: corre `npm run idiomas:extrae`.')
  }

  const total = Object.keys(textos).length
  const idiomas = soloUno ? [soloUno] : fs.readdirSync(CARPETA_CATALOGOS).map(f => path.basename(f, '.json')).sort()
  for (const idioma of idiomas) {
    const { errores, sobran } = revisarCatalogo(idioma, leerCatalogo(idioma), textos)
    const faltan = Object.keys(faltantes(textos, idioma)).length
    const nota = REGIONALES.has(idioma) ? ' (variante: lo que falta se hereda)' : ''
    console.log(`${idioma.padEnd(7)} ${total - faltan}/${total} traducidos, faltan ${faltan}, sobran ${sobran.length}, errores ${errores.length}${nota}`)
    for (const e of errores) console.log(`   ✗ ${e}`)
    if (soloUno) for (const s of sobran) console.log(`   sobra: "${s}"`)
    if (errores.length > 0) mal = true
  }
  process.exitCode = mal ? 1 : 0
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) principal()
