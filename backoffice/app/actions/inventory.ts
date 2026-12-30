'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
// zod 4: z.guid() acepta cualquier UUID 8-4-4-4-12, igual que z.string().uuid() en zod 3
// (z.uuid() de zod 4 es más estricto y rechazaría IDs de prueba no RFC).
import { requireStaff } from '@/lib/auth'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

const adjustSchema = z.object({
  inventoryId: z.guid(),
  variantId: z.guid(),
  adjustment: z.number().int().min(-100000).max(100000),
  threshold: z.number().int().min(0).max(100000),
  autoHide: z.boolean(),
  notes: z.string().max(500),
})

export async function adjustInventory(rawInput: z.input<typeof adjustSchema>) {
  const { t } = await leerTraductor()
  const { db, user } = await requireStaff()

  const parsed = adjustSchema.safeParse(rawInput)
  if (!parsed.success) return { error: t('Datos inválidos.') }
  const input = parsed.data

  const { data: currentInv, error: readError } = await db
    .from('inventory')
    .select('quantity, variant_id')
    .eq('id', input.inventoryId)
    .maybeSingle()

  if (readError) {
    console.error('[inventory] error leyendo inventario', readError)
    return { error: t('Error al actualizar el inventario.') }
  }
  if (!currentInv || currentInv.variant_id !== input.variantId) return { error: t('Inventario no encontrado.') }

  // Nota: es leer-y-escribir (no atómico). Para un panel con pocas personas
  // es suficiente; `.eq('quantity', ...)` evita pisar un cambio simultáneo.
  const newQuantity = Math.max(0, currentInv.quantity + input.adjustment)

  const { data: updated, error: updateError } = await db
    .from('inventory')
    .update({
      quantity: newQuantity,
      low_stock_threshold: input.threshold,
      auto_hide_when_empty: input.autoHide,
    })
    .eq('id', input.inventoryId)
    .eq('quantity', currentInv.quantity)
    .select('id')

  if (updateError) {
    console.error('[inventory] error actualizando', updateError)
    return { error: t('Error al actualizar el inventario.') }
  }
  if (!updated || updated.length === 0) {
    return { error: t('El inventario cambió mientras lo editabas. Recarga la página.') }
  }

  // Se registra el cambio real aplicado (puede ser menor si se topó en 0)
  const applied = newQuantity - currentInv.quantity
  if (applied !== 0) {
    const { error: logError } = await db.from('inventory_adjustments').insert({
      variant_id: input.variantId,
      adjustment: applied,
      reason: 'manual',
      notes: input.notes || null,
      performed_by: user.id,
    })
    if (logError) console.error('[inventory] error registrando ajuste', logError)
  }

  revalidatePath('/inventory')
  revalidatePath('/')
  return { success: true }
}
