import { redirect } from 'next/navigation'
import { createAuthClient } from '@/lib/supabase/server'
import { NuevaContrasenaForm } from '@/components/auth/nueva-contrasena-form'
import { siteConfig } from '@tienda/shared/site-config'
import { Marca } from '@/components/marca/marca'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

export const dynamic = 'force-dynamic'

export default async function NuevaContrasenaPage() {
  const { t } = await leerTraductor()
  const supabase = await createAuthClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?error=enlace')

  return (
    <main className="min-h-screen bg-brand-fondo flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-brand-muted rounded-tema shadow-sm p-6 sm:p-8">
        <div className="text-center mb-8">
          <Marca tamano="lg" />
          <p className="text-brand-subtle text-sm mt-1">{t('Contraseña nueva para {correo}', { correo: user.email ?? '' })}</p>
        </div>
        <NuevaContrasenaForm />
      </div>
    </main>
  )
}
