import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

// Next 16 renombró `middleware.ts` a `proxy.ts` (corre siempre en Node.js).
// Refresca la sesión y saca del panel a quien no sea staff activo.
// Ojo: las páginas y acciones vuelven a verificar con requireStaff().
export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
