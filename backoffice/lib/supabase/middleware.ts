import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@tienda/shared/database.types'
import { COOKIE_IDIOMA, elegirIdioma } from '@tienda/shared/idiomas'
import { traductorDe } from '@tienda/shared/idiomas-catalogos'

export async function updateSession(request: NextRequest) {
  // /instalar debe abrir aunque falten las variables de Supabase (justo eso
  // es lo que revisa), así que no se toca Supabase aquí. La página revisa
  // sola si quien la abre tiene sesión de admin.
  if (request.nextUrl.pathname === '/instalar' || request.nextUrl.pathname.startsWith('/instalar/')) {
    return NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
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
          Object.entries(headers ?? {}).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Todo el panel pide sesión, salvo /login, /auth/* y /instalar
  // (/instalar se abre antes de que exista cualquier cuenta; ver app/instalar/page.tsx)
  const isPublicPath = request.nextUrl.pathname.startsWith('/login') ||
                       request.nextUrl.pathname.startsWith('/auth') ||
                       request.nextUrl.pathname.startsWith('/instalar')

  // Las rutas de API (app/api/*) contestan JSON: redirigir a /login le
  // devolvería una página HTML a un fetch(). Cada ruta vuelve a verificar.
  const { t } = traductorDe(elegirIdioma(request.cookies.get(COOKIE_IDIOMA)?.value, process.env.IDIOMA_POR_DEFECTO))
  const esApi = request.nextUrl.pathname.startsWith('/api/')

  if (!user && !isPublicPath) {
    if (esApi) return NextResponse.json({ error: t('Inicia sesión en el panel.') }, { status: 401 })
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // If logged in but not staff, redirect to unauthorized
  if (user && !isPublicPath) {
    const { data: staff } = await supabase
      .from('staff_profiles')
      .select('id, role, is_active')
      .eq('id', user.id)
      .eq('is_active', true)
      .single()

    if (!staff) {
      await supabase.auth.signOut()
      if (esApi) return NextResponse.json({ error: t('Tu cuenta no es del equipo.') }, { status: 403 })
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('error', 'unauthorized')
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
