'use client'

import { useState } from 'react'
import { updateProfile } from '@/app/actions/account'
import { useIdioma } from '@tienda/shared/idiomas-react'

interface Props {
  customerId: string
  email: string
  initialName: string
  initialPhone: string
}

export function ProfileForm({ email, initialName, initialPhone }: Props) {
  const { t } = useIdioma()
  const [name, setName]   = useState(initialName)
  const [phone, setPhone] = useState(initialPhone)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSuccess(false)
    setError(null)

    const fd = new FormData()
    fd.set('full_name', name)
    fd.set('phone', phone)

    const result = await updateProfile(fd)
    if (result?.error) {
      setError(result.error)
    } else {
      setSuccess(true)
    }
    setSaving(false)
  }

  const inputClass = 'w-full border-2 border-brand-muted rounded-tema px-3 py-2.5 text-sm focus:outline-none focus:border-brand-ink transition-colors'

  return (
    <form onSubmit={handleSubmit} className="bg-white border-2 border-brand-muted rounded-tema p-6 space-y-5">
      <div>
        <label className="block text-xs font-bold text-gray-500 mb-1">{t('Correo electrónico')}</label>
        <input type="email" value={email} disabled className={`${inputClass} bg-gray-50 text-gray-400 cursor-not-allowed`} />
        <p className="text-xs text-gray-400 mt-1">{t('El correo no se puede cambiar.')}</p>
      </div>

      <div>
        <label className="block text-xs font-bold text-gray-500 mb-1">{t('Nombre completo')}</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          minLength={2}
          maxLength={120}
          className={inputClass}
          placeholder={t('Tu nombre completo')}
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-gray-500 mb-1">{t('Teléfono')}</label>
        <input
          type="tel"
          value={phone}
          onChange={e => setPhone(e.target.value)}
          maxLength={20}
          className={inputClass}
          placeholder="55 1234 5678"
        />
      </div>

      {error   && <p className="text-red-500 text-sm">{error}</p>}
      {success && <p className="text-green-600 text-sm font-bold">{t('✓ Perfil actualizado correctamente.')}</p>}

      <button
        type="submit"
        disabled={saving}
        className="w-full bg-brand-accent text-white py-3 rounded-full font-bold hover:bg-brand-accent/90 disabled:opacity-50 transition-colors"
      >
        {saving ? t('Guardando...') : t('Guardar cambios')}
      </button>
    </form>
  )
}
