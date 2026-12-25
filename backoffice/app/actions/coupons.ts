'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
// zod 4: z.guid() acepta cualquier UUID 8-4-4-4-12, igual que z.string().uuid() en zod 3
// (z.uuid() de zod 4 es más estricto y rechazaría IDs de prueba no RFC).
import { requireStaff } from '@/lib/auth'
import { siteConfig } from '@tienda/shared/site-config'
import { formatCurrency, pesosToCents } from '@tienda/shared/dinero'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

// Columnas reales de la tabla coupons (migración 001):
//   discount_value  → porcentaje (10 = 10 %) o, si es 'fixed', CENTAVOS
//   uses_count, valid_from, valid_until, max_uses
//
// El formulario manda el monto fijo en PESOS; aquí se convierte a centavos.

// Lo más que admite la columna discount_value: $999.99
const MAXIMO_FIJO_CENTS = 99999

// Los mensajes van marcados: saveCoupon() los traduce al responder.
const couponSchema = z.object({
  id: z.guid().optional(),
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,30}$/, marca('El código solo admite letras, números, - y _ (3 a 30 caracteres).')),
  discount_type: z.enum(['percentage', 'fixed']),
  discount_value: z.coerce.number().positive(marca('El valor debe ser mayor a 0.')),
  minimum_order_cents: z.coerce.number().int().min(0).default(0),
  max_uses: z.coerce.number().int().min(1).nullable(),
  // Fecha YYYY-MM-DD (vacía = sin vencimiento)
  valid_until: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  is_active: z.boolean(),
})

function emptyToNull(value: FormDataEntryValue | null) {
  return value === null || value === '' ? null : String(value)
}

export async function saveCoupon(fd: FormData) {
  const { t, locale } = await leerTraductor()
  const { db } = await requireStaff()

  const parsed = couponSchema.safeParse({
    id: emptyToNull(fd.get('id')) ?? undefined,
    code: fd.get('code'),
    discount_type: fd.get('discount_type'),
    discount_value: fd.get('discount_value'),
    minimum_order_cents: emptyToNull(fd.get('minimum_order_cents')) ?? 0,
    max_uses: emptyToNull(fd.get('max_uses')),
    valid_until: emptyToNull(fd.get('valid_until')),
    is_active: fd.get('is_active') === 'true',
  })
  if (!parsed.success) {
    return { error: t(parsed.error.issues[0]?.message ?? marca('Datos inválidos.')) }
  }
  const input = parsed.data

  // Porcentaje: 1–100. Monto fijo: pesos → centavos (la columna admite hasta 99999.99).
  let discountValue: number
  if (input.discount_type === 'percentage') {
    if (input.discount_value > 100) return { error: t('El porcentaje no puede ser mayor a 100.') }
    discountValue = input.discount_value
  } else {
    discountValue = pesosToCents(input.discount_value)
    if (discountValue > MAXIMO_FIJO_CENTS) return { error: t('El monto fijo máximo es {monto}.', { monto: formatCurrency(MAXIMO_FIJO_CENTS, locale) }) }
  }

  const payload = {
    code: input.code,
    discount_type: input.discount_type,
    discount_value: discountValue,
    minimum_order_cents: input.minimum_order_cents || null,
    max_uses: input.max_uses,
    // Vence al final del día en la zona horaria de la tienda
    valid_until: input.valid_until ? `${input.valid_until}T23:59:59${siteConfig.utcOffset}` : null,
    is_active: input.is_active,
  }

  const { error } = input.id
    ? await db.from('coupons').update(payload).eq('id', input.id)
    : await db.from('coupons').insert(payload)

  if (error) {
    console.error('[coupons] error guardando cupón', error)
    if (error.code === '23505') return { error: t('Ya existe un cupón con ese código.') }
    return { error: t('No se pudo guardar el cupón.') }
  }

  revalidatePath('/coupons')
  return { success: true }
}

export async function toggleCoupon(id: string, is_active: boolean) {
  const { t } = await leerTraductor()
  const { db } = await requireStaff()
  if (!z.guid().safeParse(id).success) return { error: t('Cupón inválido.') }

  const { error } = await db.from('coupons').update({ is_active: Boolean(is_active) }).eq('id', id)
  if (error) {
    console.error('[coupons] error cambiando estado', error)
    return { error: t('No se pudo actualizar el cupón.') }
  }
  revalidatePath('/coupons')
  return { success: true }
}
