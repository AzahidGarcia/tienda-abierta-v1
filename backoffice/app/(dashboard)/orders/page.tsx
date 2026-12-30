import { requireStaff } from '@/lib/auth'
import { formatDate } from '@/lib/utils'
import { formatCurrency } from '@tienda/shared/dinero'
import { ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import { ORDER_STATUSES, type OrderStatus } from '@tienda/shared/estados-pedido'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

const STATUS_LABEL: Record<string, string> = {
  pending: marca('Pendiente'), confirmed: marca('Confirmado'), preparing: marca('Preparando'),
  ready: marca('Listo'), delivered: marca('Entregado'), cancelled: marca('Cancelado'),
}
const STATUS_COLOR: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-purple-100 text-purple-800',
  ready: 'bg-green-100 text-green-800',
  delivered: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-800',
}
const PAYMENT_LABEL: Record<string, string> = {
  stripe: marca('Tarjeta'), mercadopago: 'MercadoPago', spei: 'SPEI', oxxo: 'OXXO', paypal: 'PayPal',
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>
}) {
  const { t, tn, locale } = await leerTraductor()
  // Verifica que sea staff ANTES de usar el cliente con service-role
  const { db: supabase } = await requireStaff()
  // En Next 15+ `searchParams` llega como Promise: hay que esperarlo.
  const filters = await searchParams
  // Solo aceptamos estados conocidos y páginas >= 1
  const status = ORDER_STATUSES.includes(filters.status as OrderStatus)
    ? (filters.status as OrderStatus)
    : undefined
  const page = Math.max(1, parseInt(filters.page ?? '1') || 1)
  const pageSize = 20

  let query = supabase
    .from('orders')
    .select(`
      id, order_number, total_cents, status, payment_status, payment_method,
      created_at, guest_name, guest_email,
      customers(full_name, email)
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1)

  if (status) query = query.eq('status', status)

  const { data: orders, count } = await query
  const totalPages = Math.ceil((count ?? 0) / pageSize)

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('Pedidos')}</h1>
          <p className="text-gray-500 text-sm">{tn(count ?? 0, '{n} pedido en total', '{n} pedidos en total')}</p>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
        {[
          { key: undefined, label: t('Todos') },
          { key: 'pending', label: t('Pendientes') },
          { key: 'confirmed', label: t('Confirmados') },
          { key: 'preparing', label: t('Preparando') },
          { key: 'ready', label: t('Listos') },
          { key: 'delivered', label: t('Entregados') },
          { key: 'cancelled', label: t('Cancelados') },
        ].map(({ key, label }) => (
          <a
            key={label}
            href={key ? `/orders?status=${key}` : '/orders'}
            className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              status === key
                ? 'bg-brand-accent text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {label}
          </a>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('Pedido')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">{t('Cliente')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">{t('Fecha')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('Estado')}</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">{t('Pago')}</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('Total')}</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {(orders ?? []).map(order => {
              const customer = order.customers
              const clientName = customer?.full_name ?? order.guest_name ?? t('Invitado')
              return (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <p className="font-mono text-sm font-medium text-gray-900">{order.order_number}</p>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <p className="text-sm text-gray-700">{clientName}</p>
                    <p className="text-xs text-gray-400">{customer?.email ?? order.guest_email}</p>
                  </td>
                  <td className="px-5 py-4 hidden lg:table-cell">
                    <span className="text-sm text-gray-500">{formatDate(order.created_at, locale)}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLOR[order.status] ?? 'bg-gray-100 text-gray-600'}`}>
                      {t(STATUS_LABEL[order.status] ?? order.status)}
                    </span>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <span className="text-sm text-gray-600">
                      {order.payment_method ? t(PAYMENT_LABEL[order.payment_method] ?? order.payment_method) : '—'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className="text-sm font-semibold text-gray-900">{formatCurrency(order.total_cents, locale)}</span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link href={`/orders/${order.id}`} className="text-sm text-brand-accent hover:underline font-medium">
                      {t('Ver')}
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {(!orders || orders.length === 0) && (
          <div className="p-12 text-center">
            <ShoppingCart size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-400">{t('No hay pedidos para mostrar.')}</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <a
              key={p}
              href={`/orders?page=${p}${status ? `&status=${status}` : ''}`}
              className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                p === page ? 'bg-brand-accent text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
