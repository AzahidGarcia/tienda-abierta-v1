// Prueba mínima de las reglas de dinero (centavos ↔ pesos, descuentos).
// Corre con:  npm test  (desde la raíz)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { centsToPesos, pesosToCents, porcentajeDeCents, precioConSuscripcion, formatCurrency } from './dinero.ts'

test('centavos y pesos', () => {
  assert.equal(centsToPesos(4550), 45.5)
  assert.equal(pesosToCents(45.5), 4550)
  assert.equal(pesosToCents(0.1 + 0.2), 30) // sin errores de punto flotante
})

test('descuentos', () => {
  assert.equal(porcentajeDeCents(10000, 15), 1500)
  assert.equal(precioConSuscripcion(5000, 15), 4250)
  assert.equal(precioConSuscripcion(5000, 0), 5000)
})

test('formato de moneda', () => {
  assert.equal(formatCurrency(4550, 'es-MX'), '$45.50')
})
