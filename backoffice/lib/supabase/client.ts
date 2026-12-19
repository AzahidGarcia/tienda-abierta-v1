import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@tienda/shared/database.types'

// Browser client — anon key ONLY, used for auth UI flows
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
