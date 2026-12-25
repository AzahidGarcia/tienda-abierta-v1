import { requireStaff } from '@/lib/auth'
import { formatCurrency } from '@tienda/shared/dinero'
import { Plus, Package } from 'lucide-react'
import Link from 'next/link'
import { siteConfig } from '@tienda/shared/site-config'
import { etiquetaCategoria, etiquetaTipoProducto } from '@tienda/shared/nichos'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

export default async function ProductsPage() {
  const { t, tn, locale } = await leerTraductor()
  // Verifica que sea staff ANTES de usar el cliente con service-role
  const { db: supabase } = await requireStaff()

  const { data: products } = await supabase
    .from('products')
    .select(`
      id, name, slug, product_type, objective, accent_hex, is_active, sort_order,
      product_variants(id, name, sku, price_cents, is_active,
        inventory(quantity, low_stock_threshold, auto_hide_when_empty)
      )
    `)
    .order('sort_order')


  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('Productos')}</h1>
          <p className="text-gray-500 text-sm">{tn(products?.length ?? 0, '{n} producto en catálogo', '{n} productos en catálogo')}</p>
        </div>
        <Link
          href="/products/new"
          className="flex items-center gap-2 bg-brand-accent text-white px-4 py-2 rounded-lg hover:bg-brand-accent/90 transition-colors font-medium text-sm"
        >
          <Plus size={16} />
          {t('Agregar producto')}
        </Link>
      </div>

      {(!products || products.length === 0) ? (
        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center">
          <Package size={40} className="mx-auto text-gray-300 mb-3" />
          <h3 className="font-semibold text-gray-600 mb-1">{t('No hay productos todavía')}</h3>
          <p className="text-sm text-gray-400 mb-4">{t('Empieza agregando tu primer producto al catálogo.')}</p>
          <Link href="/products/new" className="bg-brand-accent text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-accent/90 transition-colors">
            {t('Agregar primer producto')}
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('Producto')}</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">{t('Tipo')}</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">{t('Precio base')}</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('Existencias')}</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('Estado')}</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map(product => {
                const variants = (product.product_variants ?? []) as any[]
                const totalStock = variants.reduce((sum: number, v: any) => {
                  const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory
                  return sum + (inv?.quantity ?? 0)
                }, 0)
                const isLowStock = variants.some((v: any) => {
                  const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory
                  return inv && inv.quantity <= inv.low_stock_threshold
                })
                const basePrice = variants[0]?.price_cents

                return (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-10 rounded-sm flex-shrink-0"
                          style={{ backgroundColor: product.accent_hex }}
                        />
                        <div>
                          <p className="font-semibold text-gray-900">{product.name}</p>
                          <p className="text-xs text-gray-400">{etiquetaCategoria(t, product.objective)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className="text-sm text-gray-600">{t(etiquetaTipoProducto(product.product_type, siteConfig.nicho))}</span>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <span className="text-sm font-medium text-gray-900">
                        {basePrice ? formatCurrency(basePrice, locale) : '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-sm font-medium ${isLowStock ? 'text-amber-600' : 'text-gray-900'}`}>
                        {t('{n} uds.', { n: totalStock })} {isLowStock && '⚠️'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        product.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {product.is_active ? t('Activo') : t('Inactivo')}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/products/${product.id}`}
                        className="text-sm text-brand-accent hover:underline font-medium"
                      >
                        {t('Editar')}
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
