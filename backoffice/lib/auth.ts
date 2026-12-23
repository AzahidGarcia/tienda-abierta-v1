import { redirect } from 'next/navigation'
import { createAuthClient, createServiceClient } from '@/lib/supabase/server'

// ============================================================
// Control de acceso del panel.
//
// El proxy (antes middleware) ya bloquea a quien no es staff, pero NO dependemos solo de
// él (ver CVE-2025-29927): cada página y cada server action del panel llama
// a requireStaff() o requireAdmin() antes de tocar datos, y cada ruta de API
// (app/api/*) a leerSesionStaff().
//
// Solo después de esa verificación se entrega el cliente con service-role
// (`db`), así es imposible usarlo sin haber comprobado al usuario.
// ============================================================

export async function requireStaff() {
  const sesion = await leerSesionStaff()
  if (sesion.estado === 'sin-sesion') redirect('/login')
  if (sesion.estado === 'no-staff') redirect('/login?error=unauthorized')

  return { user: sesion.user, staff: sesion.staff, db: createServiceClient() }
}

// La misma verificación que requireStaff(), pero sin redirigir: para las
// rutas de API (app/api/*), que deben contestar 401/403 en JSON en lugar de
// mandar a /login. No entrega el cliente con service-role a propósito.
export async function leerSesionStaff() {
  const auth = await createAuthClient()
  const { data: { user } } = await auth.auth.getUser()
  if (!user) return { estado: 'sin-sesion' as const }

  // RLS (staff_own_read) permite a cada usuario leer solo su propio perfil
  const { data: staff } = await auth
    .from('staff_profiles')
    .select('id, full_name, role, is_active')
    .eq('id', user.id)
    .eq('is_active', true)
    .maybeSingle()

  if (!staff) return { estado: 'no-staff' as const }
  return { estado: 'ok' as const, user, staff }
}

// Igual que requireStaff(), pero además exige rol "admin".
export async function requireAdmin() {
  const ctx = await requireStaff()
  if (ctx.staff.role !== 'admin') redirect('/?error=admin-only')
  return ctx
}
