// Pruebas de los presets por nicho y de la prioridad de site-config.
// Corre con:  npm test  (desde la raíz)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PRESETS_NICHO, NOMBRES_NICHO, presetNicho, etiquetaTipoProducto } from './nichos.ts'
import { construirSiteConfig, VALORES_POR_DEFECTO } from './site-config.ts'
import { MODOS_ENTREGA } from './entrega.ts'

test('cada preset está completo y es coherente', () => {
  for (const nombre of NOMBRES_NICHO) {
    const p = PRESETS_NICHO[nombre]
    assert.equal(p.nombre, nombre)
    assert.ok(p.categorias.length > 0, `${nombre}: sin categorías`)
    for (const c of p.categorias) assert.match(c.color, /^#[0-9A-Fa-f]{6}$/, `${nombre}: color inválido`)
    assert.ok(p.tiposProducto.length > 0, `${nombre}: sin tipos de producto`)
    assert.ok(p.entregaSugerida.length > 0, `${nombre}: sin modos de entrega`)
    for (const m of p.entregaSugerida) assert.ok((MODOS_ENTREGA as readonly string[]).includes(m))
    // Si un nicho no muestra sellos, no debe definir textos de sellos
    if (!p.secciones.sellos) assert.deepEqual(p.sellos, {}, `${nombre}: sellos sin sección`)
  }
})

test('presetNicho usa "generico" si el valor está vacío o no existe', () => {
  assert.equal(presetNicho(undefined).nombre, 'generico')
  assert.equal(presetNicho('  ').nombre, 'generico')
  assert.equal(presetNicho('zapateria').nombre, 'generico')
  assert.equal(presetNicho(' Ropa ').nombre, 'ropa')
})

test('el nicho genérico no habla de jugos ni muestra secciones de comida', () => {
  const g = PRESETS_NICHO.generico
  // Solo los textos que ve la gente (no los nombres de campos)
  const texto = [
    g.tagline, g.descripcion, g.nombreVariante, g.ejemploVariante, g.ejemploContenido,
    ...g.categorias.map(c => c.name), ...g.tiposProducto.map(t => `${t.etiqueta} ${t.plural}`),
  ].join(' ').toLowerCase()
  for (const palabra of ['jugo', 'prensad', 'frío', 'shot', ' ml', 'ingrediente', 'botella', 'nutri']) {
    assert.ok(!texto.includes(palabra), `generico menciona "${palabra}"`)
  }
  assert.equal(g.secciones.ingredientes, false)
  assert.equal(g.secciones.tablaNutricional, false)
  assert.equal(g.secciones.sellos, false)
})

test('ningún nicho conserva textos del ejemplo original de jugos', () => {
  for (const [nombre, n] of Object.entries(PRESETS_NICHO)) {
    const texto = [
      n.tagline, n.descripcion, n.ejemploVariante, ...n.categorias.map(c => c.name),
      ...n.tiposProducto.map(t => `${t.etiqueta} ${t.plural}`), ...Object.values(n.sellos),
    ].join(' ').toLowerCase()
    for (const palabra of ['jugo', 'prensad', 'shot', 'verdes', 'raíces', 'frutales']) {
      assert.ok(!texto.includes(palabra), `${nombre} menciona "${palabra}"`)
    }
  }
})

test('etiquetaTipoProducto usa la del nicho y si no la genérica', () => {
  assert.equal(etiquetaTipoProducto('simple', PRESETS_NICHO.ropa), 'Prenda')
  assert.equal(etiquetaTipoProducto('juice', PRESETS_NICHO.ropa), 'Bebida')
  assert.equal(etiquetaTipoProducto('bundle', PRESETS_NICHO.belleza), 'Kit')
})

test('site-config: variable > preset del nicho > valor por defecto', () => {
  const vacio = construirSiteConfig({})
  assert.equal(vacio.nicho.nombre, 'generico')
  assert.equal(vacio.name, VALORES_POR_DEFECTO.nombre)
  assert.equal(vacio.tagline, PRESETS_NICHO.generico.tagline)
  assert.deepEqual(vacio.entrega.modos, PRESETS_NICHO.generico.entregaSugerida)
  assert.equal(vacio.privacy.esPlantilla, true)

  const ropa = construirSiteConfig({
    NEXT_PUBLIC_NICHO: 'ropa',
    NEXT_PUBLIC_NOMBRE_NEGOCIO: 'Moda Lupita',
    NEXT_PUBLIC_ESLOGAN: '  ',                 // vacío: se usa el del nicho
    NEXT_PUBLIC_ENTREGA: 'recoger',
    NEXT_PUBLIC_RAZON_SOCIAL: 'Lupita Pérez',
  })
  assert.equal(ropa.name, 'Moda Lupita')
  assert.equal(ropa.tagline, PRESETS_NICHO.ropa.tagline)
  assert.deepEqual(ropa.categories, PRESETS_NICHO.ropa.categorias)
  assert.deepEqual(ropa.entrega.modos, ['recoger'])
  assert.equal(ropa.privacy.legalName, 'Lupita Pérez')
  assert.equal(ropa.privacy.esPlantilla, false)

  const conEslogan = construirSiteConfig({ NEXT_PUBLIC_NICHO: 'alimentos', NEXT_PUBLIC_ESLOGAN: 'Pan de la casa' })
  assert.equal(conEslogan.tagline, 'Pan de la casa')
})
