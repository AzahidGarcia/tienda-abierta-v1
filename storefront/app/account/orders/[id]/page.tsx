import { createClient } from '@/lib/supabase/server'
import { siteConfig } from '@tienda/shared/site-config'
import { redirect, notFound } from 'next/navigation'
import { formatCurrency } from '@tienda/shared/dinero'
import { clientePuedeCancelar } from '@tienda/shared/estados-pedido'
import { CancelOrderButton } from '@/components/account/cancel-order-button'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ETIQUETA_MODO_ENTREGA } from '@tienda/shared/entrega'

export const metadata: Metadata = { title: 'Detalle de pedido' }

const STATUS_STEPS = ['pending', 'confirmed', 'preparing', 'ready', 'delivered']

const STATUS_LABEL: Record<string, string> = {
  pending:   'Pendiente de confirmación',
  confirmed: 'Confirmado',
  preparing: 'Preparando tu pedido',
  ready:     'Listo para entrega',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

const PAYMENT_LABEL: Record<string, string> = {
  stripe: 'Tarjeta (Stripe)', mercadopago: 'MercadoPago',
  spei: 'Transferencia SPEI', oxxo: 'OXXO', paypal: 'PayPal',
}

const PAYMENT_STATUS_LABEL: Record<string, string> = {
  pending: 'Pendiente', paid: 'Pagado', failed: 'Fallido', refunded: 'Reembolsado',
}

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // En Next 15+ `params` llega como Promise: hay que esperarlo.
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/account/login')

  const { data: order } = await supabase
    .from('orders')
    .select(`
      *,
      order_items(id, quantity, unit_price_cents, total_price_cents, product_snapshot),
      addresses(full_name, phone, street, exterior_number, interior_number, colonia, ciudad, estado, cp, referencias)
    `)
    .eq('id', id)
    .eq('customer_id', user.id)
    .single()

  if (!order) notFound()

  const items = (order.order_items ?? []) as any[]
  const address = order.addresses as any
  const isCancelled = order.status === 'cancelled'
  const currentStep = STATUS_STEPS.indexOf(order.status)

  return (
    <main className="pt-24 pb-16 px-4 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/account/orders" className="text-gray-400 hover:text-brand-ink transition-colors text-sm">← Mis pedidos</Link>
        <span className="text-gray-200">/</span>
        <span className="font-mono text-sm font-bold text-brand-ink">{order.order_number}</span>
      </div>

      {/* Status header */}
      <div className="bg-white border-2 border-brand-muted rounded-tema p-6 mb-5">
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-xs font-bold uppercase text-gray-400 tracking-widest mb-1">Número de pedido</p>
            <p className="font-mono font-bold text-xl text-brand-ink">{order.order_number}</p>
            <p className="text-sm text-gray-400 mt-0.5">
              {new Date(order.created_at).toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="text-right">
            <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full ${
              isCancelled ? 'bg-red-50 text-red-600' :
              order.status === 'delivered' ? 'bg-green-50 text-green-700' :
              'bg-brand-accent/10 text-brand-accent'
            }`}>
              {STATUS_LABEL[order.status] ?? order.status}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        {!isCancelled && (
          <div className="space-y-2">
            <div className="flex items-center gap-1">
              {STATUS_STEPS.map((step, i) => (
                <div key={step} className="flex-1 flex items-center gap-1">
                  <div className={`h-2 flex-1 rounded-full transition-all ${
                    i <= currentStep ? 'bg-brand-accent' : 'bg-brand-muted'
                  }`} />
                  {i < STATUS_STEPS.length - 1 && (
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      i < currentStep ? 'bg-brand-accent' : 'bg-brand-muted'
                    }`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between">
              {STATUS_STEPS.map((step, i) => (
                <p key={step} className={`text-xs flex-1 text-center ${i <= currentStep ? 'text-brand-accent font-bold' : 'text-gray-300'}`}>
                  {['Recibido', 'Confirmado', 'En prep.', 'Listo', 'Entregado'][i]}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* El cliente puede cancelar mientras el pedido siga pendiente */}
        {clientePuedeCancelar(order.status) && <CancelOrderButton orderId={order.id} />}
      </div>

      <div className="grid md:grid-cols-2 gap-5 mb-5">
        {/* Items */}
        <div className="bg-white border-2 border-brand-muted rounded-tema p-5 md:col-span-2">
          <h2 className="font-display text-lg text-brand-ink mb-4 font-semibold">Productos</h2>
          <div className="divide-y divide-brand-muted">
            {items.map((item: any) => {
              const snap = item.product_snapshot as any
              return (
                <div key={item.id} className="py-3 flex items-center gap-3">
                  <div className="w-3 h-10 rounded-full flex-shrink-0" style={{ backgroundColor: snap?.accent_hex ?? siteConfig.defaultProductColor }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-brand-ink">{snap?.product_name ?? '—'}</p>
                    <p className="text-xs text-gray-400">{snap?.variant_name ?? ''}</p>
                    {snap?.is_subscription && (
                      <span className="text-xs text-green-600 font-bold">Suscripción</span>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm text-gray-400">× {item.quantity}</p>
                    <p className="font-bold text-sm text-brand-ink">{formatCurrency(item.total_price_cents)}</p>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Totals */}
          <div className="mt-3 pt-3 border-t border-brand-muted space-y-1.5">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span><span>{formatCurrency(order.subtotal_cents)}</span>
            </div>
            {order.discount_cents > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Descuento</span><span>−{formatCurrency(order.discount_cents)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-gray-600">
              <span>{ETIQUETA_MODO_ENTREGA[order.delivery_mode]}</span>
              {order.shipping_cents > 0
                ? <span>{formatCurrency(order.shipping_cents)}</span>
                : <span className="text-green-600 font-bold">Sin costo</span>}
            </div>
            <div className="flex justify-between font-bold text-base text-brand-ink border-t border-brand-muted pt-2">
              <span>Total</span><span>{formatCurrency(order.total_cents)}</span>
            </div>
          </div>
        </div>

        {/* Recoger en tienda: no hay dirección */}
        {order.delivery_mode === 'recoger' && (
          <div className="bg-white border-2 border-brand-muted rounded-tema p-5">
            <h2 className="font-display text-lg text-brand-ink mb-3 font-semibold">Recoger en tienda</h2>
            <p className="text-sm text-gray-600">{siteConfig.entrega.direccionTienda}</p>
          </div>
        )}

        {/* Address */}
        {address && (
          <div className="bg-white border-2 border-brand-muted rounded-tema p-5">
            <h2 className="font-display text-lg text-brand-ink mb-3 font-semibold">Dirección de entrega</h2>
            <div className="text-sm text-gray-600 space-y-0.5">
              <p className="font-bold text-brand-ink">{address.full_name}</p>
              <p>{address.street} {address.exterior_number}{address.interior_number ? `, Int. ${address.interior_number}` : ''}</p>
              <p>{address.colonia}, CP {address.cp}</p>
              {order.delivery_mode === 'envio' && <p>{address.ciudad}, {address.estado}</p>}
              {address.referencias && <p className="text-gray-400 text-xs mt-1">{address.referencias}</p>}
              {address.phone && <p className="mt-2 text-gray-500">{address.phone}</p>}
            </div>
          </div>
        )}

        {/* Payment */}
        <div className="bg-white border-2 border-brand-muted rounded-tema p-5">
          <h2 className="font-display text-lg text-brand-ink mb-3 font-semibold">Pago</h2>
          <div className="text-sm text-gray-600 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-400">Método</span>
              <span className="font-bold text-brand-ink">{order.payment_method ? PAYMENT_LABEL[order.payment_method] ?? order.payment_method : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Estado</span>
              <span className={`font-bold ${order.payment_status === 'paid' ? 'text-green-600' : order.payment_status === 'failed' ? 'text-red-600' : 'text-yellow-600'}`}>
                {PAYMENT_STATUS_LABEL[order.payment_status] ?? order.payment_status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {order.notes && (
        <div className="bg-brand-muted/50 rounded-tema p-4 text-sm text-gray-600">
          <p className="font-bold text-xs uppercase text-gray-400 mb-1">Notas del pedido</p>
          <p>{order.notes}</p>
        </div>
      )}
    </main>
  )
}
