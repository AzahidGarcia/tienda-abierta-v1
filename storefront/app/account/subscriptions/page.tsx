import { createClient } from '@/lib/supabase/server'
import { siteConfig } from '@tienda/shared/site-config'
import { formatCurrency, precioConSuscripcion } from '@tienda/shared/dinero'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Mis suscripciones'))

const STATUS_LABEL: Record<string, string> = {
  active: marca('Activa'), paused: marca('Pausada'), cancelled: marca('Cancelada'),
}

export default async function SubscriptionsPage() {
  const { t, tn, locale } = await leerTraductor()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/account/login')

  const { data: subs } = await supabase
    .from('subscriptions')
    .select(`
      id, status, discount_percentage, frequency_days, next_billing_date,
      subscription_items(
        quantity,
        product_variants(name, price_cents, products(name, accent_hex))
      )
    `)
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <main className="pt-24 pb-16 px-4 max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/account" className="text-gray-400 hover:text-brand-ink transition-colors text-sm">{t('← Cuenta')}</Link>
        <h1 className="font-display text-3xl text-brand-ink font-semibold">{t('Mis suscripciones')}</h1>
      </div>

      {(!subs || subs.length === 0) ? (
        <div className="text-center py-16">
          <p className="text-gray-400 mb-2">{t('No tienes suscripciones activas.')}</p>
          <p className="text-sm text-gray-300 mb-6">{t('Cuando haya suscripciones disponibles, aparecerán aquí.')}</p>
          <Link href="/products" className="bg-brand-accent text-white px-5 py-2.5 rounded-tema font-semibold text-sm hover:bg-brand-accent/90 transition-colors">
            {t('Explorar productos')}
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {subs.map(sub => {
            const items = (sub.subscription_items ?? []) as any[]
            return (
              <div key={sub.id} className="bg-white border-2 border-brand-muted rounded-tema p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      sub.status === 'active' ? 'bg-green-50 text-green-700' :
                      sub.status === 'paused' ? 'bg-yellow-50 text-yellow-700' :
                      'bg-gray-50 text-gray-500'
                    }`}>
                      {t(STATUS_LABEL[sub.status] ?? sub.status)}
                    </span>
                    <span className="text-sm text-green-600 font-bold">{t('−{porcentaje}% descuento', { porcentaje: sub.discount_percentage })}</span>
                  </div>
                  <p className="text-xs text-gray-400">{tn(sub.frequency_days, 'Cada {n} día', 'Cada {n} días')}</p>
                </div>

                <div className="space-y-2 mb-4">
                  {items.map((item: any, i: number) => {
                    const variant = item.product_variants as any
                    const product = variant?.products as any
                    const discountedPrice = precioConSuscripcion(variant?.price_cents ?? 0, sub.discount_percentage)
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: product?.accent_hex ?? siteConfig.defaultProductColor }} />
                        <span className="text-sm font-medium text-brand-ink flex-1">
                          {product?.name} — {variant?.name}
                        </span>
                        <span className="text-sm text-gray-400">× {item.quantity}</span>
                        <span className="text-sm font-bold">{formatCurrency(discountedPrice, locale)}</span>
                      </div>
                    )
                  })}
                </div>

                {sub.next_billing_date && (
                  <p className="text-xs text-gray-400 border-t border-brand-muted pt-3">
                    {t('Próximo pedido: {fecha}', {
                      fecha: new Date(sub.next_billing_date).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' }),
                    })}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}
