'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { normalizarApariencia, type Apariencia } from '@tienda/shared/apariencia'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

// Guarda la apariencia de la tienda (Panel → Apariencia). SOLO administradores.
// Lo que llega del navegador pasa por normalizarApariencia(): solo se guardan
// colores #RRGGBB, fuentes de la lista y valores conocidos.
export async function guardarApariencia(entrada: Apariencia) {
  const { t } = await leerTraductor()
  const { db } = await requireAdmin()
  const apariencia = normalizarApariencia(entrada)

  const { error } = await db.from('app_config').upsert(
    { key: 'apariencia', value: apariencia as unknown as never, label: 'Apariencia de la tienda' },
    { onConflict: 'key' },
  )
  if (error) {
    console.error('[apariencia] no se pudo guardar', error.code)
    return { error: t('No se pudo guardar la apariencia. Intenta de nuevo.') }
  }

  // El panel usa el mismo acento y fuentes: se vuelve a pintar completo
  revalidatePath('/', 'layout')
  return { ok: true as const, apariencia }
}
