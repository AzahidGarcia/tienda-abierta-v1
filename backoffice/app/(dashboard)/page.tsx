import { requireStaff } from '@/lib/auth'
import { formatDate } from '@/lib/utils'
import { formatCurrency } from '@tienda/shared/dinero'
import { ShoppingCart, DollarSign, Package, AlertTriangle } from 'lucide-react'
import { siteConfig } from '@tienda/shared/site-config'
import Link from 'next/link'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'

// Inicio del día de HOY en la zona horaria de la tienda (no la del servidor).
// 'en-CA' da el formato YYYY-MM-DD.
function startOfTodayIso(): string {
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: siteConfig.timeZone }).format(new Date())
  return `${ymd}T00:00:00${siteConfig.utcOffset}`
}

export default async function DashboardPage() {
  const { t, locale } = await leerTraductor()
  // Verifica que sea staff ANTES de usar el cliente con service-role
  const { db: supabase } = await requireStaff()

  const todayStr = startOfTodayIso()

  // Parallel data fetch
  const [
    { data: todayOrders },
    { data: pendingOrders },
    { data: inventoryRows },
    { data: recentOrders },
  ] = await Promise.all([
    supabase
      .from('orders')
      .select('id, total_cents, status')
      .gte('created_at', todayStr)
      .neq('status', 'cancelled'),
    supabase
      .from('orders')
      .select('id')
      .in('status', ['pending', 'confirmed', 'preparing']),
    supabase
      .from('inventory')
      // PostgREST no compara dos columnas entre sí, así que traemos el
      // inventario y filtramos aquí (quantity <= low_stock_threshold).
      .select('id, quantity, low_stock_threshold, variant_id, product_variants(sku, name, products(name))')
      .order('quantity'),
    supabase
      .from('orders')
      .select('id, order_number, total_cents, status, payment_status, created_at, guest_name, customers(full_name)')
      .order('created_at', { ascending: false })
      .limit(8),
  ])

  const lowStock = (inventoryRows ?? []).filter(row => row.quantity <= row.low_stock_threshold)

  const todayRevenue = (todayOrders ?? [])
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total_cents, 0)
  const todayCount = todayOrders?.length ?? 0
  const pendingCount = pendingOrders?.length ?? 0

  const kpis = [
    { label: t('Pedidos hoy'), value: todayCount, icon: ShoppingCart, color: 'text-blue-600' },
    { label: t('Ingresos hoy'), value: formatCurrency(todayRevenue, locale), icon: DollarSign, color: 'text-green-600' },
    { label: t('Pedidos pendientes'), value: pendingCount, icon: Package, color: 'text-brand-accent' },
    { label: t('Alertas de stock'), value: lowStock.length, icon: AlertTriangle, color: 'text-red-500' },
  ]

  const statusLabel: Record<string, string> = {
    pending: t('Pendiente'), confirmed: t('Confirmado'), preparing: t('Preparando'),
    ready: t('Listo'), delivered: t('Entregado'), cancelled: t('Cancelado'),
  }
  const statusColor: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-purple-100 text-purple-800',
    ready: 'bg-green-100 text-green-800',
    delivered: 'bg-gray-100 text-gray-600',
    cancelled: 'bg-red-100 text-red-800',
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('Panel de control')}</h1>
        <p className="text-gray-500 text-sm">
          {new Intl.DateTimeFormat(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: siteConfig.timeZone }).format(new Date())}
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
            <div className={`p-2.5 rounded-lg bg-gray-50 ${color}`}>
              <Icon size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pedidos recientes */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
            <h2 className="font-semibold text-gray-900">{t('Pedidos recientes')}</h2>
            <Link href="/orders" className="text-sm text-brand-accent hover:underline">{t('Ver todos')}</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {(recentOrders ?? []).map(order => {
              const customer = order.customers
              return (
                <a
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{order.order_number}</p>
                    <p className="text-xs text-gray-400 truncate">
                      {customer?.full_name ?? order.guest_name ?? t('Invitado')} · {formatDate(order.created_at, locale)}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[order.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {statusLabel[order.status] ?? order.status}
                  </span>
                  <span className="text-sm font-semibold text-gray-900 ml-2">
                    {formatCurrency(order.total_cents, locale)}
                  </span>
                </a>
              )
            })}
            {(!recentOrders || recentOrders.length === 0) && (
              <div className="px-5 py-8 text-center text-gray-400 text-sm">
                {t('Aún no hay pedidos. Cuando lleguen aparecerán aquí.')}
              </div>
            )}
          </div>
        </div>

        {/* Alertas de inventario */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
            <h2 className="font-semibold text-gray-900">{t('Pocas existencias')}</h2>
            <Link href="/inventory" className="text-sm text-brand-accent hover:underline">{t('Ver inventario')}</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {lowStock.map(item => {
              const variant = item.product_variants
              const product = variant?.products
              return (
                <div key={item.id} className="flex items-center gap-3 px-5 py-3">
                  <AlertTriangle size={16} className="text-amber-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {product?.name ?? t('Producto')} — {variant?.name ?? item.variant_id}
                    </p>
                    <p className="text-xs text-gray-400">{t('SKU: {sku}', { sku: variant?.sku ?? '' })}</p>
                  </div>
                  <span className="text-sm font-bold text-red-600">{t('{n} uds.', { n: item.quantity })}</span>
                </div>
              )
            })}
            {lowStock.length === 0 && (
              <div className="px-5 py-8 text-center text-gray-400 text-sm">
                {t('Todos los productos tienen existencias suficientes.')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
