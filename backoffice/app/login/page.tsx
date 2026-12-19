import { LoginForm } from '@/components/auth/login-form'
import { siteConfig } from '@tienda/shared/site-config'
import { Marca } from '@/components/marca/marca'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  // En Next 15+ `searchParams` llega como Promise: hay que esperarlo.
  const { error } = await searchParams
  return (
    <main className="min-h-screen bg-brand-fondo flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-brand-muted rounded-tema shadow-sm p-6 sm:p-8">
        {/* Logo area */}
        <div className="text-center mb-8">
          <Marca tamano="lg" />
          <p className="text-brand-subtle text-sm mt-1">Panel de gestión</p>
        </div>

        {error === 'unauthorized' && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-800 text-sm text-center">
            Tu cuenta no tiene acceso al panel. Contacta al administrador.
          </div>
        )}

        {error === 'enlace' && (
          <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-800 text-sm text-center">
            El enlace del correo no es válido o ya expiró. Pide uno nuevo.
          </div>
        )}

        <LoginForm />
        <p className="text-center mt-4">
          <a href="/login/recuperar" className="text-xs text-brand-subtle hover:text-brand-accent underline">¿Olvidaste tu contraseña?</a>
        </p>
        <p className="text-center mt-2">
          {/* Primera vez: /instalar revisa la configuración y crea la primera cuenta */}
          <a href="/instalar" className="text-xs text-brand-subtle hover:text-brand-accent underline">¿Primera vez? Revisar la instalación</a>
        </p>
      </div>
    </main>
  )
}
