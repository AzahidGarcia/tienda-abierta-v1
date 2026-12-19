import type { SupabaseClient, User } from '@supabase/supabase-js'
import type { Database } from '@tienda/shared/database.types'

// Crea la fila de customers de quien acaba de confirmar su correo (si aún no
// existe). Al registrarse todavía no hay sesión, así que RLS no deja crearla en
// ese momento; el nombre viaja en user_metadata.full_name desde el registro.
// No sobreescribe nada si la fila ya existe (ignoreDuplicates).
export async function asegurarCliente(supabase: SupabaseClient<Database>, user: User) {
  const nombre = typeof user.user_metadata?.full_name === 'string'
    ? user.user_metadata.full_name.trim().slice(0, 120)
    : null
  const { error } = await supabase
    .from('customers')
    .upsert(
      { id: user.id, email: user.email ?? '', full_name: nombre || null },
      { onConflict: 'id', ignoreDuplicates: true },
    )
  if (error) console.error('[cuenta] no se pudo crear la fila de cliente', error.code)
}
