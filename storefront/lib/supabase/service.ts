import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@tienda/shared/database.types'

// Cliente con la SERVICE-ROLE key: se salta RLS.
//
// ⚠️ Solo se usa en código de servidor (server actions / route handlers),
// nunca en componentes de cliente. Es la única vía para crear pedidos,
// validar cupones y generar números de pedido (ver migración 004).
//
// No usa cookies a propósito: así la sesión del usuario nunca reemplaza
// la service-role key en las peticiones.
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
