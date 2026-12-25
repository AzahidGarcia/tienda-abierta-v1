import { StorefrontLoginForm } from '@/components/account/storefront-login-form'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Iniciar sesión'))

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { t } = await leerTraductor()
  const { error } = await searchParams
  return (
    <main className="pt-24 pb-16 px-4 min-h-screen flex items-center justify-center">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-4xl text-brand-ink mb-2 text-center font-semibold">{t('Bienvenido')}</h1>
        <p className="text-gray-500 text-center mb-8 text-sm">{t('Inicia sesión o crea tu cuenta')}</p>
        {error === 'enlace' && (
          <p role="alert" className="mb-4 p-3 rounded-tema bg-red-50 text-red-700 text-sm text-center">
            {t('El enlace del correo no es válido o ya expiró. Pide uno nuevo.')}
          </p>
        )}
        <StorefrontLoginForm />
        <p className="text-xs text-gray-400 text-center mt-4">
          {t('¿Sin cuenta? Puedes comprar como invitado en el checkout.')}
        </p>
      </div>
    </main>
  )
}
