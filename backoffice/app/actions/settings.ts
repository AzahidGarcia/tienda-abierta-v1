'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
// zod 4: z.guid() acepta cualquier UUID 8-4-4-4-12, igual que z.string().uuid() en zod 3
// (z.uuid() de zod 4 es más estricto y rechazaría IDs de prueba no RFC).
import { requireAdmin } from '@/lib/auth'
import { pesosToCents } from '@tienda/shared/dinero'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

// Configuración de la tienda: SOLO administradores.
// El webhook de Slack ya no se guarda aquí: se configura con la variable de
// entorno SLACK_WEBHOOK_URL (los secretos no van en la base de datos).

const settingsSchema = z.object({
  subscriptionDiscount: z.coerce.number().int().min(0).max(100),
  lowStockThreshold: z.coerce.number().int().min(0).max(100000),
  // Costo del envío nacional en pesos; vacío = usar la variable NEXT_PUBLIC_COSTO_ENVIO
  shippingFlat: z.string().trim().max(12),
})

export async function saveSettings(input: { subscriptionDiscount: string; lowStockThreshold: string; shippingFlat?: string }) {
  const { t } = await leerTraductor()
  const { db } = await requireAdmin()

  const parsed = settingsSchema.safeParse({ ...input, shippingFlat: input.shippingFlat ?? '' })
  if (!parsed.success) return { error: t('Revisa los valores: deben ser números enteros válidos.') }

  // Se guardan como números JSON (antes se guardaban como texto doblemente serializado)
  const updates = [
    { key: 'subscription_discount_percentage', value: parsed.data.subscriptionDiscount },
    { key: 'low_stock_global_threshold',       value: parsed.data.lowStockThreshold },
  ]

  for (const update of updates) {
    const { error } = await db.from('app_config').update({ value: update.value }).eq('key', update.key)
    if (error) {
      console.error('[settings] error guardando', update.key, error)
      return { error: t('No se pudo guardar la configuración.') }
    }
  }

  // Envío nacional: se crea, cambia o borra la clave (borrarla = usar la variable)
  const envio = parsed.data.shippingFlat
  if (envio === '') {
    const { error } = await db.from('app_config').delete().eq('key', 'shipping_flat_cents')
    if (error) {
      console.error('[settings] error quitando costo de envío', error)
      return { error: t('No se pudo guardar la configuración.') }
    }
  } else {
    const pesos = Number(envio)
    if (!Number.isFinite(pesos) || pesos < 0 || pesos > 100000) return { error: t('El costo de envío debe ser un número de 0 en adelante.') }
    const { error } = await db.from('app_config').upsert(
      { key: 'shipping_flat_cents', value: pesosToCents(pesos), label: 'Costo de envío nacional (centavos)' },
      { onConflict: 'key' },
    )
    if (error) {
      console.error('[settings] error guardando costo de envío', error)
      return { error: t('No se pudo guardar la configuración.') }
    }
  }

  revalidatePath('/settings')
  return { success: true }
}

const zoneSchema = z.object({
  colonia: z.string().trim().min(2).max(120),
  cp: z.string().trim().regex(/^\d{5}$/).nullable(),
})

export async function addDeliveryZone(colonia: string, cp?: string) {
  const { t } = await leerTraductor()
  const { db } = await requireAdmin()

  const parsed = zoneSchema.safeParse({ colonia, cp: cp ? cp : null })
  if (!parsed.success) return { error: t('Nombre de zona o código postal inválido.') }

  const { data: zone, error } = await db
    .from('delivery_zones')
    .insert({ colonia: parsed.data.colonia, cp: parsed.data.cp, is_active: true })
    .select()
    .single()

  if (error) {
    console.error('[settings] error agregando zona', error)
    return { error: t('No se pudo agregar la zona.') }
  }
  revalidatePath('/settings')
  return { zone }
}

export async function removeDeliveryZone(id: string) {
  const { t } = await leerTraductor()
  const { db } = await requireAdmin()
  if (!z.guid().safeParse(id).success) return { error: t('Zona inválida.') }

  const { error } = await db.from('delivery_zones').update({ is_active: false }).eq('id', id)
  if (error) {
    console.error('[settings] error quitando zona', error)
    return { error: t('No se pudo quitar la zona.') }
  }
  revalidatePath('/settings')
  return { success: true }
}
