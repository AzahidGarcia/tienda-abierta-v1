'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { LARGO_MINIMO_CONTRASENA } from '@tienda/shared/rutas'
import { useIdioma } from '@tienda/shared/idiomas-react'

// Define la contraseña nueva. Se llega aquí con la sesión que abrió el enlace
// de recuperación (o con la sesión normal, para cambiarla).
export function NuevaContrasenaForm({ destino }: { destino: string }) {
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
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) {
      setError(t('No se pudo guardar la contraseña. Pide un enlace nuevo e intenta otra vez.'))
      return
    }
    window.location.href = destino
  }

  const inputClass = 'w-full border-2 border-brand-muted rounded-tema px-3 py-2.5 text-sm focus:outline-none focus:border-brand-ink transition-colors'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="password" className="block text-xs font-bold text-gray-600 mb-1">{t('Contraseña nueva')}</label>
        <input id="password" type="password" autoComplete="new-password" minLength={LARGO_MINIMO_CONTRASENA} required
          value={password} onChange={e => setPassword(e.target.value)} className={inputClass} />
      </div>
      <div>
        <label htmlFor="confirmacion" className="block text-xs font-bold text-gray-600 mb-1">{t('Repite la contraseña')}</label>
        <input id="confirmacion" type="password" autoComplete="new-password" minLength={LARGO_MINIMO_CONTRASENA} required
          value={confirmacion} onChange={e => setConfirmacion(e.target.value)} className={inputClass} />
      </div>
      {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}
      <button type="submit" disabled={loading}
        className="w-full bg-brand-accent text-white py-3 rounded-tema font-semibold hover:bg-brand-accent/90 disabled:opacity-50 transition-colors">
        {loading ? t('Guardando...') : t('Guardar contraseña')}
      </button>
    </form>
  )
}
