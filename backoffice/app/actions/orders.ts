'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
// zod 4: z.guid() acepta cualquier UUID 8-4-4-4-12, igual que z.string().uuid() en zod 3
// (z.uuid() de zod 4 es más estricto y rechazaría IDs de prueba no RFC).
import { requireStaff } from '@/lib/auth'
import { createAuthClient } from '@/lib/supabase/server'
import { ORDER_STATUSES, ORDER_STATUS_LABEL, type OrderStatus } from '@tienda/shared/estados-pedido'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

const inputSchema = z.object({
  orderId: z.guid(),
  status: z.enum(ORDER_STATUSES),
})

// Cambia el estado de un pedido desde el panel.
//
// La regla (qué transiciones se permiten y quién puede hacerlas) NO vive aquí:
// vive en la función SQL cambiar_estado_pedido() (migración 004), que es la
// misma que usa la tienda cuando el cliente cancela. Aquí solo validamos la
// entrada, llamamos al comando y traducimos sus errores a mensajes.
export async function updateOrderStatus(orderId: string, status: string) {
  const { t } = await leerTraductor()
  await requireStaff()

  const parsed = inputSchema.safeParse({ orderId, status })
  if (!parsed.success) return { error: t('Datos inválidos.') }
  const input = parsed.data

  // Se llama con la sesión del usuario (no con service-role) para que la
  // base de datos sepa QUIÉN hace el cambio y aplique is_staff().
  const auth = await createAuthClient()
  const { error } = await auth.rpc('cambiar_estado_pedido', {
    p_order_id: input.orderId,
    p_nuevo: input.status,
  })

  if (error) {
    // Los códigos los define cambiar_estado_pedido() en la migración 004
    switch (error.code) {
      case 'P0002':
        return { error: t('Pedido no encontrado.') }
      case '42501':
        return { error: t('No tienes permiso para cambiar este pedido.') }
      case '22023': {
        // En DETAIL viene el estado actual del pedido
        const actual = error.details as OrderStatus
        const de = t(ORDER_STATUS_LABEL[actual] ?? actual)
        return { error: t('No se puede pasar de "{de}" a "{a}".', { de, a: t(ORDER_STATUS_LABEL[input.status]) }) }
      }
      case '23514':
        // El trigger de inventario rechaza la confirmación si no alcanza el stock
        return { error: t('No hay inventario suficiente para confirmar este pedido.') }
      default:
        console.error('[orders] error actualizando estado', error)
        return { error: t('No se pudo actualizar el pedido.') }
    }
  }

  revalidatePath(`/orders/${input.orderId}`)
  revalidatePath('/orders')
  revalidatePath('/inventory')
  revalidatePath('/')
  return { success: true }
}
