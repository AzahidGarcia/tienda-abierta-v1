'use client'

import { useState } from 'react'
import { useCart } from '@/components/providers/cart-provider'
import { formatCurrency, precioConSuscripcion } from '@tienda/shared/dinero'
import { ShoppingCart } from 'lucide-react'
import { siteConfig } from '@tienda/shared/site-config'
import type { Database } from '@tienda/shared/database.types'
import { useIdioma } from '@tienda/shared/idiomas-react'

type Tables = Database['public']['Tables']
type Product = Tables['products']['Row'] & {
  product_variants: (Tables['product_variants']['Row'] & {
    inventory: Tables['inventory']['Row'][] | Tables['inventory']['Row'] | null
  })[]
}

interface Props {
  product: Product
  subscriptionDiscount: number
}

export function AddToCartSection({ product, subscriptionDiscount }: Props) {
  const { t, locale } = useIdioma()
  const activeVariants = product.product_variants.filter(v => v.is_active)
  const [selectedVariantId, setSelectedVariantId] = useState(activeVariants[0]?.id ?? '')
  const [purchaseType, setPurchaseType] = useState<'once' | 'subscription'>('once')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const { addItem } = useCart()

  const variant = activeVariants.find(v => v.id === selectedVariantId) ?? activeVariants[0]
  const inv = variant ? (Array.isArray(variant.inventory) ? variant.inventory[0] : variant.inventory) : null
  const inStock = !inv || inv.quantity > 0
  const isLow = inv && inv.quantity > 0 && inv.quantity <= inv.low_stock_threshold

  const basePrice = variant?.price_cents ?? 0
  const showSubscription = siteConfig.features.subscriptions && subscriptionDiscount > 0
  const effectivePrice = purchaseType === 'subscription'
    ? precioConSuscripcion(basePrice, subscriptionDiscount)
    : basePrice

  function handleAdd() {
    if (!variant || !inStock) return
    addItem({
      variantId:   variant.id,
      productId:   product.id,
      productName: product.name,
      variantName: variant.name,
      accentHex:   product.accent_hex,
      priceCents:  basePrice,
      isSubscription:       purchaseType === 'subscription',
      subscriptionDiscount: subscriptionDiscount,
      quantity: qty,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="flex flex-col gap-6 items-start">
      {/* Variant selector */}
      {activeVariants.length > 1 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-subtle mb-2">{t('Presentación')}</p>
          <div className="flex gap-2 flex-wrap">
            {activeVariants.map(v => (
              <button
                key={v.id}
                onClick={() => setSelectedVariantId(v.id)}
                className={`px-4 py-2 rounded-full border-2 text-sm font-bold transition-all ${
                  selectedVariantId === v.id
                    ? 'border-brand-accent bg-brand-accent text-white'
                    : 'border-brand-muted text-brand-ink hover:border-brand-ink'
                }`}
              >
                {v.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Purchase type toggle (solo si las suscripciones están activadas en site-config) */}
      {showSubscription && <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-subtle mb-2">{t('Tipo de compra')}</p>
        <div className="flex rounded-tema overflow-hidden border-2 border-brand-muted">
          <button
            onClick={() => setPurchaseType('once')}
            className={`px-4 py-2.5 text-sm font-bold transition-colors ${purchaseType === 'once' ? 'bg-brand-accent text-white' : 'text-gray-500 hover:bg-brand-muted'}`}
          >
            {t('Compra única')}
          </button>
          <button
            onClick={() => setPurchaseType('subscription')}
            className={`px-4 py-2.5 text-sm font-bold transition-colors relative ${purchaseType === 'subscription' ? 'bg-brand-accent text-white' : 'text-gray-500 hover:bg-brand-muted'}`}
          >
            {t('Suscripción')}
            <span className="absolute -top-2 -right-2 bg-green-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
              −{subscriptionDiscount}%
            </span>
          </button>
        </div>
        {purchaseType === 'subscription' && (
          <p className="text-xs text-green-600 font-medium mt-1.5">
            {t('Ahorra {monto} por pedido. Cancela cuando quieras.', { monto: formatCurrency(basePrice - effectivePrice, locale) })}
          </p>
        )}
      </div>}

      {/* Qty + price + add */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Qty */}
        <div className="flex items-center gap-3 bg-white border border-brand-muted rounded-tema px-2">
          <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-9 h-9 flex items-center justify-center text-xl font-bold hover:text-brand-accent transition-colors">−</button>
          <span className="w-6 text-center font-bold">{qty}</span>
          <button onClick={() => setQty(q => Math.min(99, q + 1))} className="w-9 h-9 flex items-center justify-center text-xl font-bold hover:text-brand-accent transition-colors">+</button>
        </div>

        {/* Price */}
        <div>
          <p className="font-display text-3xl font-semibold text-brand-ink">{formatCurrency(effectivePrice * qty, locale)}</p>
          {purchaseType === 'subscription' && (
            <p className="text-sm text-gray-400 line-through">{formatCurrency(basePrice * qty, locale)}</p>
          )}
        </div>

        {/* Add to cart */}
        <button
          onClick={handleAdd}
          disabled={!inStock}
          className="flex items-center gap-2 bg-brand-accent text-white px-6 py-3.5 rounded-tema font-semibold text-sm hover:bg-brand-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-w-[180px] justify-center"
          style={added ? { backgroundColor: '#16A34A' } : undefined}
        >
          <ShoppingCart size={18} />
          {!inStock ? t('Sin existencias') : added ? t('¡Agregado! ✓') : t('Agregar al carrito')}
        </button>
      </div>

      {isLow && inStock && (
        <p className="text-xs text-amber-700 font-semibold">{t('Pocas existencias disponibles')}</p>
      )}
    </div>
  )
}
