// Pruebas de las reglas de rutas de los enlaces de correo.
// Corre con:  npm test  (desde la raíz)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { safeNextPath, esTipoEnlaceCorreo } from './rutas.ts'

test('safeNextPath acepta rutas internas', () => {
  assert.equal(safeNextPath('/account/nueva-contrasena', '/account'), '/account/nueva-contrasena')
})

test('safeNextPath rechaza redirecciones a otros sitios', () => {
  assert.equal(safeNextPath('https://malo.example', '/account'), '/account')
  assert.equal(safeNextPath('//malo.example', '/account'), '/account')
  assert.equal(safeNextPath('/\\malo.example', '/account'), '/account')
  assert.equal(safeNextPath(null, '/account'), '/account')
  assert.equal(safeNextPath('', '/'), '/')
})

test('esTipoEnlaceCorreo solo acepta tipos conocidos', () => {
  assert.equal(esTipoEnlaceCorreo('recovery'), true)
  assert.equal(esTipoEnlaceCorreo('signup'), true)
  assert.equal(esTipoEnlaceCorreo('admin'), false)
  assert.equal(esTipoEnlaceCorreo(null), false)
})
