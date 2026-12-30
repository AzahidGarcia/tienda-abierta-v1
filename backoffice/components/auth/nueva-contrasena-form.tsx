'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { LARGO_MINIMO_CONTRASENA } from '@tienda/shared/rutas'
import { useIdioma } from '@tienda/shared/idiomas-react'

export function NuevaContrasenaForm() {
  const { t } = useIdioma()
  const [password, setPassword] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (password.length < LARGO_MINIMO_CONTRASENA) {
      setError(t('La contraseña debe tener al menos {n} caracteres.', { n: LARGO_MINIMO_CONTRASENA }))
      return
    }
    if (password !== confirmacion) {
      setError(t('Las contraseñas no coinciden.'))
      return
    }
    setLoading(true)
    const { error } = await createClient().auth.updateUser({ password })
    setLoading(false)
    if (error) {
      setError(t('No se pudo guardar la contraseña. Pide un enlace nuevo e intenta otra vez.'))
      return
    }
    // El proxy revisa que la cuenta sea staff activo antes de mostrar el panel.
    window.location.href = '/'
  }

  const inputClass = 'w-full px-3 py-2 bg-white border border-brand-muted rounded-md text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="password" className="block text-sm text-brand-ink mb-1">{t('Contraseña nueva')}</label>
        <input id="password" type="password" required autoComplete="new-password" minLength={LARGO_MINIMO_CONTRASENA}
          value={password} onChange={e => setPassword(e.target.value)} className={inputClass} />
      </div>
      <div>
        <label htmlFor="confirmacion" className="block text-sm text-brand-ink mb-1">{t('Repite la contraseña')}</label>
        <input id="confirmacion" type="password" required autoComplete="new-password" minLength={LARGO_MINIMO_CONTRASENA}
          value={confirmacion} onChange={e => setConfirmacion(e.target.value)} className={inputClass} />
      </div>
      {error && <p role="alert" className="text-red-700 text-sm text-center">{error}</p>}
      <button type="submit" disabled={loading}
        className="w-full py-2.5 bg-brand-accent hover:bg-brand-accent/90 disabled:opacity-50 text-white font-semibold rounded-md transition-colors">
        {loading ? t('Guardando...') : t('Guardar contraseña')}
      </button>
    </form>
  )
}
