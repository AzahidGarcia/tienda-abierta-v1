import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@tienda/shared/database.types'

// Storefront server client — anon key ONLY. Service-role key never used here.
// Desde Next 15+ cookies() es asíncrono, por eso esta función también lo es:
// llámala siempre con `await createClient()`.
export async function createClient() {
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
            // Server Components can't set cookies — that's handled by proxy.ts
          }
        },
      },
    }
  )
}
