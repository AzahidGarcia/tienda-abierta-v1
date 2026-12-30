'use client'

import { useCart, displayUnitPrice } from '@/components/providers/cart-provider'
import { X, Minus, Plus, ShoppingCart } from 'lucide-react'
import { formatCurrency } from '@tienda/shared/dinero'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useIdioma } from '@tienda/shared/idiomas-react'

export function CartDrawer() {
  const { t, locale } = useIdioma()
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, subtotal, itemCount } = useCart()

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setIsOpen(false)}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-brand-muted">
              <div className="flex items-center gap-2">
                <ShoppingCart size={18} className="text-brand-ink" />
                <h2 className="font-bold text-brand-ink">{t('Tu carrito')}</h2>
                {itemCount > 0 && (
                  <span className="bg-brand-accent text-white text-xs font-bold px-1.5 py-0.5 rounded-full">{itemCount}</span>
                )}
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-brand-muted rounded-md transition-colors" aria-label={t('Cerrar')}>
                <X size={18} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto py-4 px-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10">
                  <ShoppingCart size={48} className="text-brand-muted mb-4" />
                  <p className="font-semibold text-gray-500 mb-1">{t('Tu carrito está vacío')}</p>
                  <p className="text-sm text-gray-400 mb-5">{t('Agrega un producto para comenzar.')}</p>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="bg-brand-accent text-white px-5 py-2.5 rounded-tema font-semibold text-sm hover:bg-brand-accent/90 transition-colors"
                  >
                    {t('Ver productos')}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map(item => {
                    const effectivePrice = displayUnitPrice(item)
                    return (
                      <div key={`${item.variantId}-${item.isSubscription}`} className="flex gap-3">
                        {/* Color swatch */}
                        <div className="w-1.5 rounded-full flex-shrink-0 self-stretch" style={{ backgroundColor: item.accentHex }} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-bold text-sm text-brand-ink leading-tight">{item.productName}</p>
                              <p className="text-xs text-gray-500">{item.variantName}</p>
                              {item.isSubscription && (
                                <span className="text-xs bg-green-50 text-green-700 px-1.5 py-0.5 rounded font-medium">
                                  {t('Suscripción −{porcentaje}%', { porcentaje: item.subscriptionDiscount })}
                                </span>
                              )}
                            </div>
                            <button onClick={() => removeItem(item.variantId, item.isSubscription)} aria-label={t('Quitar del carrito')} className="text-gray-300 hover:text-red-500 transition-colors p-0.5 flex-shrink-0">
                              <X size={14} />
                            </button>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            {/* Qty controls */}
                            <div className="flex items-center gap-2 bg-brand-muted rounded-full px-1">
                              <button
                                onClick={() => updateQuantity(item.variantId, item.isSubscription, item.quantity - 1)}
                                className="w-6 h-6 flex items-center justify-center text-brand-ink hover:text-brand-accent transition-colors"
                                aria-label={t('Quitar uno')}
                              >
                                <Minus size={12} />
                              </button>
                              <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.variantId, item.isSubscription, item.quantity + 1)}
                                className="w-6 h-6 flex items-center justify-center text-brand-ink hover:text-brand-accent transition-colors"
                                aria-label={t('Agregar uno')}
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                            <p className="font-bold text-sm">{formatCurrency(effectivePrice * item.quantity, locale)}</p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-brand-muted p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">{t('Subtotal')}</span>
                  <span className="font-bold text-lg">{formatCurrency(subtotal, locale)}</span>
                </div>
                <p className="text-xs text-gray-400 text-center">{t('Código de cupón en el checkout')}</p>
                <Link
                  href="/checkout"
                  onClick={() => setIsOpen(false)}
                  className="block w-full bg-brand-accent text-white text-center py-3 rounded-tema font-semibold text-sm hover:bg-brand-accent/90 transition-colors"
                >
                  {t('Ir al checkout')}
                </Link>
                <button
                  onClick={() => setIsOpen(false)}
                  className="block w-full text-center text-sm text-gray-500 hover:text-brand-ink transition-colors"
                >
                  {t('Seguir comprando')}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
