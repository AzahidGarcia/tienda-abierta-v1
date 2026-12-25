'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useIdioma } from '@tienda/shared/idiomas-react'

// Pide el correo de recuperación del staff. El mensaje es el mismo exista o
// no la cuenta, para no revelar qué correos tienen acceso al panel.
export function RecuperarForm() {
  const { t } = useIdioma()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/confirm?next=/login/nueva-contrasena`,
    })
    setLoading(false)
    if (error && error.status === 429) {
      setError(t('Se pidieron demasiados correos. Espera unos minutos e intenta de nuevo.'))
      return
    }
    setEnviado(true)
  }

  if (enviado) {
    return (
      <p role="status" className="text-sm text-brand-ink text-center">
        {t('Si ese correo tiene acceso al panel, te enviamos un enlace para crear una contraseña nueva.')}
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm text-brand-ink mb-1">{t('Correo electrónico')}</label>
        <input id="email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)}
          className="w-full px-3 py-2 bg-white border border-brand-muted rounded-md text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent" />
      </div>
      {error && <p role="alert" className="text-red-700 text-sm text-center">{error}</p>}
      <button type="submit" disabled={loading}
        className="w-full py-2.5 bg-brand-accent hover:bg-brand-accent/90 disabled:opacity-50 text-white font-semibold rounded-md transition-colors">
        {loading ? t('Enviando...') : t('Enviar enlace')}
      </button>
    </form>
  )
}
