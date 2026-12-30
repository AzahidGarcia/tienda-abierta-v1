#!/usr/bin/env node
/**
 * genera-correos.mjs — plantillas de correo de Supabase en otro idioma.
 *
 *   node scripts/idiomas/genera-correos.mjs en    # escribe docs/correos/en/*.html
 *
 * Los correos de cuenta los manda Supabase con UNA plantilla por instalación,
 * así que van en el idioma por defecto de la tienda (IDIOMA_POR_DEFECTO). El
 * original es docs/correos/*.html; los textos salen del mismo catálogo que las
 * pantallas y lo que falte queda en español.
 */
import fs from 'node:fs'
import path from 'node:path'
import { raiz, textosDeCorreo } from './extrae-textos.mjs'
import { IDIOMAS } from '../../packages/shared/idiomas.ts'
import { traductorDe } from '../../packages/shared/idiomas-catalogos.ts'

const idioma = process.argv[2]
if (!Object.hasOwn(IDIOMAS, idioma ?? '')) {
  console.error(`Uso: genera-correos.mjs <idioma>. Idiomas: ${Object.keys(IDIOMAS).join(', ')}`)
  process.exit(1)
}

const { t } = traductorDe(idioma)
// Las traducciones entran como texto: < > & no pueden romper el HTML
const escapar = (texto) => texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const conCorreo = (texto) => texto.replaceAll('{correo}', '{{ .Email }}')

const origen = path.join(raiz, 'docs/correos')
const destino = path.join(origen, idioma)
fs.mkdirSync(destino, { recursive: true })
for (const archivo of fs.readdirSync(origen).filter(f => f.endsWith('.html'))) {
  let html = fs.readFileSync(path.join(origen, archivo), 'utf8')
  const textos = textosDeCorreo(html)
  for (const texto of textos) html = html.replace(`>${conCorreo(texto)}<`, () => `>${conCorreo(escapar(t(texto)))}<`)
  fs.writeFileSync(path.join(destino, archivo), html)
  // El asunto es el título del correo
  console.log(`docs/correos/${idioma}/${archivo}  asunto: ${t(textos[0])}`)
}
