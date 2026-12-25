'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useIdioma } from '@tienda/shared/idiomas-react'

export function LoginForm() {
  const { t } = useIdioma()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(
        error.message.includes('Invalid login')
          ? t('Correo o contraseña incorrectos.')
          : error.message
      )
      setLoading(false)
      return
    }

    // Full reload so proxy.ts reads the new session cookie correctly
    window.location.href = '/'
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm text-brand-ink mb-1">
          {t('Correo electrónico')}
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="w-full px-3 py-2 bg-white border border-brand-muted rounded-md text-brand-ink placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent"
          placeholder="tu@email.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm text-brand-ink mb-1">
          {t('Contraseña')}
        </label>
        <input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="w-full px-3 py-2 bg-white border border-brand-muted rounded-md text-brand-ink placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent"
          placeholder="••••••••"
        />
      </div>

      {error && (
        <p className="text-red-700 text-sm text-center">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 bg-brand-accent hover:bg-brand-accent/90 disabled:opacity-50 text-white font-semibold rounded-md transition-colors"
      >
        {loading ? t('Entrando...') : t('Entrar al panel')}
      </button>
    </form>
  )
}
