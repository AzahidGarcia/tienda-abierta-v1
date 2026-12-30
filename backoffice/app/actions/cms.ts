'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
// zod 4: z.guid() acepta cualquier UUID 8-4-4-4-12, igual que z.string().uuid() en zod 3
// (z.uuid() de zod 4 es más estricto y rechazaría IDs de prueba no RFC).
import { requireStaff } from '@/lib/auth'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

const cmsSchema = z.object({
  id: z.guid(),
  body: z.string().max(5000),
})

export async function updateCmsContent(id: string, body: string) {
  const { t } = await leerTraductor()
  const { db, user } = await requireStaff()

  const parsed = cmsSchema.safeParse({ id, body })
  if (!parsed.success) return { error: t('Contenido inválido (máximo 5000 caracteres).') }

  const { error } = await db
    .from('cms_content')
    .update({ body: parsed.data.body, updated_by: user.id })
    .eq('id', parsed.data.id)

  if (error) {
    console.error('[cms] error guardando contenido', error)
    return { error: t('No se pudo guardar el contenido.') }
  }
  revalidatePath('/content')
  return { success: true }
}
