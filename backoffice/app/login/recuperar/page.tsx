import { RecuperarForm } from '@/components/auth/recuperar-form'
import { siteConfig } from '@tienda/shared/site-config'
import { Marca } from '@/components/marca/marca'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

export default async function RecuperarPage() {
  const { t } = await leerTraductor()
  return (
    <main className="min-h-screen bg-brand-fondo flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-brand-muted rounded-tema shadow-sm p-6 sm:p-8">
        <div className="text-center mb-8">
          <Marca tamano="lg" />
          <p className="text-brand-subtle text-sm mt-1">{t('Recuperar contraseña')}</p>
        </div>
        <RecuperarForm />
        <p className="text-center mt-6">
          <a href="/login" className="text-xs text-brand-subtle hover:text-brand-accent underline">{t('Volver a iniciar sesión')}</a>
        </p>
      </div>
    </main>
  )
}
