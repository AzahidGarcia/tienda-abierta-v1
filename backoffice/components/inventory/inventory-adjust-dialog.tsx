'use client'

import { useState, useTransition } from 'react'
import { adjustInventory } from '@/app/actions/inventory'
import { useIdioma } from '@tienda/shared/idiomas-react'

interface Props {
  inventoryId: string
  variantId: string
  productName: string
  currentQuantity: number
  currentThreshold: number
  currentAutoHide: boolean
}

export function InventoryAdjustDialog({
  inventoryId, variantId, productName, currentQuantity, currentThreshold, currentAutoHide
}: Props) {
  const { t } = useIdioma()
  const [open, setOpen] = useState(false)
  const [adjustment, setAdjustment] = useState(0)
  const [threshold, setThreshold] = useState(currentThreshold)
  const [autoHide, setAutoHide] = useState(currentAutoHide)
  const [notes, setNotes] = useState('')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const result = await adjustInventory({ inventoryId, variantId, adjustment, threshold, autoHide, notes })
      if (result?.error) {
        setError(result.error)
      } else {
        setOpen(false)
        setAdjustment(0)
        setNotes('')
      }
    })
  }

  const newQuantity = Math.max(0, currentQuantity + adjustment)

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="text-sm text-brand-accent hover:underline font-medium"
      >
        {t('Ajustar')}
      </button>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">{t('Ajustar inventario')}</h2>
          <p className="text-sm text-gray-500 mt-0.5">{productName}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Current + adjustment */}
          <div className="flex items-center gap-4 bg-gray-50 rounded-lg p-4">
            <div className="text-center flex-1">
              <p className="text-xs text-gray-400 mb-1">{t('Existencias actuales')}</p>
              <p className="text-3xl font-bold text-gray-900">{currentQuantity}</p>
            </div>
            <div className="text-gray-300 text-2xl">→</div>
            <div className="text-center flex-1">
              <p className="text-xs text-gray-400 mb-1">{t('Nuevas existencias')}</p>
              <p className={`text-3xl font-bold ${newQuantity === 0 ? 'text-red-600' : 'text-green-600'}`}>{newQuantity}</p>
            </div>
          </div>

          {/* Adjustment */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t('Cantidad a sumar o restar')}
            </label>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setAdjustment(a => a - 1)} className="w-10 h-10 rounded-lg border border-gray-300 text-xl font-bold hover:bg-gray-50">−</button>
              <input
                type="number"
                value={adjustment}
                onChange={e => setAdjustment(parseInt(e.target.value) || 0)}
                className="flex-1 text-center border border-gray-300 rounded-lg px-3 py-2 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
              <button type="button" onClick={() => setAdjustment(a => a + 1)} className="w-10 h-10 rounded-lg border border-gray-300 text-xl font-bold hover:bg-gray-50">+</button>
            </div>
            <p className="text-xs text-gray-400 mt-1">{t('Usa número positivo para agregar, negativo para quitar')}</p>
          </div>

          {/* Threshold */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t('Avisar cuando queden menos de (unidades)')}
            </label>
            <input
              type="number"
              min={0}
              value={threshold}
              onChange={e => setThreshold(parseInt(e.target.value) || 0)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-accent"
            />
          </div>

          {/* Auto-hide */}
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="auto-hide"
              checked={autoHide}
              onChange={e => setAutoHide(e.target.checked)}
              className="mt-0.5 w-4 h-4 text-brand-accent border-gray-300 rounded focus:ring-brand-accent"
            />
            <label htmlFor="auto-hide" className="text-sm text-gray-700">
              {t('Ocultar automáticamente cuando se agote')}
              <span className="block text-xs text-gray-400">{t('(Apagado por defecto — puedes decidir manualmente)')}</span>
            </label>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t('Nota interna (opcional)')}
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder={t('Ej: Llegó nuevo pedido del proveedor')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium text-sm transition-colors"
            >
              {t('Cancelar')}
            </button>
            <button
              type="submit"
              disabled={isPending || adjustment === 0}
              className="flex-1 px-4 py-2.5 bg-brand-accent text-white rounded-lg hover:bg-brand-accent/90 disabled:opacity-50 font-medium text-sm transition-colors"
            >
              {isPending ? t('Guardando...') : t('Guardar cambios')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
