import { requireStaff } from '@/lib/auth'
import { siteConfig } from '@tienda/shared/site-config'
import { AlertTriangle, Package } from 'lucide-react'
import { InventoryAdjustDialog } from '@/components/inventory/inventory-adjust-dialog'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

export default async function InventoryPage() {
  const { t } = await leerTraductor()
  // Verifica que sea staff ANTES de usar el cliente con service-role
  const { db: supabase } = await requireStaff()

  const { data: items } = await supabase
    .from('inventory')
    .select(`
      id, quantity, low_stock_threshold, auto_hide_when_empty, updated_at,
      product_variants(id, sku, name, price_cents, is_active,
        products(id, name, accent_hex, objective, is_active)
      )
    `)
    .order('updated_at', { ascending: false })

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('Inventario')}</h1>
        <p className="text-gray-500 text-sm">{t('Existencias actuales por producto. Ajusta manualmente cuando sea necesario.')}</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('Producto')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">SKU</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('Existencias')}</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">{t('Umbral alerta')}</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">{t('Ocultar si vacío')}</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {(items ?? []).map(item => {
              const variant = item.product_variants as any
              const product = variant?.products as any
              const isLow = item.quantity <= item.low_stock_threshold
              const isEmpty = item.quantity === 0

              return (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-8 rounded-sm flex-shrink-0" style={{ backgroundColor: product?.accent_hex ?? siteConfig.defaultProductColor }} />
                      <div>
                        <p className="font-medium text-gray-900">{product?.name ?? t('Producto')}</p>
                        <p className="text-xs text-gray-400">{variant?.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm font-mono text-gray-500">{variant?.sku}</span>
                  </td>
                  <td className="px-5 py-4 text-center">
                    <span className={`text-lg font-bold ${isEmpty ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-gray-900'}`}>
                      {item.quantity}
                    </span>
                    {isEmpty && <p className="text-xs text-red-500">{t('Agotado')}</p>}
                    {!isEmpty && isLow && (
                      <p className="text-xs text-amber-500 flex items-center justify-center gap-1">
                        <AlertTriangle size={10} /> {t('Pocas existencias')}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-4 text-center hidden md:table-cell">
                    <span className="text-sm text-gray-600">{t('{n} uds.', { n: item.low_stock_threshold })}</span>
                  </td>
                  <td className="px-5 py-4 text-center hidden lg:table-cell">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${item.auto_hide_when_empty ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'}`}>
                      {item.auto_hide_when_empty ? t('Sí') : t('No (recomendado)')}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <InventoryAdjustDialog
                      inventoryId={item.id}
                      variantId={variant?.id}
                      productName={`${product?.name} — ${variant?.name}`}
                      currentQuantity={item.quantity}
                      currentThreshold={item.low_stock_threshold}
                      currentAutoHide={item.auto_hide_when_empty}
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {(!items || items.length === 0) && (
          <div className="p-12 text-center">
            <Package size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-400">{t('No hay productos en el inventario todavía.')}</p>
          </div>
        )}
      </div>
    </div>
  )
}
