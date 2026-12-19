// Pruebas de la apariencia: que un dato raro en la base nunca rompa la tienda.
// Corre con:  npm test  (desde la raíz)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  normalizarApariencia, cssApariencia, contraste, hexARgb,
  APARIENCIA_POR_DEFECTO, TEMAS, SECCION_IDS, FUENTES,
} from './apariencia.ts'

test('sin datos se usa el tema por defecto', () => {
  assert.deepEqual(normalizarApariencia(null), APARIENCIA_POR_DEFECTO)
  assert.deepEqual(normalizarApariencia('texto'), APARIENCIA_POR_DEFECTO)
})

test('cada tema predefinido ya es válido tal cual', () => {
  for (const t of TEMAS) assert.deepEqual(normalizarApariencia(t.apariencia), t.apariencia, t.id)
})

test('un color mal escrito se cambia por el del tema por defecto', () => {
  const a = normalizarApariencia({ colores: { acento: 'rojo', texto: '#123456' } })
  assert.equal(a.colores.acento, APARIENCIA_POR_DEFECTO.colores.acento)
  assert.equal(a.colores.texto, '#123456')
})

test('un color no puede meter CSS extra', () => {
  const a = normalizarApariencia({ colores: { acento: '#000000;}body{display:none' } })
  assert.equal(a.colores.acento, APARIENCIA_POR_DEFECTO.colores.acento)
  assert.ok(!cssApariencia(a).includes('display:none'))
})

test('una fuente que no existe se cambia por la del tema por defecto', () => {
  const a = normalizarApariencia({ fuentes: { titulos: 'comic-sans', texto: 'inter' } })
  assert.equal(a.fuentes.titulos, APARIENCIA_POR_DEFECTO.fuentes.titulos)
  assert.equal(a.fuentes.texto, 'inter')
})

test('la portada conserva el orden, quita repetidas y agrega las que falten', () => {
  const a = normalizarApariencia({
    portada: [
      { id: 'productos', visible: true },
      { id: 'hero', visible: false },
      { id: 'productos', visible: false },
      { id: 'inventada', visible: true },
    ],
  })
  assert.deepEqual(a.portada.map(s => s.id), ['productos', 'hero', 'categorias', 'nosotros'])
  assert.equal(a.portada[1].visible, false)
  assert.equal(a.portada.length, SECCION_IDS.length)
})

test('columnas y esquinas solo aceptan los valores del panel', () => {
  const a = normalizarApariencia({ columnas: 7, esquinas: 'triangulares' })
  assert.equal(a.columnas, APARIENCIA_POR_DEFECTO.columnas)
  assert.equal(a.esquinas, APARIENCIA_POR_DEFECTO.esquinas)
})

test('las variables CSS usan el formato R G B y la fuente elegida', () => {
  assert.equal(hexARgb('#B4532A'), '180 83 42')
  const css = cssApariencia(normalizarApariencia({ fuentes: { titulos: 'lora', texto: 'inter' }, titulosMayusculas: true }))
  assert.ok(css.startsWith(':root{'))
  assert.ok(css.includes(`--fuente-titulos:var(${FUENTES.lora.variable})`))
  assert.ok(css.includes('--titulos-transform:uppercase'))
})

test('el contraste se calcula como WCAG', () => {
  assert.equal(contraste('#000000', '#FFFFFF'), 21)
  assert.equal(contraste('#FFFFFF', '#FFFFFF'), 1)
  for (const t of TEMAS) {
    assert.ok(contraste(t.apariencia.colores.texto, t.apariencia.colores.fondo) >= 4.5, `texto legible en ${t.id}`)
    assert.ok(contraste('#FFFFFF', t.apariencia.colores.acento) >= 4.5, `botón legible en ${t.id}`)
  }
})
