'use client'

import { useState, useTransition } from 'react'
import { updateOrderStatus } from '@/app/actions/orders'
import { useIdioma } from '@tienda/shared/idiomas-react'

interface Props {
  orderId: string
  currentStatus: string
  options: { value: string; label: string }[]
}

export function OrderStatusUpdater({ orderId, currentStatus, options }: Props) {
  const { t } = useIdioma()
  const [status, setStatus] = useState(currentStatus)
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const STATUS_COLOR: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-purple-100 text-purple-800', ready: 'bg-green-100 text-green-800',
    delivered: 'bg-gray-100 text-gray-600', cancelled: 'bg-red-100 text-red-800',
  }

  function handleChange(newStatus: string) {
    if (newStatus === status) return
    if (newStatus === 'cancelled' && !confirm(t('¿Confirmas cancelar este pedido? Esta acción no se puede deshacer.'))) return

    const previous = status
    setStatus(newStatus)
    setSaved(false)
    setError(null)
    startTransition(async () => {
      const result = await updateOrderStatus(orderId, newStatus)
      if (result?.error) {
        // El servidor rechazó el cambio: regresamos al estado anterior
        setStatus(previous)
        setError(result.error)
        return
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  return (
    <div className="flex items-center gap-3">
      {saved && <span className="text-sm text-green-600 font-medium">{t('✓ Guardado')}</span>}
      {error && <span className="text-sm text-red-600 font-medium max-w-xs">{error}</span>}
      <select
        aria-label={t('Estado del pedido')}
        value={status}
        onChange={e => handleChange(e.target.value)}
        disabled={isPending || options.length <= 1}
        className={`px-3 py-1.5 rounded-full text-sm font-medium border-0 focus:outline-none focus:ring-2 focus:ring-brand-accent cursor-pointer ${STATUS_COLOR[status] ?? 'bg-gray-100 text-gray-600'}`}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  )
}
