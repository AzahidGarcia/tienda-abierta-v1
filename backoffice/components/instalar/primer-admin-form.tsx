'use client'

import { useState, useTransition } from 'react'
import { crearPrimerAdmin } from '@/app/actions/instalacion'
import { useIdioma } from '@tienda/shared/idiomas-react'

// Formulario de la primera cuenta de administración (solo aparece si no hay ninguna)
export function PrimerAdminForm() {
  const { t } = useIdioma()
  const [clave, setClave] = useState('')
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [listo, setListo] = useState(false)
  const [isPending, startTransition] = useTransition()

  function enviar(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const resultado = await crearPrimerAdmin({ clave, nombre, correo, contrasena })
      if (!resultado.ok) { setError(resultado.error); return }
      setListo(true)
    })
  }

  if (listo) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-green-800">
        <p className="font-semibold">{t('Cuenta de administración creada.')}</p>
        <p className="text-sm mt-1">{t('Ya puedes entrar al panel y cargar tus productos. Por seguridad, borra la variable CLAVE_INSTALACION del hosting del panel.')}</p>
        <a href="/login" className="inline-block mt-3 bg-brand-accent text-white px-4 py-2 rounded-lg text-sm font-semibold">{t('Entrar al panel')}</a>
      </div>
    )
  }

  const inputClass = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent'
  return (
    <form onSubmit={enviar} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
      <div>
        <h2 className="font-semibold text-gray-900">{t('Crear la primera cuenta de administración')}</h2>
        <p className="text-sm text-gray-500 mt-1">{t('Necesitas la clave que pusiste en la variable CLAVE_INSTALACION del panel.')}</p>
      </div>
      <label className="block">
        <span className="block text-sm font-medium text-gray-700 mb-1">{t('Clave de instalación')}</span>
        <input type="password" required autoComplete="off" value={clave} onChange={e => setClave(e.target.value)} className={inputClass} />
      </label>
      <label className="block">
        <span className="block text-sm font-medium text-gray-700 mb-1">{t('Tu nombre')}</span>
        <input required autoComplete="name" value={nombre} onChange={e => setNombre(e.target.value)} className={inputClass} />
      </label>
      <label className="block">
        <span className="block text-sm font-medium text-gray-700 mb-1">{t('Correo (con este entras al panel)')}</span>
        <input type="email" required autoComplete="email" value={correo} onChange={e => setCorreo(e.target.value)} className={inputClass} />
      </label>
      <label className="block">
        <span className="block text-sm font-medium text-gray-700 mb-1">{t('Contraseña (12 caracteres o más)')}</span>
        <input type="password" required minLength={12} autoComplete="new-password" value={contrasena} onChange={e => setContrasena(e.target.value)} className={inputClass} />
      </label>
      {error && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
      <button type="submit" disabled={isPending} className="w-full bg-brand-accent text-white py-2.5 rounded-lg font-bold text-sm hover:bg-brand-accent/90 disabled:opacity-50">
        {isPending ? t('Creando...') : t('Crear cuenta de administración')}
      </button>
    </form>
  )
}
