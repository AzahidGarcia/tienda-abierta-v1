import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency } from '@tienda/shared/dinero'
import { leerTraductor, tituloTraducido } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

export const generateMetadata = tituloTraducido(marca('Mi cuenta'))

export default async function AccountPage() {
  const { t, locale } = await leerTraductor()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/account/login')
  }

  const { data: customer } = await supabase
    .from('customers')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: orders } = await supabase
    .from('orders')
    .select('id, order_number, total_cents, status, created_at')
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5)

  const STATUS_LABEL: Record<string, string> = {
    pending: t('Pendiente'), confirmed: t('Confirmado'), preparing: t('Preparando'),
    ready: t('Listo'), delivered: t('Entregado'), cancelled: t('Cancelado'),
  }

  return (
    <main className="pt-24 pb-16 px-4 max-w-4xl mx-auto">
      <h1 className="font-display text-4xl text-brand-ink mb-8 font-semibold">{t('Mi cuenta')}</h1>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Profile */}
        <div className="bg-white border-2 border-brand-muted rounded-tema p-6">
          <h2 className="font-bold text-brand-ink mb-3">{t('Perfil')}</h2>
          <p className="text-sm text-gray-600">{customer?.full_name ?? t('Sin nombre')}</p>
          <p className="text-sm text-gray-400">{user.email}</p>
          {customer?.phone && <p className="text-sm text-gray-400">{customer.phone}</p>}
        </div>

        {/* Quick links */}
        <div className="bg-white border border-brand-muted rounded-tema p-6 flex flex-col gap-3">
          <Link href="/account/orders" className="text-brand-ink font-semibold hover:text-brand-accent transition-colors">
            {t('Ver todos mis pedidos →')}
          </Link>
          <Link href="/account/subscriptions" className="text-brand-ink font-semibold hover:text-brand-accent transition-colors">
            {t('Mis suscripciones →')}
          </Link>
          <Link href="/account/profile" className="text-brand-ink font-semibold hover:text-brand-accent transition-colors">
            {t('Editar perfil →')}
          </Link>
          <form action="/auth/signout" method="POST">
            <button type="submit" className="text-brand-subtle text-sm hover:text-brand-ink transition-colors mt-2">
              {t('Cerrar sesión')}
            </button>
          </form>
        </div>
      </div>

      {/* Recent orders */}
      {orders && orders.length > 0 && (
        <div className="mt-8">
          <h2 className="font-display text-2xl text-brand-ink mb-4 font-semibold">{t('Pedidos recientes')}</h2>
          <div className="space-y-3">
            {orders.map(order => (
              <Link key={order.id} href={`/account/orders/${order.id}`}
                className="bg-white border-2 border-brand-muted rounded-tema p-4 flex items-center justify-between hover:border-brand-accent transition-colors">
                <div>
                  <p className="font-mono font-bold text-brand-ink">{order.order_number}</p>
                  <p className="text-xs text-gray-400">{new Date(order.created_at).toLocaleDateString(locale)}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-brand-ink">{formatCurrency(order.total_cents, locale)}</p>
                  <span className="text-xs text-gray-500">{STATUS_LABEL[order.status] ?? order.status}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
