import { createClient } from '@/lib/supabase/server'
import { siteConfig } from '@tienda/shared/site-config'
import { redirect } from 'next/navigation'
import { formatCurrency } from '@tienda/shared/dinero'
import Link from 'next/link'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Mis pedidos'))

const STATUS_LABEL: Record<string, string> = {
  pending: marca('Pendiente'), confirmed: marca('Confirmado'), preparing: marca('Preparando'),
  ready: marca('Listo para entregar'), delivered: marca('Entregado'), cancelled: marca('Cancelado'),
}
const STATUS_COLOR: Record<string, string> = {
  pending: 'text-yellow-600 bg-yellow-50',
  confirmed: 'text-blue-600 bg-blue-50',
  preparing: 'text-purple-600 bg-purple-50',
  ready: 'text-green-600 bg-green-50',
  delivered: 'text-gray-500 bg-gray-50',
  cancelled: 'text-red-600 bg-red-50',
}

export default async function OrdersPage() {
  const { t, locale } = await leerTraductor()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/account/login')

  const { data: orders } = await supabase
    .from('orders')
    .select(`
      id, order_number, total_cents, status, payment_method, created_at,
      order_items(quantity, product_snapshot)
    `)
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <main className="pt-24 pb-16 px-4 max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/account" className="text-gray-400 hover:text-brand-ink transition-colors text-sm">{t('← Cuenta')}</Link>
        <h1 className="font-display text-3xl text-brand-ink font-semibold">{t('Mis pedidos')}</h1>
      </div>

      {(!orders || orders.length === 0) ? (
        <div className="text-center py-16">
          <p className="text-gray-400 mb-4">{t('Aún no tienes pedidos.')}</p>
          <Link href="/products" className="bg-brand-accent text-white px-5 py-2.5 rounded-tema font-semibold text-sm hover:bg-brand-accent/90 transition-colors">
            {t('Ver productos')}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const items = (order.order_items ?? []) as any[]
            const PAYMENT_LABEL: Record<string, string> = {
              stripe: t('Tarjeta'), mercadopago: 'MercadoPago', spei: 'SPEI', oxxo: 'OXXO', paypal: 'PayPal',
            }
            return (
              <a key={order.id} href={`/account/orders/${order.id}`} className="block bg-white border-2 border-brand-muted rounded-tema p-5 hover:border-brand-accent transition-colors group">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <p className="font-mono font-bold text-brand-ink">{order.order_number}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(order.created_at).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_COLOR[order.status] ?? 'bg-gray-50 text-gray-500'}`}>
                      {t(STATUS_LABEL[order.status] ?? order.status)}
                    </span>
                  </div>
                </div>

                {/* Items summary */}
                <div className="space-y-1.5 mb-4 pl-1">
                  {items.slice(0, 3).map((item: any, i: number) => {
                    const snap = item.product_snapshot as any
                    return (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: snap?.accent_hex ?? siteConfig.defaultProductColor }} />
                        <span className="text-gray-700">{snap?.product_name ?? '—'}</span>
                        <span className="text-gray-400">× {item.quantity}</span>
                      </div>
                    )
                  })}
                  {items.length > 3 && (
                    <p className="text-xs text-gray-400 pl-4">{t('+{n} más', { n: items.length - 3 })}</p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-brand-muted pt-3">
                  <p className="text-xs text-gray-400">
                    {order.payment_method ? PAYMENT_LABEL[order.payment_method] ?? order.payment_method : '—'}
                  </p>
                  <div className="flex items-center gap-3">
                    <p className="font-bold text-brand-ink">{formatCurrency(order.total_cents, locale)}</p>
                    <span className="text-brand-accent text-xs font-bold group-hover:underline">{t('Ver →')}</span>
                  </div>
                </div>
              </a>
            )
          })}
        </div>
      )}
    </main>
  )
}
