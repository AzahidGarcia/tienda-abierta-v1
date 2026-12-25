'use client'

import { useState, useTransition } from 'react'
import { cancelMyOrder } from '@/app/actions/account'
import { useIdioma } from '@tienda/shared/idiomas-react'

// Botón para que el cliente cancele un pedido pendiente.
export function CancelOrderButton({ orderId }: { orderId: string }) {
  const { t } = useIdioma()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleClick() {
    if (!confirm(t('¿Seguro que quieres cancelar este pedido?'))) return
    setError(null)
    startTransition(async () => {
      const result = await cancelMyOrder(orderId)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="text-sm font-bold text-red-600 hover:underline disabled:opacity-50"
      >
        {isPending ? t('Cancelando...') : t('Cancelar pedido')}
      </button>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}
