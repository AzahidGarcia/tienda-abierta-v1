import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { COOKIE_IDIOMA_SYNC, cookiesIdiomaDeCuenta } from '@tienda/shared/idiomas'

// Next 16 renombró `middleware.ts` a `proxy.ts` (corre siempre en Node.js).
// 1. Refresca la sesión de Supabase en cada petición y reescribe sus cookies.
// 2. Si hay sesión, pone el idioma guardado en la cuenta (tabla idioma_usuario)
//    en la cookie del idioma, para que la persona vea el suyo en cualquier
//    dispositivo. Solo consulta la base cuando la marca idioma_sync no es de
//    este usuario (dura 10 min), no en cada petición.
export async function proxy(request: NextRequest) {
  // Cookies y encabezados que hay que mandar de vuelta al navegador. Se juntan
  // aquí y se aplican al final, sobre la respuesta que se arma ya con la
  // petición modificada (así la página de esta misma petición ve los valores nuevos).
  const cookiesNuevas: { name: string; value: string; options?: CookieOptions }[] = []
  const encabezados: Record<string, string> = {}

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
          cookiesNuevas.push(...cookiesToSet)
          // Required by v0.12+: set Cache-Control headers so CDN doesn't cache auth responses
          Object.assign(encabezados, headers ?? {})
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Solo en GET: en un POST (por ejemplo, la acción del selector de idioma) la
  // acción pone el idioma nuevo, y si aquí se pusiera el anterior en la misma
  // respuesta, no hay garantía de cuál de las dos cookies gana.
  if (user && request.method === 'GET' && request.cookies.get(COOKIE_IDIOMA_SYNC)?.value !== user.id) {
    // RLS: cada quien lee solo su fila
    const { data, error } = await supabase.from('idioma_usuario').select('idioma').eq('user_id', user.id).maybeSingle()
    // Si la consulta falla (p. ej. falta la migración 008) no se marca como
    // sincronizado y se intenta de nuevo en la siguiente petición.
    if (!error) {
      const segura = request.nextUrl.protocol === 'https:' || request.headers.get('x-forwarded-proto')?.split(',')[0].trim() === 'https'
      for (const cookie of cookiesIdiomaDeCuenta(user.id, data?.idioma, segura)) {
        request.cookies.set(cookie.name, cookie.value)
        cookiesNuevas.push(cookie)
      }
    }
  }

  const respuesta = NextResponse.next({ request })
  cookiesNuevas.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options))
  Object.entries(encabezados).forEach(([llave, valor]) => respuesta.headers.set(llave, valor))
  return respuesta
}

export const config = {
  // Los avisos de pago (api/pagos-en-linea) no usan sesión: se dejan fuera
  // para responder más rápido y no tocar el cuerpo de la petición.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api/pagos-en-linea|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
