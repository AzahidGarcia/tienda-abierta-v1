'use client'

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { siteConfig } from '@tienda/shared/site-config'
import { precioConSuscripcion } from '@tienda/shared/dinero'

export interface CartItem {
  variantId:   string
  productId:   string
  productName: string
  variantName: string
  accentHex:   string
  priceCents:  number
  quantity:    number
  isSubscription: boolean
  subscriptionDiscount: number // e.g. 15 for 15%
}

// Una "línea" del carrito se identifica por variante + tipo de compra
// (la misma variante puede estar una vez como compra única y otra como suscripción).
function lineKey(variantId: string, isSubscription: boolean) {
  return `${variantId}-${isSubscription}`
}

// Precio unitario que se MUESTRA en el carrito. Es solo informativo:
// el servidor recalcula todo en el checkout.
export function displayUnitPrice(item: CartItem): number {
  if (item.isSubscription && siteConfig.features.subscriptions) {
    return precioConSuscripcion(item.priceCents, item.subscriptionDiscount)
  }
  return item.priceCents
}

interface CartContextValue {
  items:          CartItem[]
  addItem:        (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void
  removeItem:     (variantId: string, isSubscription: boolean) => void
  updateQuantity: (variantId: string, isSubscription: boolean, qty: number) => void
  clearCart:      () => void
  total:          number
  subtotal:       number
  itemCount:      number
  isOpen:         boolean
  setIsOpen:      (open: boolean) => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)

  // Persist cart in localStorage
  //
  // El carrito guardado se lee DESPUÉS de montar: en el servidor no existe
  // localStorage, y leerlo en el useState inicial haría que el HTML del
  // servidor (carrito vacío) no coincida con el del navegador (hydration
  // mismatch). Como este provider envuelve toda la tienda, tampoco conviene
  // renderizarlo solo en el navegador. Por eso se desactiva la regla aquí.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(siteConfig.cartStorageKey)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- ver comentario de arriba
      if (saved) setItems(JSON.parse(saved))
    } catch {}
  }, [])

  useEffect(() => {
    try { localStorage.setItem(siteConfig.cartStorageKey, JSON.stringify(items)) } catch {}
  }, [items])

  const addItem = useCallback((incoming: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    setItems(prev => {
      const key = lineKey(incoming.variantId, incoming.isSubscription)
      const existing = prev.find(i => lineKey(i.variantId, i.isSubscription) === key)
      if (existing) {
        return prev.map(i =>
          lineKey(i.variantId, i.isSubscription) === key
            ? { ...i, quantity: i.quantity + (incoming.quantity ?? 1) }
            : i
        )
      }
      return [...prev, { ...incoming, quantity: incoming.quantity ?? 1 }]
    })
    setIsOpen(true)
  }, [])

  // Quita SOLO la línea indicada (antes borraba todas las líneas de la variante)
  const removeItem = useCallback((variantId: string, isSubscription: boolean) => {
    const key = lineKey(variantId, isSubscription)
    setItems(prev => prev.filter(i => lineKey(i.variantId, i.isSubscription) !== key))
  }, [])

  const updateQuantity = useCallback((variantId: string, isSubscription: boolean, qty: number) => {
    if (qty <= 0) { removeItem(variantId, isSubscription); return }
    const key = lineKey(variantId, isSubscription)
    setItems(prev => prev.map(i => lineKey(i.variantId, i.isSubscription) === key ? { ...i, quantity: qty } : i))
  }, [removeItem])

  const clearCart = useCallback(() => setItems([]), [])

  const subtotal = items.reduce((sum, i) => sum + displayUnitPrice(i) * i.quantity, 0)

  const total = subtotal // coupons applied at checkout
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, total, subtotal, itemCount, isOpen, setIsOpen }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
