import { createClient } from '@/lib/supabase/server'
import { ProductGrid, type GridProduct } from '@/components/products/product-grid'
import { leerApariencia } from '@/lib/apariencia'
import { siteConfig } from '@tienda/shared/site-config'
import type { TipoProducto } from '@tienda/shared/nichos'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Productos'))

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; objective?: string }>
}) {
  const { t } = await leerTraductor()
  // En Next 15+ `searchParams` llega como Promise: hay que esperarlo.
  const filters = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('products')
    .select(`
      id, name, slug, product_type, objective, accent_hex, icon_name,
      tagline, functional_dose_label, badge_cold_pressed, badge_no_sugar, badge_no_preservatives,
      product_variants(id, price_cents, name, is_active,
        inventory(quantity, low_stock_threshold, auto_hide_when_empty)
      ),
      product_images(storage_path, alt_text, is_primary)
    `)
    .eq('is_active', true)
    .order('sort_order')

  // Solo filtramos por tipos conocidos (el enum de la BD rechaza otros valores)
  const type = filters.type
  if (type === 'simple' || type === 'shot' || type === 'juice' || type === 'bundle') {
    query = query.eq('product_type', type satisfies TipoProducto)
  }
  if (filters.objective) query = query.eq('objective', filters.objective)

  const { data: products } = await query

  // Filtros por tipo: los que ofrece el nicho (packages/shared/nichos.ts).
  // Con un solo tipo no tiene caso mostrar filtros.
  const tiposNicho = siteConfig.nicho.tiposProducto
  const TYPES: { key: string | undefined; label: string }[] = tiposNicho.length > 1
    ? [{ key: undefined, label: t('Todos', undefined, 'productos') }, ...tiposNicho.map(({ tipo, plural }) => ({ key: tipo, label: t(plural) }))]
    : []

  return (
    <main className="pt-24 pb-16 px-4 max-w-7xl mx-auto min-h-screen">
      <div className="mb-10">
        <h1 className="font-display text-4xl md:text-5xl text-brand-ink mb-2 font-semibold leading-[1.05]">{t('Productos')}</h1>
        <p className="text-gray-500">{t('{n} en catálogo.', { n: products?.length ?? 0 })}</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-1">
        {TYPES.map(({ key, label }) => (
          <a
            key={label}
            href={key ? `/products?type=${key}` : '/products'}
            className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all duration-150 ${
              filters.type === key || (!filters.type && !key)
                ? 'bg-brand-accent text-white'
                : 'bg-brand-muted text-brand-ink hover:bg-gray-200'
            }`}
          >
            {label}
          </a>
        ))}
      </div>

      {products && products.length > 0 ? (
        <ProductGrid products={products as GridProduct[]} columnas={(await leerApariencia()).columnas} />
      ) : (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg font-semibold">{t('No hay productos disponibles en esta categoría.')}</p>
        </div>
      )}
    </main>
  )
}
