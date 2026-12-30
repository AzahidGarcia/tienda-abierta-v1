import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@tienda/shared/database.types'
import { COOKIE_IDIOMA, COOKIE_IDIOMA_SYNC, cookiesIdiomaDeCuenta, elegirIdioma, esIdioma } from '@tienda/shared/idiomas'
import { traductorDe } from '@tienda/shared/idiomas-catalogos'
import { leerIdiomaGeneral } from '@tienda/shared/idiomas-servidor'

export async function updateSession(request: NextRequest) {
  // /instalar debe abrir aunque falten las variables de Supabase (justo eso
  // es lo que revisa), así que no se toca Supabase aquí. La página revisa
  // sola si quien la abre tiene sesión de admin.
  if (request.nextUrl.pathname === '/instalar' || request.nextUrl.pathname.startsWith('/instalar/')) {
    return NextResponse.next({ request })
  }

  // Cookies y encabezados que hay que mandar de vuelta al navegador (sesión de
  // Supabase e idioma). Se juntan aquí y se aplican al final a la respuesta que
  // toque, también a las redirecciones y a los 401/403: si no, el navegador
  // perdería la sesión refrescada o el idioma sincronizado.
  const cookiesNuevas: { name: string; value: string; options?: CookieOptions }[] = []
  const encabezados: Record<string, string> = {}
  function conCookies<R extends NextResponse>(respuesta: R): R {
    cookiesNuevas.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options))
    Object.entries(encabezados).forEach(([llave, valor]) => respuesta.headers.set(llave, valor))
    return respuesta
  }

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
          cookiesNuevas.push(...cookiesToSet)
          Object.assign(encabezados, headers ?? {})
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Idioma guardado en la cuenta → cookie del idioma (igual que en la tienda,
  // storefront/proxy.ts). Solo se consulta cuando la marca idioma_sync no es de
  // este usuario; dura 10 min, así un cambio en otro dispositivo llega pronto.
  // Solo en GET: en un POST (por ejemplo, la acción del selector de idioma) la
  // acción pone el idioma nuevo, y si aquí se pusiera el anterior en la misma
  // respuesta, no hay garantía de cuál de las dos cookies gana.
  if (user && request.method === 'GET' && request.cookies.get(COOKIE_IDIOMA_SYNC)?.value !== user.id) {
    // RLS: cada quien lee solo su fila
    const { data, error } = await supabase.from('idioma_usuario').select('idioma').eq('user_id', user.id).maybeSingle()
    // Si falla (p. ej. falta la migración 008), se reintenta en la siguiente petición
    if (!error) {
      const segura = request.nextUrl.protocol === 'https:' || request.headers.get('x-forwarded-proto')?.split(',')[0].trim() === 'https'
      for (const cookie of cookiesIdiomaDeCuenta(user.id, data?.idioma, segura)) {
        request.cookies.set(cookie.name, cookie.value)
        cookiesNuevas.push(cookie)
      }
    }
  }

  // Todo el panel pide sesión, salvo /login, /auth/* y /instalar
  // (/instalar se abre antes de que exista cualquier cuenta; ver app/instalar/page.tsx)
  const isPublicPath = request.nextUrl.pathname.startsWith('/login') ||
                       request.nextUrl.pathname.startsWith('/auth') ||
                       request.nextUrl.pathname.startsWith('/instalar')

  // Las rutas de API (app/api/*) contestan JSON: redirigir a /login le
  // devolvería una página HTML a un fetch(). Cada ruta vuelve a verificar.
  const esApi = request.nextUrl.pathname.startsWith('/api/')
  // Traductor de los mensajes 401/403: la cookie ya sincronizada con la cuenta
  // y, si no hay, el idioma general. Solo se arma al contestar un error, para no
  // consultar el idioma general en cada petición.
  async function traductor() {
    const cookie = request.cookies.get(COOKIE_IDIOMA)?.value
    const general = esIdioma(cookie) ? undefined : await leerIdiomaGeneral()
    return traductorDe(elegirIdioma(cookie, general, process.env.IDIOMA_POR_DEFECTO))
  }

  if (!user && !isPublicPath) {
    if (esApi) return conCookies(NextResponse.json({ error: (await traductor()).t('Inicia sesión en el panel.') }, { status: 401 }))
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return conCookies(NextResponse.redirect(url))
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
      // signOut() borra la sesión con setAll: conCookies manda ese borrado al navegador
      await supabase.auth.signOut()
      if (esApi) return conCookies(NextResponse.json({ error: (await traductor()).t('Tu cuenta no es del equipo.') }, { status: 403 }))
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('error', 'unauthorized')
      return conCookies(NextResponse.redirect(url))
    }
  }

  return conCookies(NextResponse.next({ request }))
}
