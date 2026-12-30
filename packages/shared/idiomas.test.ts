// Pruebas del traductor. Los catálogos de aquí son de mentira: así la prueba no
// cambia cuando se corrige una traducción.
// Corre con:  npm test  (desde la raíz)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import {
  crearTraductor, elegirIdioma, esIdiomaGuardable, cookiesIdiomaDeCuenta, localeDe, marca, pseudotraducir, resolverCatalogo,
  traducirSiEsDeFabrica, IDIOMAS, COOKIE_IDIOMA, COOKIE_IDIOMA_SYNC, DURACION_IDIOMA_SYNC_SEGUNDOS,
  type Catalogo, type Idioma,
} from './idiomas.ts'
import { catalogoDe, traductorDe } from './idiomas-catalogos.ts'
import { conPartes } from './idiomas-partes.ts'
import { formatCurrency } from './dinero.ts'
import { couponProblem } from './cupones.ts'
import { problemaDireccion, resolverEntrega } from './entrega.ts'
import { etiquetaCategoria } from './nichos.ts'
import { construirSiteConfig, textosMarca } from './site-config.ts'
import { PRESETS_NICHO } from './nichos.ts'
import { instruccionesSistema } from './asistente.ts'

const en: Catalogo = {
  'Guardar cambios': 'Save changes',
  'Faltan {n} piezas de {producto}': '{producto}: {n} pieces missing',
  'Estado': 'Status',
  'Estado||dirección': 'State',
  '{n} pedido': { one: '{n} order', other: '{n} orders' },
  'Vacío': '',
}

test('traduce, y lo que falta sale en español', () => {
  const { t } = crearTraductor('en', en)
  assert.equal(t('Guardar cambios'), 'Save changes')
  assert.equal(t('Texto que nadie ha traducido'), 'Texto que nadie ha traducido')
  assert.equal(t('Vacío'), 'Vacío')               // vacío cuenta como faltante
  assert.equal(t('toString'), 'toString')         // no se confunde con propiedades de los objetos
  assert.equal(crearTraductor('es-MX').t('Guardar cambios'), 'Guardar cambios')
})

test('variables: en cualquier orden, y las que no llegan se quedan a la vista', () => {
  const { t } = crearTraductor('en', en)
  assert.equal(t('Faltan {n} piezas de {producto}', { n: 3, producto: 'Pan' }), 'Pan: 3 pieces missing')
  assert.equal(t('Hola {nombre}'), 'Hola {nombre}')
  assert.equal(t('Hola {nombre}', { nombre: '$& {n}' }), 'Hola $& {n}')   // el valor no se vuelve a leer
})

test('contexto: el mismo texto con dos sentidos', () => {
  const { t } = crearTraductor('en', en)
  assert.equal(t('Estado'), 'Status')
  assert.equal(t('Estado', undefined, 'dirección'), 'State')
  assert.equal(t('Estado', undefined, 'otro'), 'Estado')   // sin adivinar: español
})

test('plurales según las reglas de cada idioma', () => {
  const tn = (idioma: Idioma, catalogo: Catalogo, n: number) => crearTraductor(idioma, catalogo).tn(n, '{n} pedido', '{n} pedidos')
  assert.deepEqual([0, 1, 2].map(n => tn('en', en, n)), ['0 orders', '1 order', '2 orders'])
  assert.deepEqual([0, 1, 2].map(n => tn('ja', { '{n} pedido': { other: '注文{n}件' } }, n)), ['注文0件', '注文1件', '注文2件'])
  // En portugués el 0 va en singular
  assert.equal(tn('pt-BR', { '{n} pedido': { one: '{n} pedido (s)', other: '{n} pedidos (p)' } }, 0), '0 pedido (s)')
  // Sin traducción, español
  assert.deepEqual([0, 1, 2].map(n => tn('de', {}, n)), ['0 pedidos', '1 pedido', '2 pedidos'])
})

test('cadena regional: pt-PT → pt-BR → español', () => {
  const catalogos = {
    'pt-BR': { 'Carrito': 'Carrinho', 'Guardar': 'Salvar' },
    'pt-PT': { 'Guardar': 'Guardar (PT)', 'Carrito': '' },
  }
  const { t } = crearTraductor('pt-PT', resolverCatalogo('pt-PT', catalogos))
  assert.equal(t('Guardar'), 'Guardar (PT)')
  assert.equal(t('Carrito'), 'Carrinho')     // vacío en pt-PT: lo hereda
  assert.equal(t('Pedido'), 'Pedido')
})

