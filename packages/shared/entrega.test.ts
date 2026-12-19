// Pruebas de la regla de entrega y costo de envío.
// Es la misma regla que usa el checkout del servidor: si fallan, la tienda
// podría aceptar un modo apagado o cobrar un envío distinto del que muestra.
// Corre con:  npm test  (desde la raíz)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  parsearModosEntrega, costoEnvioCents, cpValido, resolverEntrega, problemaDireccion, totalConEnvio,
} from './entrega.ts'

test('parsearModosEntrega limpia la lista y usa el respaldo si queda vacía', () => {
  assert.deepEqual(parsearModosEntrega(' Recoger, envio,xyz,recoger ', ['zonas']), ['recoger', 'envio'])
  assert.deepEqual(parsearModosEntrega('', ['zonas', 'recoger']), ['zonas', 'recoger'])
  assert.deepEqual(parsearModosEntrega(undefined, ['envio']), ['envio'])
  assert.deepEqual(parsearModosEntrega('nada,otra', ['zonas']), ['zonas'])
})

test('costoEnvioCents: app_config gana, luego la variable en pesos, luego 0', () => {
  assert.equal(costoEnvioCents(9900, '50'), 9900)
  assert.equal(costoEnvioCents('12000', '50'), 12000)
  assert.equal(costoEnvioCents(null, '99.5'), 9950)
  assert.equal(costoEnvioCents(undefined, ''), 0)
  assert.equal(costoEnvioCents(-5, 'abc'), 0)        // valores inválidos se ignoran
  assert.equal(costoEnvioCents('no-numero', '10'), 1000)
  assert.equal(costoEnvioCents(0, '80'), 0)           // 0 en app_config = envío gratis a propósito
})

test('cpValido acepta 5 dígitos que no empiezan con 00', () => {
  assert.equal(cpValido('06700'), true)
  assert.equal(cpValido('54900'), true)
  assert.equal(cpValido('00123'), false)
  assert.equal(cpValido('1234'), false)
  assert.equal(cpValido('12a45'), false)
  assert.equal(cpValido(null), false)
})

test('resolverEntrega rechaza modos desconocidos o apagados', () => {
  assert.equal(resolverEntrega('dron', ['zonas'], 0).ok, false)
  assert.equal(resolverEntrega('envio', ['zonas', 'recoger'], 5000).ok, false)
  assert.equal(resolverEntrega(undefined, ['zonas'], 0).ok, false)
})

test('resolverEntrega: costo y qué pide cada modo', () => {
  assert.deepEqual(resolverEntrega('zonas', ['zonas'], 9900),
    { ok: true, modo: 'zonas', costoCents: 0, pideDireccion: true, pideZona: true })
  assert.deepEqual(resolverEntrega('recoger', ['recoger'], 9900),
    { ok: true, modo: 'recoger', costoCents: 0, pideDireccion: false, pideZona: false })
  assert.deepEqual(resolverEntrega('envio', ['envio'], 9900),
    { ok: true, modo: 'envio', costoCents: 9900, pideDireccion: true, pideZona: false })
})

test('problemaDireccion según el modo', () => {
  const completa = { calle: 'Calle 1', numeroExterior: '10', colonia: 'Centro', cp: '06000', ciudad: 'CDMX', estado: 'CDMX' }
  assert.equal(problemaDireccion('recoger', {}), null)
  assert.equal(problemaDireccion('zonas', { ...completa, ciudad: '', estado: '' }), null)
  assert.equal(problemaDireccion('envio', completa), null)
  assert.match(problemaDireccion('envio', { ...completa, estado: '' })!, /Estado/)
  assert.match(problemaDireccion('envio', { ...completa, cp: '00000' })!, /Código postal/)
  assert.match(problemaDireccion('zonas', { ...completa, colonia: ' ' })!, /Zona/)
})

test('totalConEnvio suma el envío después del descuento', () => {
  assert.equal(totalConEnvio(10000, 2000, 9900), 17900)
  assert.equal(totalConEnvio(1000, 5000, 9900), 9900)   // el cupón no descuenta el envío
  assert.equal(totalConEnvio(1000, 0, 0), 1000)
})
