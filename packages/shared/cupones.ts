// ============================================================
// @tienda/shared/cupones — cuándo un cupón es válido y cuánto descuenta.
//
// Regla que vive aquí: vigencia, usos máximos, pedido mínimo y el cálculo
// del descuento. La usan la vista previa del cupón (/api/coupons/validate)
// y el checkout de la tienda, para que lo que ve el cliente y lo que se
// cobra sean exactamente lo mismo.
//
// Si cambias esto, revisa docs/MAPA.md para ver a quién afecta.
// ============================================================

import type { Database } from './database.types'
import { formatCurrency, porcentajeDeCents } from './dinero.ts'
import { TRADUCTOR_BASE, type Traductor } from './idiomas.ts'

type Coupon = Database['public']['Tables']['coupons']['Row']

// Devuelve un mensaje de error si el cupón no se puede usar, o null si es válido.
// El mensaje sale en el idioma del traductor (español si no se pasa ninguno).
export function couponProblem(
  coupon: Coupon, subtotalCents: number, now = new Date(), { t, locale }: Traductor = TRADUCTOR_BASE,
): string | null {
  if (!coupon.is_active) return t('Cupón no válido o inactivo')
  if (new Date(coupon.valid_from) > now) return t('Este cupón todavía no está vigente')
  if (coupon.valid_until && new Date(coupon.valid_until) <= now) return t('Este cupón ha vencido')
  if (coupon.max_uses !== null && coupon.uses_count >= coupon.max_uses) return t('Este cupón ya se agotó')
  if (coupon.minimum_order_cents && subtotalCents < coupon.minimum_order_cents) {
    return t('Pedido mínimo de {monto} MXN', { monto: formatCurrency(coupon.minimum_order_cents, locale) })
  }
  return null
}

// Calcula el descuento en centavos.
//   percentage: discount_value es el porcentaje (10 = 10 %)
//   fixed:      discount_value YA está en centavos (5000 = $50.00)
// Nunca descuenta más que el subtotal.
export function couponDiscountCents(coupon: Coupon, subtotalCents: number): number {
  const value = Number(coupon.discount_value)
  const discount = coupon.discount_type === 'percentage'
    ? porcentajeDeCents(subtotalCents, value)
    : Math.round(value)
  return Math.min(Math.max(0, discount), subtotalCents)
}
