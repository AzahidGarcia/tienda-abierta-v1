'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { storagePublicUrl } from '@/lib/utils'
import { formatCurrency } from '@tienda/shared/dinero'
import type { Database } from '@tienda/shared/database.types'
import { siteConfig } from '@tienda/shared/site-config'
import { etiquetaCategoria, type ColumnaSello } from '@tienda/shared/nichos'
import { useIdioma } from '@tienda/shared/idiomas-react'

// Qué muestra la tarjeta depende del nicho (packages/shared/nichos.ts)
const { secciones, sellos } = siteConfig.nicho
const COLUMNAS_SELLO = Object.keys(sellos) as ColumnaSello[]

type Tables = Database['public']['Tables']
type InventoryInfo = Pick<Tables['inventory']['Row'], 'quantity' | 'low_stock_threshold' | 'auto_hide_when_empty'>

// Forma mínima que necesita la cuadrícula (coincide con el select de las páginas)
export type GridProduct = Pick<Tables['products']['Row'],
  'id' | 'name' | 'slug' | 'objective' | 'accent_hex' | 'functional_dose_label'
  | 'badge_cold_pressed' | 'badge_no_sugar' | 'badge_no_preservatives'> & {
  product_variants: (Pick<Tables['product_variants']['Row'], 'id' | 'price_cents' | 'name' | 'is_active'> & {
    inventory: InventoryInfo[] | InventoryInfo | null
  })[]
  product_images: Pick<Tables['product_images']['Row'], 'storage_path' | 'alt_text' | 'is_primary'>[]
}

// Productos por fila en computadora: se elige en Panel → Apariencia.
// (Clases escritas completas para que Tailwind las incluya al compilar.)
const COLUMNAS = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' } as const

export function ProductGrid({ products, columnas = 4 }: { products: GridProduct[]; columnas?: 2 | 3 | 4 }) {
  const { t, locale } = useIdioma()
  return (
    <div className={`grid grid-cols-2 ${COLUMNAS[columnas]} gap-4 md:gap-6`}>
      {products.map((product, i) => {
        const variants = product.product_variants ?? []
        const baseVariant = variants.find(v => v.is_active) ?? variants[0]
        const inv = baseVariant
          ? (Array.isArray(baseVariant.inventory) ? baseVariant.inventory[0] : baseVariant.inventory)
          : null
        const inStock = !inv || !inv.auto_hide_when_empty || inv.quantity > 0
        const isLowStock = inv && inv.quantity > 0 && inv.quantity <= inv.low_stock_threshold
        const primaryImage = product.product_images?.find(img => img.is_primary) ?? product.product_images?.[0]
        // En la tarjeta solo cabe un sello: el primero que el nicho usa y el producto tiene
        const sello = secciones.sellos ? COLUMNAS_SELLO.find(col => product[col]) : undefined

        if (!inStock) return null

        return (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: i * 0.06 }}
          >
            <Link href={`/products/${product.slug}`} className="block group">
              <div className="relative rounded-tema overflow-hidden aspect-[4/5] mb-3 border border-brand-ink/5 transition-shadow duration-300 group-hover:shadow-lg"
                // Sin foto: un fondo suave con el color del producto
                style={{ background: `linear-gradient(160deg, ${product.accent_hex}1F, ${product.accent_hex}40)` }}>
                {primaryImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={storagePublicUrl('products', primaryImage.storage_path)}
                    alt={primaryImage.alt_text ?? product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="w-16 h-16 rounded-full bg-white/70 flex items-center justify-center shadow-sm" style={{ color: product.accent_hex }}>
                      <ShoppingBag size={28} aria-hidden />
                    </span>
                  </div>
                )}

                {/* Sellos y avisos */}
                <div className="absolute top-3 left-3 flex flex-col gap-1">
                  {sello && (
                    <span className="bg-white/90 text-brand-ink text-[10px] font-semibold px-2 py-0.5 rounded-full">
                      {t(sellos[sello]!)}
                    </span>
                  )}
                  {isLowStock && (
                    <span className="bg-amber-100 text-amber-900 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                      {t('Pocas uds.')}
                    </span>
                  )}
                </div>

                {/* Categoría */}
                <div className="absolute bottom-3 left-3">
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/85 text-brand-ink">
                    {etiquetaCategoria(t, product.objective)}
                  </span>
                </div>
              </div>

              {/* Info */}
              <div>
                <h3 className="font-display text-lg leading-snug text-brand-ink group-hover:text-brand-accent transition-colors font-semibold">
                  {product.name}
                </h3>
                {secciones.ingredientes && product.functional_dose_label && (
                  <p className="text-xs text-brand-subtle mt-0.5">{product.functional_dose_label}</p>
                )}
                <p className="text-sm font-semibold text-brand-ink mt-1">
                  {baseVariant ? formatCurrency(baseVariant.price_cents, locale) : '—'}
                </p>
              </div>
            </Link>
          </motion.div>
        )
      })}
    </div>
  )
}
