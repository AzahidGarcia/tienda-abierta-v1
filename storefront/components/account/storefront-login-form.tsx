'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { LARGO_MINIMO_CONTRASENA } from '@tienda/shared/rutas'
import { useIdioma } from '@tienda/shared/idiomas-react'

export function StorefrontLoginForm() {
  const { t } = useIdioma()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setError(
          error.message.includes('Invalid login')
            ? t('Correo o contraseña incorrectos')
            : error.message
        )
        setLoading(false)
        return
      }
      // Full reload so proxy.ts reads the new session cookie correctly
      window.location.href = '/account'
    } else {
      // El nombre viaja en los metadatos: la fila de customers se crea cuando
      // la persona confirma su correo (/auth/confirm), porque
      // antes de confirmar no hay sesión y RLS no deja crearla.
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=/account`,
          data: { full_name: name.trim().slice(0, 120) },
        },
      })
      if (error) { setError(error.message); setLoading(false); return }

      // Si el proyecto no pide confirmar el correo, ya hay sesión: entra directo.
      if (data.session && data.user) {
        await supabase.from('customers').upsert(
          { id: data.user.id, email, full_name: name },
          { onConflict: 'id', ignoreDuplicates: true },
        )
        window.location.href = '/account'
        return
      }
      setMessage(t('Revisa tu correo para confirmar tu cuenta.'))
      setLoading(false)
    }
  }

  const inputClass = 'w-full border-2 border-brand-muted rounded-tema px-3 py-2.5 text-sm focus:outline-none focus:border-brand-ink transition-colors'

  return (
    <div>
      {/* Mode toggle */}
      <div className="flex rounded-tema overflow-hidden border-2 border-brand-muted mb-6">
        {(['login', 'signup'] as const).map(m => (
          <button key={m} type="button" onClick={() => setMode(m)}
            className={`flex-1 py-2.5 text-sm font-bold transition-colors ${mode === m ? 'bg-brand-accent text-white' : 'text-gray-500 hover:bg-brand-muted'}`}>
            {m === 'login' ? t('Iniciar sesión') : t('Crear cuenta')}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' && (
          <div>
            <label htmlFor="login-nombre" className="block text-xs font-bold text-gray-600 mb-1">{t('Nombre completo')}</label>
            <input id="login-nombre" value={name} onChange={e => setName(e.target.value)} required className={inputClass} placeholder={t('Tu nombre')} />
          </div>
        )}
        <div>
          <label htmlFor="login-correo" className="block text-xs font-bold text-gray-600 mb-1">{t('Correo electrónico')}</label>
          <input id="login-correo" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required className={inputClass} placeholder="tu@email.com" />
        </div>
        <div>
          <label htmlFor="login-contrasena" className="block text-xs font-bold text-gray-600 mb-1">{t('Contraseña')}</label>
          <input id="login-contrasena" type="password" value={password} onChange={e => setPassword(e.target.value)} required className={inputClass} placeholder="••••••••" minLength={LARGO_MINIMO_CONTRASENA}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          {mode === 'login' && (
            <a href="/account/recuperar" className="inline-block mt-2 text-xs text-gray-500 hover:text-brand-ink underline">
              {t('¿Olvidaste tu contraseña?')}
            </a>
          )}
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        {message && <p className="text-green-600 text-sm">{message}</p>}
        <button type="submit" disabled={loading}
          className="w-full bg-brand-accent text-white py-3 rounded-tema font-semibold hover:bg-brand-accent/90 disabled:opacity-50 transition-colors">
          {loading ? t('Cargando...') : mode === 'login' ? t('Entrar') : t('Crear cuenta')}
        </button>
      </form>
    </div>
  )
}
