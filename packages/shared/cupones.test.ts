// Pruebas de las reglas de cupones (vigencia, usos, mínimo y descuento).
// Son las mismas que usa el checkout para cobrar: si fallan, la tienda
// estaría cobrando distinto de lo que muestra la vista previa.
// Corre con:  npm test  (desde la raíz)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { couponProblem, couponDiscountCents } from './cupones.ts'

// Cupón base válido; cada prueba cambia solo lo que le interesa.
function cupon(cambios: Record<string, unknown> = {}) {
  return {
    id: '00000000-0000-0000-0000-000000000001',
    code: 'PRUEBA',
    discount_type: 'percentage',
    discount_value: 10,
    minimum_order_cents: null,
    max_uses: null,
    uses_count: 0,
    valid_from: '2026-01-01T00:00:00Z',
    valid_until: null,
    is_active: true,
    description: null,
    created_at: '2026-01-01T00:00:00Z',
    ...cambios,
  } as Parameters<typeof couponProblem>[0]
}
const hoy = new Date('2026-06-01T12:00:00Z')

test('un cupón vigente no tiene problema', () => {
  assert.equal(couponProblem(cupon(), 10000, hoy), null)
})

test('rechaza inactivo, futuro, vencido y agotado', () => {
  assert.match(couponProblem(cupon({ is_active: false }), 10000, hoy)!, /inactivo/)
  assert.match(couponProblem(cupon({ valid_from: '2026-07-01T00:00:00Z' }), 10000, hoy)!, /todavía no/)
  assert.match(couponProblem(cupon({ valid_until: '2026-05-31T00:00:00Z' }), 10000, hoy)!, /vencido/)
  assert.match(couponProblem(cupon({ max_uses: 5, uses_count: 5 }), 10000, hoy)!, /agotó/)
})

test('respeta el pedido mínimo', () => {
  assert.notEqual(couponProblem(cupon({ minimum_order_cents: 20000 }), 15000, hoy), null)
  assert.equal(couponProblem(cupon({ minimum_order_cents: 20000 }), 20000, hoy), null)
})

test('porcentaje y monto fijo (en centavos)', () => {
  assert.equal(couponDiscountCents(cupon({ discount_value: 10 }), 25000), 2500)
  assert.equal(couponDiscountCents(cupon({ discount_type: 'fixed', discount_value: 5000 }), 25000), 5000)
})

test('nunca descuenta más que el subtotal', () => {
  assert.equal(couponDiscountCents(cupon({ discount_type: 'fixed', discount_value: 99999 }), 3000), 3000)
  assert.equal(couponDiscountCents(cupon({ discount_value: 150 }), 3000), 3000)
})
