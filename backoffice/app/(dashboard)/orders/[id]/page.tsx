import { requireStaff } from '@/lib/auth'
import { siteConfig } from '@tienda/shared/site-config'
import { notFound } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import { formatCurrency } from '@tienda/shared/dinero'
import { OrderStatusUpdater } from '@/components/orders/order-status-updater'
import { ALLOWED_TRANSITIONS, ORDER_STATUS_LABEL } from '@tienda/shared/estados-pedido'
import Link from 'next/link'
import { ETIQUETA_MODO_ENTREGA } from '@tienda/shared/entrega'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { conPartes } from '@tienda/shared/idiomas-partes'
import { marca } from '@tienda/shared/idiomas'

// Forma de pago elegida por el cliente. Con pago en línea activo,
// 'stripe' o 'mercadopago' significan "pagó (o intentó pagar) en línea".
const ETIQUETA_METODO: Record<string, string> = {
  stripe: marca('Tarjeta / Stripe'), mercadopago: 'Mercado Pago', spei: marca('Transferencia SPEI'), oxxo: 'OXXO', paypal: 'PayPal',
}
const ETIQUETA_ESTADO_PAGO: Record<string, { texto: string; clase: string }> = {
  pending:  { texto: marca('Pendiente', 'pago'),   clase: 'bg-amber-50 text-amber-700' },
  paid:     { texto: marca('Pagado'),      clase: 'bg-green-50 text-green-700' },
  failed:   { texto: marca('Fallido'),     clase: 'bg-red-50 text-red-700' },
  refunded: { texto: marca('Reembolsado'), clase: 'bg-gray-100 text-gray-700' },
}

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { t, locale } = await leerTraductor()
  // Verifica que sea staff ANTES de usar el cliente con service-role
  const { db: supabase } = await requireStaff()
  // En Next 15+ `params` llega como Promise: hay que esperarlo.
  const { id } = await params

  const { data: order } = await supabase
    .from('orders')
    .select(`
      *,
      customers(full_name, email, phone),
      addresses(*),
      coupons(code, discount_type, discount_value),
      order_items(
        id, quantity, unit_price_cents, total_price_cents, product_snapshot,
        product_variants(name, sku, products(name, accent_hex))
      )
    `)
    .eq('id', id)
    .single()

  if (!order) notFound()

  const customer = order.customers
  const address = order.addresses
  const coupon = order.coupons
  const items = order.order_items ?? []
  const estadoPago = ETIQUETA_ESTADO_PAGO[order.payment_status] ?? { texto: order.payment_status, clase: 'bg-gray-100 text-gray-700' }

  // Solo se ofrecen el estado actual y los estados a los que se puede pasar
  const STATUS_OPTIONS = [order.status, ...ALLOWED_TRANSITIONS[order.status]].map(value => ({
    value,
    label: value === 'cancelled' && order.status !== 'cancelled' ? t('Cancelar pedido') : t(ORDER_STATUS_LABEL[value]),
  }))

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-start justify-between mb-6">
        <div>
          <Link href="/orders" className="text-sm text-gray-400 hover:text-gray-600 mb-1 block">{t('← Volver a pedidos')}</Link>
          <h1 className="text-2xl font-bold text-gray-900 font-mono">{order.order_number}</h1>
          <p className="text-gray-500 text-sm">{formatDate(order.created_at, locale)}</p>
        </div>
        <OrderStatusUpdater orderId={order.id} currentStatus={order.status} options={STATUS_OPTIONS} />
      </div>

      <div className="grid md:grid-cols-2 gap-5 mb-5">
        {/* Cliente */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-700 text-sm mb-3 uppercase tracking-wide">{t('Cliente')}</h3>
          <p className="font-medium text-gray-900">{customer?.full_name ?? order.guest_name ?? t('Invitado')}</p>
          <p className="text-sm text-gray-500">{customer?.email ?? order.guest_email}</p>
          <p className="text-sm text-gray-500">{customer?.phone ?? order.guest_phone}</p>
          {!customer && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full mt-1 inline-block">{t('Compra sin cuenta')}</span>}
        </div>

        {/* Pago: lo marca "Pagado" el aviso del proveedor de pago en línea, no el panel */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-700 text-sm mb-3 uppercase tracking-wide">{t('Pago')}</h3>
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${estadoPago.clase}`}>{t(estadoPago.texto)}</span>
            <span className="text-sm text-gray-700">
              {order.payment_method ? t(ETIQUETA_METODO[order.payment_method] ?? order.payment_method) : t('Sin forma de pago')}
            </span>
          </div>
          {order.payment_provider_id && (
            <p className="text-xs text-gray-500 break-all">
              {conPartes(t('ID en el proveedor: <1>{id}</1>', { id: order.payment_provider_id }), { 1: texto => <span className="font-mono">{texto}</span> })}
            </p>
          )}
          {order.payment_status !== 'paid' && (
            <p className="text-xs text-gray-400 mt-2">{t('Si cobraste por fuera (transferencia, efectivo), confirma el pedido cuando tengas el pago.')}</p>
          )}
        </div>

        {/* Entrega */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-700 text-sm mb-3 uppercase tracking-wide">{t('Entrega')}</h3>
          <p className="font-medium text-gray-900">{t(ETIQUETA_MODO_ENTREGA[order.delivery_mode])}</p>
          {order.delivery_mode === 'recoger' && <p className="text-sm text-gray-500">{t('El cliente pasa a la tienda.')}</p>}
          {order.shipping_cents > 0 && <p className="text-sm text-gray-500">{t('Costo de envío: {monto}', { monto: formatCurrency(order.shipping_cents, locale) })}</p>}
        </div>

        {/* Dirección */}
        {address && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-700 text-sm mb-3 uppercase tracking-wide">{t('Dirección de entrega')}</h3>
            <p className="font-medium text-gray-900">{address.full_name}</p>
            <p className="text-sm text-gray-600">{address.interior_number
              ? t('{calle} {numero}, Int. {interior}', { calle: address.street, numero: address.exterior_number, interior: address.interior_number })
              : t('{calle} {numero}', { calle: address.street, numero: address.exterior_number })}</p>
            <p className="text-sm text-gray-600">{t('Col. {colonia}, {ciudad}, {estado} CP {cp}', { colonia: address.colonia, ciudad: address.ciudad, estado: address.estado, cp: address.cp })}</p>
            {address.referencias && <p className="text-xs text-gray-400 mt-1">{t('Ref: {referencias}', { referencias: address.referencias })}</p>}
            <p className="text-sm text-gray-500 mt-1">{t('Tel: {telefono}', { telefono: address.phone })}</p>
          </div>
        )}
      </div>

      {/* Items del pedido */}
      <div className="bg-white rounded-xl border border-gray-200 mb-5">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">{t('Productos')}</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {items.map(item => {
            const variant = item.product_variants
            const product = variant?.products
            const snapshot = (item.product_snapshot ?? {}) as { product_name?: string; variant_name?: string }
            return (
              <div key={item.id} className="flex items-center gap-4 px-5 py-4">
                <div className="w-2 h-10 rounded-sm flex-shrink-0" style={{ backgroundColor: product?.accent_hex ?? siteConfig.defaultProductColor }} />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{product?.name ?? snapshot.product_name}</p>
                  <p className="text-sm text-gray-500">{variant?.name ?? snapshot.variant_name} × {item.quantity}</p>
                </div>
                <p className="font-semibold text-gray-900">{formatCurrency(item.total_price_cents, locale)}</p>
              </div>
            )
          })}
        </div>
        <div className="px-5 py-4 border-t border-gray-100 space-y-1.5">
          <div className="flex justify-between text-sm text-gray-600">
            <span>{t('Subtotal')}</span><span>{formatCurrency(order.subtotal_cents, locale)}</span>
          </div>
          {order.discount_cents > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>{coupon ? t('Descuento ({codigo})', { codigo: coupon.code }) : t('Descuento')}</span>
              <span>−{formatCurrency(order.discount_cents, locale)}</span>
            </div>
          )}
          {order.shipping_cents > 0 && (
            <div className="flex justify-between text-sm text-gray-600">
              <span>{t('Envío')}</span><span>{formatCurrency(order.shipping_cents, locale)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-gray-900 pt-1 border-t border-gray-100">
            <span>{t('Total')}</span><span>{formatCurrency(order.total_cents, locale)}</span>
          </div>
        </div>
      </div>

      {/* Notas */}
      {order.notes && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          {conPartes(t('<1>Nota del cliente:</1> {nota}', { nota: order.notes }), { 1: texto => <strong>{texto}</strong> })}
        </div>
      )}
    </div>
  )
}
