'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useIdioma } from '@tienda/shared/idiomas-react'

// Pide a Supabase el correo de recuperación. Siempre muestra el mismo mensaje,
// exista o no la cuenta, para no revelar qué correos están registrados.
export function RecuperarForm({ siguiente }: { siguiente: string }) {
  const { t } = useIdioma()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      // /auth/confirm acepta el enlace por defecto (mismo navegador) y el de las
      // plantillas de docs/correos/ (cualquier dispositivo).
      redirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(siguiente)}`,
    })
    setLoading(false)
    // 429 = límite de envíos de Supabase. Cualquier otro error se oculta.
    if (error && error.status === 429) {
      setError(t('Se pidieron demasiados correos. Espera unos minutos e intenta de nuevo.'))
      return
    }
    setEnviado(true)
  }

  if (enviado) {
    return (
      <p role="status" className="text-sm text-green-700 text-center">
        {t('Si hay una cuenta con ese correo, te enviamos un enlace para crear una contraseña nueva. Revisa también la carpeta de spam.')}
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-xs font-bold text-gray-600 mb-1">{t('Correo electrónico')}</label>
        <input id="email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required
          className="w-full border-2 border-brand-muted rounded-tema px-3 py-2.5 text-sm focus:outline-none focus:border-brand-ink transition-colors" />
      </div>
      {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}
      <button type="submit" disabled={loading}
        className="w-full bg-brand-accent text-white py-3 rounded-tema font-semibold hover:bg-brand-accent/90 disabled:opacity-50 transition-colors">
        {loading ? t('Enviando...') : t('Enviar enlace')}
      </button>
    </form>
  )
}
