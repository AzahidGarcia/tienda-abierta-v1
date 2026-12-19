import { createServerClient } from '@supabase/ssr'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import type { Database } from '@tienda/shared/database.types'

// Cliente con la anon key + cookies de sesión: sirve para saber QUIÉN es el
// usuario (auth.getUser) y leer lo que RLS le permita.
// Desde Next 15+ cookies() es asíncrono: llámala con `await createAuthClient()`.
export async function createAuthClient() {
  const cookieStore = await cookies()
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // En Server Components no se pueden escribir cookies; proxy.ts lo hace.
          }
        },
      },
    }
  )
}

// Cliente con la SERVICE-ROLE key (se salta RLS).
//
// ⚠️ No lo importes directamente en páginas ni acciones: úsalo a través de
// requireStaff() / requireAdmin() en lib/auth.ts, que primero verifican que
// el usuario es staff activo.
//
// No usa cookies a propósito: si las usara, la sesión del usuario
// reemplazaría a la service-role key en las peticiones.
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error('Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY')
  }
  return createSupabaseClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
