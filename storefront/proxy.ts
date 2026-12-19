import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Next 16 renombró `middleware.ts` a `proxy.ts` (corre siempre en Node.js).
// Refresca la sesión de Supabase en cada petición y reescribe las cookies.
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
          // Required by v0.12+: set Cache-Control headers so CDN doesn't cache auth responses
          Object.entries(headers ?? {}).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value)
          )
        },
      },
    }
  )

  await supabase.auth.getUser()

  return supabaseResponse
}

export const config = {
  // Los avisos de pago (api/pagos-en-linea) no usan sesión: se dejan fuera
  // para responder más rápido y no tocar el cuerpo de la petición.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api/pagos-en-linea|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
