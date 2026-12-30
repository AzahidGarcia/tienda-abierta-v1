'use server'

import { createAuthClient } from '@/lib/supabase/server'
import { esIdioma, esIdiomaGuardable } from '@tienda/shared/idiomas'
import { leerTraductor, ponerCookiesIdioma } from '@tienda/shared/idiomas-servidor'

// El selector de idioma del menú, del login y de /instalar llama a esta acción.
// 1. Pone la cookie del idioma desde el servidor (vale para este navegador).
// 2. Si hay sesión, guarda el idioma en la cuenta (tabla idioma_usuario) con el
//    cliente de la sesión: RLS deja a cada quien escribir solo su fila. Así la
//    persona ve su idioma en cualquier dispositivo donde entre. No usa la llave
//    de servicio: cada quien cambia solo el suyo (también en /login, sin sesión).
// "pseudo" (modo de prueba) no se guarda en la cuenta.
export async function guardarIdioma(idioma: string) {
  if (!esIdioma(idioma)) return { error: (await leerTraductor()).t('Idioma desconocido.') }

  let userId: string | undefined
  try {
    const supabase = await createAuthClient()
    const { data: { user } } = await supabase.auth.getUser()
    userId = user?.id
    if (user && esIdiomaGuardable(idioma)) {
      const { error } = await supabase
        .from('idioma_usuario')
        .upsert({ user_id: user.id, idioma, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
      if (error) console.error('[idioma] no se pudo guardar en la cuenta', error.message)
    }
  } catch (err) {
    // Sin base (p. ej. en /instalar, sin variables de Supabase) el idioma igual queda en este navegador
    console.error('[idioma] no se pudo leer la sesión', err)
  }

  // Con sesión se marca como ya sincronizado: si no, el proxy volvería a poner
  // el idioma anterior de la cuenta en la siguiente petición.
  await ponerCookiesIdioma(idioma, userId)
  return { ok: true }
}
