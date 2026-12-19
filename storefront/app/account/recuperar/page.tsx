import type { Metadata } from 'next'
import { RecuperarForm } from '@/components/account/recuperar-form'

export const metadata: Metadata = { title: 'Recuperar contraseña' }

export default function RecuperarPage() {
  return (
    <main className="pt-24 pb-16 px-4 min-h-screen flex items-center justify-center">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl text-brand-ink mb-2 text-center font-semibold">¿Olvidaste tu contraseña?</h1>
        <p className="text-gray-500 text-center mb-8 text-sm">
          Escribe el correo de tu cuenta y te enviamos un enlace para crear una nueva.
        </p>
        <RecuperarForm siguiente="/account/nueva-contrasena" />
        <p className="text-center mt-6">
          <a href="/account/login" className="text-xs text-gray-500 hover:text-brand-ink underline">Volver a iniciar sesión</a>
        </p>
      </div>
    </main>
  )
}
