import { NextRequest, NextResponse } from 'next/server'
import { safeNextPath, esTipoEnlaceCorreo } from '@tienda/shared/rutas'
import { createAuthClient } from '@/lib/supabase/server'

// Destino de los enlaces de correo del panel (recuperar contraseña).
// Acepta ?token_hash=&type= (plantillas de docs/correos/, sirve en cualquier
// dispositivo) y ?code= (plantilla por defecto, solo en el mismo navegador).
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const code = searchParams.get('code')
  const fallback = type === 'recovery' ? '/login/nueva-contrasena' : '/'
  const next = safeNextPath(searchParams.get('next'), fallback)
  const enlaceInvalido = NextResponse.redirect(`${origin}/login?error=enlace`)

  const supabase = await createAuthClient()
  let error
  if (tokenHash && esTipoEnlaceCorreo(type)) {
    ({ error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type }))
  } else if (code) {
    ({ error } = await supabase.auth.exchangeCodeForSession(code))
  } else {
    return enlaceInvalido
  }
  if (error) return enlaceInvalido
  return NextResponse.redirect(`${origin}${next}`)
}
