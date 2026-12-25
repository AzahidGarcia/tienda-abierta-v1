'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

export async function updateProfile(fd: FormData) {
  const { t } = await leerTraductor()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: t('No autenticado.') }

  const full_name = String(fd.get('full_name') ?? '').trim().slice(0, 120)
  const phone     = String(fd.get('phone') ?? '').trim().slice(0, 20)

  if (full_name.length < 2) return { error: t('El nombre debe tener al menos 2 caracteres.') }

  const { error } = await supabase
    .from('customers')
    .upsert({ id: user.id, email: user.email ?? '', full_name, phone })

  if (error) {
    console.error('[account] error actualizando perfil', error)
    return { error: t('Error al actualizar. Intenta de nuevo.') }
  }

  revalidatePath('/account')
  revalidatePath('/account/profile')
  return { success: true }
}

// El cliente cancela SU pedido mientras siga pendiente.
// cancel_my_order (migraciones 003/004) usa auth.uid() y llama al comando
// único cambiar_estado_pedido(), así que no es posible cancelar pedidos
// ajenos ni cambiar otra cosa que el status.
export async function cancelMyOrder(orderId: string) {
  const { t } = await leerTraductor()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: t('No autenticado.') }

  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return { error: t('Pedido inválido.') }

  const { data: cancelled, error } = await supabase.rpc('cancel_my_order', { p_order_id: orderId })
  if (error) {
    console.error('[account] error cancelando pedido', error)
    return { error: t('No se pudo cancelar el pedido. Intenta de nuevo.') }
  }
  if (!cancelled) return { error: t('Este pedido ya no se puede cancelar.') }

  revalidatePath('/account')
  revalidatePath('/account/orders')
  revalidatePath(`/account/orders/${orderId}`)
  return { success: true }
}
