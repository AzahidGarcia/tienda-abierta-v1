'use client'

import Link from 'next/link'
import { ShoppingCart, Menu, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useCart } from '@/components/providers/cart-provider'
import { CartDrawer } from '@/components/cart/cart-drawer'
import { cn } from '@/lib/utils'
import { siteConfig } from '@tienda/shared/site-config'
import { Marca } from '@/components/marca/marca'
import { useIdioma } from '@tienda/shared/idiomas-react'
import { marca } from '@tienda/shared/idiomas'

// Enlace a los paquetes solo si el nicho los ofrece (packages/shared/nichos.ts)
const paquetes = siteConfig.nicho.tiposProducto.find(t => t.tipo === 'bundle')
const ENLACES = [
  { href: '/products', label: marca('Productos') },
  ...(paquetes ? [{ href: '/products?type=bundle', label: paquetes.plural }] : []),
  { href: '/#categorias', label: marca('Categorías') },
]

export function Header() {
  const { t, tn } = useIdioma()
  const { itemCount, isOpen, setIsOpen } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <>
      <header className={cn(
        'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
        scrolled ? 'bg-brand-fondo/95 backdrop-blur-sm border-b border-brand-muted' : 'bg-brand-fondo'
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" aria-label={t('{tienda}, inicio', { tienda: siteConfig.name })}>
            <Marca />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {ENLACES.map(({ href, label }) => (
              <Link key={href} href={href} className="text-sm font-semibold text-brand-ink hover:text-brand-accent transition-colors">
                {t(label)}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsOpen(true)}
              className="relative p-2 text-brand-ink hover:text-brand-accent transition-colors"
              aria-label={tn(itemCount, 'Carrito, {n} producto', 'Carrito, {n} productos')}
            >
              <ShoppingCart size={22} />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-brand-accent text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 text-brand-ink"
              onClick={() => setMenuOpen(m => !m)}
              aria-label={t('Menú')}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {menuOpen && (
          <nav className="md:hidden bg-brand-fondo border-t border-brand-muted px-4 py-4 space-y-3">
            {ENLACES.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="block text-sm font-semibold text-brand-ink hover:text-brand-accent transition-colors py-1"
              >
                {t(label)}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <CartDrawer />
    </>
  )
}