test('qué idioma se usa: cookie, luego la instalación, luego español', () => {
  assert.equal(elegirIdioma('ja', 'en'), 'ja')
  assert.equal(elegirIdioma('klingon', 'en'), 'en')
  assert.equal(elegirIdioma(undefined, ' de '), 'de')
  assert.equal(elegirIdioma(undefined, 'xx'), 'es-MX')
  assert.equal(elegirIdioma('toString'), 'es-MX')
})

test('qué idioma se usa: el primer candidato válido, en orden', () => {
  // cookie (ya sincronizada con la cuenta) > idioma general > IDIOMA_POR_DEFECTO
  assert.equal(elegirIdioma('ja', 'de', 'en'), 'ja')
  assert.equal(elegirIdioma(undefined, 'de', 'en'), 'de')
  assert.equal(elegirIdioma('', null, ' en '), 'en')
  assert.equal(elegirIdioma('klingon', 'xx', 'pt-BR'), 'pt-BR')
  assert.equal(elegirIdioma(undefined, undefined, undefined), 'es-MX')
  assert.equal(elegirIdioma(), 'es-MX')
})

test('pseudo nunca se guarda en la cuenta ni como idioma general', () => {
  assert.equal(esIdiomaGuardable('pseudo'), false)
  assert.equal(esIdiomaGuardable('toString'), false)
  for (const idioma of Object.keys(IDIOMAS)) assert.equal(esIdiomaGuardable(idioma), true)
})

test('el proxy pone el idioma guardado en la cuenta y la marca de sincronizado', () => {
  const conIdioma = cookiesIdiomaDeCuenta('u-1', 'de', true)
  assert.deepEqual(conIdioma.map(c => [c.name, c.value]), [[COOKIE_IDIOMA, 'de'], [COOKIE_IDIOMA_SYNC, 'u-1']])
  assert.equal(conIdioma[0].options.secure, true)
  assert.equal(conIdioma[1].options.httpOnly, true)
  assert.equal(conIdioma[1].options.maxAge, DURACION_IDIOMA_SYNC_SEGUNDOS)
  // Sin idioma guardado (o uno que ya no existe) no toca la cookie del idioma
  assert.deepEqual(cookiesIdiomaDeCuenta('u-1', null, false).map(c => c.name), [COOKIE_IDIOMA_SYNC])
  assert.deepEqual(cookiesIdiomaDeCuenta('u-1', 'klingon', false).map(c => c.name), [COOKIE_IDIOMA_SYNC])
})

test('el CHECK de idioma_usuario (migración 008) tiene los mismos idiomas que IDIOMAS', () => {
  // Si agregas un idioma a IDIOMAS, amplía el CHECK con una migración nueva
  const sql = readFileSync(new URL('../../supabase/migrations/008_idioma_por_usuario.sql', import.meta.url), 'utf8')
  const lista = sql.match(/idioma\s+TEXT NOT NULL CHECK \(idioma IN \(([^)]*)\)\)/)
  assert.ok(lista, 'no se encontró el CHECK de idioma en la migración 008')
  const delCheck = [...lista[1].matchAll(/'([^']+)'/g)].map(m => m[1]).sort()
  assert.deepEqual(delCheck, Object.keys(IDIOMAS).sort())
})

test('el modo pseudo no existe en producción', () => {
  const antes = process.env.NODE_ENV
  try {
    ;(process.env as Record<string, string>).NODE_ENV = 'production'
    assert.equal(elegirIdioma('pseudo'), 'es-MX')
    ;(process.env as Record<string, string>).NODE_ENV = 'development'
    assert.equal(elegirIdioma('pseudo'), 'pseudo')
  } finally {
    if (antes === undefined) delete (process.env as Record<string, string | undefined>).NODE_ENV
    else (process.env as Record<string, string>).NODE_ENV = antes
  }
})

test('pseudo alarga al menos 35 % y respeta variables y marcas', () => {
  const original = 'Tu pedido <1>{numero}</1> quedó registrado.'
  const p = pseudotraducir(original)
  assert.ok(p.length >= original.length * 1.35)
  assert.match(p, /<1>\{numero\}<\/1>/)
  // El relleno se parte en renglones: si no, un párrafo largo parecería desbordarse
  assert.doesNotMatch(pseudotraducir('palabra '.repeat(60)), /~{8}/)
  assert.equal(localeDe('pseudo'), 'es-MX')
})

