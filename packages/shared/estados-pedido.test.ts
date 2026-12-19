// Prueba mínima de la tabla de transiciones de pedidos.
// Corre con:  npm test  (desde la raíz)  o  node --test packages/shared/
//
// Fija la tabla esperada: si alguien cambia ALLOWED_TRANSITIONS sin querer,
// esta prueba falla. Si el cambio es a propósito, actualiza también la
// función transicion_pedido_permitida() en supabase/migrations/004_... y esta prueba.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ALLOWED_TRANSITIONS, ORDER_STATUSES, canTransition } from './estados-pedido.ts'

// Misma tabla que la función SQL transicion_pedido_permitida() (migración 004)
const TABLA_ESPERADA = {
  pending:   ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready:     ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
}

test('la tabla de transiciones coincide con la de la base de datos', () => {
  assert.deepEqual(ALLOWED_TRANSITIONS, TABLA_ESPERADA)
})

test('delivered y cancelled son finales', () => {
  for (const destino of ORDER_STATUSES) {
    assert.equal(canTransition('delivered', destino), false)
    assert.equal(canTransition('cancelled', destino), false)
  }
})

test('no se puede saltar pasos ni regresar', () => {
  assert.equal(canTransition('pending', 'confirmed'), true)
  assert.equal(canTransition('pending', 'delivered'), false)
  assert.equal(canTransition('ready', 'pending'), false)
  assert.equal(canTransition('pending', 'pending'), false)
})
