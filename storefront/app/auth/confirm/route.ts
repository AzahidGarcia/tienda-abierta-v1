import { NextRequest, NextResponse } from 'next/server'
import { safeNextPath, esTipoEnlaceCorreo } from '@tienda/shared/rutas'
import { createClient } from '@/lib/supabase/server'
import { asegurarCliente } from '@/lib/cliente'

// Destino de TODOS los enlaces de correo de la tienda (confirmar cuenta,
// recuperar contraseña). Acepta los dos formatos que puede mandar Supabase:
//   ?token_hash=...&type=...  plantillas de docs/correos/. Funciona aunque el
//                             correo se abra en otro dispositivo o navegador.
//   ?code=...                 plantilla por defecto de Supabase (flujo PKCE).
//                             Solo funciona en el navegador donde se pidió.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const code = searchParams.get('code')
  const fallback = type === 'recovery' ? '/account/nueva-contrasena' : '/account'
  const next = safeNextPath(searchParams.get('next'), fallback)
  const enlaceInvalido = NextResponse.redirect(`${origin}/account/login?error=enlace`)

  const supabase = await createClient()
  let resultado
  if (tokenHash && esTipoEnlaceCorreo(type)) {
    resultado = await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
  } else if (code) {
    resultado = await supabase.auth.exchangeCodeForSession(code)
  } else {
    return enlaceInvalido
  }
  if (resultado.error || !resultado.data.user) return enlaceInvalido

  await asegurarCliente(supabase, resultado.data.user)
  return NextResponse.redirect(`${origin}${next}`)
}