test('la moneda no cambia con el idioma, solo cómo se escribe', () => {
  assert.equal(formatCurrency(123450, 'es-MX'), '$1,234.50')
  for (const idioma of Object.keys(IDIOMAS)) {
    const partes = new Intl.NumberFormat(idioma, { style: 'currency', currency: 'MXN', currencyDisplay: 'code' }).formatToParts(1)
    assert.equal(partes.find(p => p.type === 'currency')?.value, 'MXN')
    assert.match(formatCurrency(123450, idioma), /MX|\$/, idioma)
    assert.doesNotMatch(formatCurrency(123450, idioma), /€|£|¥|R\$/, idioma)
  }
  assert.match(formatCurrency(123450, 'de'), /1\.234,50/)
})

test('frases con partes: cada idioma las mueve de lugar y el texto se escapa', () => {
  const html = (frase: string) => renderToStaticMarkup(createElement('p', null, conPartes(frase, { 1: texto => createElement('b', null, texto) })))
  assert.equal(html('Tu pedido <1>P-1</1> quedó.'), '<p>Tu pedido <b>P-1</b> quedó.</p>')
  assert.equal(html('<1>P-1</1> is done'), '<p><b>P-1</b> is done</p>')
  assert.equal(html('<1><img src=x></1> & <2>x</2>'), '<p><b>&lt;img src=x&gt;</b> &amp; x</p>')
})

test('lo que escribió el negocio no se traduce; lo de fábrica sí', () => {
  const { t } = crearTraductor('en', { 'Ofertas': 'Deals', 'Tu ciudad': 'Your city', 'Tu tienda en línea': 'Your online store' })
  assert.equal(etiquetaCategoria(t, 'Ofertas'), 'Deals')
  assert.equal(etiquetaCategoria(t, 'Tu ciudad'), 'Tu ciudad')   // no es una categoría
  assert.equal(traducirSiEsDeFabrica(t, 'Ofertas', []), 'Ofertas')
  assert.equal(textosMarca(t, construirSiteConfig({})).eslogan, 'Your online store')
  assert.equal(textosMarca(t, construirSiteConfig({ NEXT_PUBLIC_CIUDAD: 'Ofertas' })).ciudad, 'Ofertas')
})

test('marca() no cambia el texto', () => {
  assert.equal(marca('Pendiente'), 'Pendiente')
})

test('los mensajes de las reglas salen en el idioma que se les pide', () => {
  const ingles = crearTraductor('en', {
    'Pedido mínimo de {monto} MXN': 'Minimum order {monto}',
    'Esa forma de entrega no está disponible.': 'Not available.',
    'Estado requerido.': 'State is required.',
  })
  const cupon = {
    is_active: true, valid_from: '2026-01-01T00:00:00Z', valid_until: null, max_uses: null, uses_count: 0, minimum_order_cents: 5000,
  } as Parameters<typeof couponProblem>[0]
  const hoy = new Date('2026-06-01T12:00:00Z')
  assert.equal(couponProblem(cupon, 100, hoy), 'Pedido mínimo de $50.00 MXN')
  assert.equal(couponProblem(cupon, 100, hoy, ingles), 'Minimum order MX$50.00')
  assert.deepEqual(resolverEntrega('envio', ['zonas'], 0, ingles), { ok: false, error: 'Not available.' })
  assert.equal(problemaDireccion('envio', { calle: 'a', numeroExterior: '1', colonia: 'b', cp: '06000', ciudad: 'c' }, ingles), 'State is required.')
})

test('el asistente responde en el idioma del panel', () => {
  const datos = { nombre: 'T', nicho: PRESETS_NICHO.generico, ruta: '/', rol: 'admin' as const }
  assert.match(instruccionesSistema(datos), /Responde en español claro/)
  assert.match(instruccionesSistema(datos, crearTraductor('de')), /Responde en Deutsch claro/)
})

test('los catálogos del repo se pueden cargar', () => {
  for (const idioma of Object.keys(IDIOMAS) as Idioma[]) {
    assert.equal(typeof catalogoDe(idioma), 'object')
    assert.equal(traductorDe(idioma).locale, idioma)
  }
})
