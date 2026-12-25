import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProfileForm } from '@/components/account/profile-form'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Editar perfil'))

export default async function ProfilePage() {
  const { t } = await leerTraductor()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/account/login')

  const { data: customer } = await supabase
    .from('customers')
    .select('full_name, phone')
    .eq('id', user.id)
    .single()

  return (
    <main className="pt-24 pb-16 px-4 max-w-xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <a href="/account" className="text-gray-400 hover:text-brand-ink transition-colors text-sm">{t('← Mi cuenta')}</a>
        <span className="text-gray-200">/</span>
        <span className="text-sm font-bold text-brand-ink">{t('Editar perfil')}</span>
      </div>
      <h1 className="font-display text-3xl text-brand-ink mb-6 font-semibold">{t('Mi perfil')}</h1>
      <ProfileForm
        customerId={user.id}
        email={user.email ?? ''}
        initialName={customer?.full_name ?? ''}
        initialPhone={customer?.phone ?? ''}
      />
    </main>
  )
}
