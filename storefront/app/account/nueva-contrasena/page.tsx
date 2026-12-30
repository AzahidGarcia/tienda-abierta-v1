import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { NuevaContrasenaForm } from '@/components/account/nueva-contrasena-form'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Contraseña nueva'))
export const dynamic = 'force-dynamic'

export default async function NuevaContrasenaPage() {
  const { t } = await leerTraductor()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  // Sin sesión el enlace ya expiró o se abrió mal: se pide uno nuevo.
  if (!user) redirect('/account/login?error=enlace')

  return (
    <main className="pt-24 pb-16 px-4 min-h-screen flex items-center justify-center">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl text-brand-ink mb-2 text-center font-semibold">{t('Contraseña nueva')}</h1>
        <p className="text-gray-500 text-center mb-8 text-sm">{t('Para la cuenta {correo}', { correo: user.email ?? '' })}</p>
        <NuevaContrasenaForm destino="/account" />
      </div>
    </main>
  )
}
