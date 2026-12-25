'use client'

import { useState } from 'react'
import { useCart, displayUnitPrice } from '@/components/providers/cart-provider'
import { siteConfig } from '@tienda/shared/site-config'
import { formatCurrency } from '@tienda/shared/dinero'
import { ETIQUETA_MODO_ENTREGA, MODOS_ENTREGA, totalConEnvio, type ModoEntrega } from '@tienda/shared/entrega'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { placeOrder } from '@/app/actions/checkout'
import Link from 'next/link'
import { useIdioma } from '@tienda/shared/idiomas-react'
import { conPartes } from '@tienda/shared/idiomas-partes'
import { marca } from '@tienda/shared/idiomas'

// Validación en el navegador: solo para avisar rápido. La regla que manda
// es la del servidor (app/actions/checkout.ts con packages/shared/entrega.ts).
// Los campos de dirección son opcionales aquí y se exigen según el modo de
// entrega elegido (en "recoger" no se pide dirección).
// Los mensajes van marcados: <Field> los traduce al mostrarlos.
const schema = z.object({
  fullName:       z.string().min(3, marca('Escribe tu nombre completo')),
  email:          z.email(marca('Correo inválido')),
  phone:          z.string().min(10, marca('Teléfono inválido')).max(15),
  deliveryMode:   z.enum(MODOS_ENTREGA),
  street:         z.string().optional(),
  exteriorNumber: z.string().optional(),
  interiorNumber: z.string().optional(),
  colonia:        z.string().optional(),
  cp:             z.string().optional(),
  ciudad:         z.string().optional(),
  estado:         z.string().optional(),
  referencias:    z.string().optional(),
  couponCode:     z.string().optional(),
  // 'en_linea' = pagar ahora con el proveedor activo (Stripe o Mercado Pago)
  paymentMethod:  z.enum(['en_linea', 'stripe', 'mercadopago', 'spei', 'oxxo', 'paypal']),
  notes:          z.string().optional(),
}).superRefine((d, ctx) => {
  if (d.deliveryMode === 'recoger') return
  const falta = (campo: keyof typeof d, message: string) => ctx.addIssue({ code: 'custom', path: [campo], message })
  if (!d.street || d.street.trim().length < 3) falta('street', marca('Escribe tu calle'))
  if (!d.exteriorNumber?.trim()) falta('exteriorNumber', marca('Número exterior requerido'))
  if (!d.colonia?.trim()) falta('colonia', d.deliveryMode === 'zonas' ? marca('Selecciona tu zona de entrega') : marca('Escribe tu colonia'))
  if (!/^\d{5}$/.test(d.cp ?? '')) falta('cp', marca('CP debe tener 5 dígitos'))
  if (d.deliveryMode === 'envio') {
    if (!d.ciudad?.trim()) falta('ciudad', marca('Escribe tu ciudad o municipio'))
    if (!d.estado?.trim()) falta('estado', marca('Escribe tu estado'))
  }
})

type FormData = z.infer<typeof schema>

// Formas de pago "te contactamos para cobrar"
const METODOS_CONTACTO = [
  { val: 'stripe',      label: marca('Tarjeta'),     sub: 'Visa / Mastercard' },
  { val: 'paypal',      label: 'PayPal',      sub: null },
  { val: 'spei',        label: 'SPEI',        sub: marca('Transferencia') },
  { val: 'oxxo',        label: 'OXXO',        sub: marca('Pago en efectivo') },
  { val: 'mercadopago', label: 'MercadoPago', sub: null },
] as const

interface Props {
  deliveryZones: string[]
  modosEntrega: ModoEntrega[]
  costoEnvioCents: number
  direccionTienda: string
  // Nombre del proveedor de pago en línea ("Stripe", "Mercado Pago") o null si está apagado
  proveedorEnLinea: string | null
  user: { id: string; email: string } | null
  customerProfile: { full_name?: string | null; phone?: string | null; email: string } | null
}

export function CheckoutForm({ deliveryZones, modosEntrega, costoEnvioCents, direccionTienda, proveedorEnLinea, user, customerProfile }: Props) {
  const { t, locale } = useIdioma()
  const { items, subtotal, clearCart } = useCart()
  const [couponError, setCouponError] = useState<string | null>(null)
  const [discount, setDiscount] = useState(0)
  const [couponId, setCouponId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  // Error del servidor al crear el pedido: se muestra junto al botón en vez
  // de un alert(), que bloquea la página y desaparece al cerrarlo.
  const [orderError, setOrderError] = useState<string | null>(null)
  const [orderResult, setOrderResult] = useState<{ orderNumber: string; avisoPago?: string } | null>(null)

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      email:          customerProfile?.email ?? user?.email ?? '',
      fullName:       customerProfile?.full_name ?? '',
      phone:          customerProfile?.phone ?? '',
      deliveryMode:   modosEntrega[0],
      // Con pago en línea activo se propone pagar ahora; si no, "te contactamos"
      paymentMethod:  proveedorEnLinea ? 'en_linea' : 'stripe',
    },
  })

  const modo = watch('deliveryMode')
  const envio = modo === 'envio' ? costoEnvioCents : 0
  const total = totalConEnvio(subtotal, discount, envio)
  const pagaEnLinea = watch('paymentMethod') === 'en_linea'
  // Con pago en línea activo, "Tarjeta" y "MercadoPago" por contacto sobran:
  // el pago en línea ya los cubre.
  const metodosContacto: readonly (typeof METODOS_CONTACTO)[number][] = proveedorEnLinea
    ? METODOS_CONTACTO.filter(m => m.val !== 'stripe' && m.val !== 'mercadopago')
    : METODOS_CONTACTO

  async function applyCoupon() {
    const code = watch('couponCode')
    if (!code) return
    setCouponError(null)

    const res = await fetch(`/api/coupons/validate?code=${encodeURIComponent(code)}&subtotal=${subtotal}`)
    const data = await res.json()

    if (!res.ok || data.error) {
      setCouponError(data.error ?? t('Cupón inválido'))
      setDiscount(0)
      setCouponId(null)
    } else {
      setDiscount(data.discountCents)
      setCouponId(data.couponId)
      setCouponError(null)
    }
  }

  async function onSubmit(formData: FormData) {
    if (items.length === 0) return
    setSubmitting(true)
    setOrderError(null)

    // El usuario se identifica en el servidor por su sesión; aquí solo
    // mandamos qué productos y cuántos (los precios los calcula el servidor).
    const result = await placeOrder({
      formData,
      items: items.map(i => ({ variantId: i.variantId, quantity: i.quantity, isSubscription: i.isSubscription })),
      couponId,
    })

    if (result.error !== undefined) {
      setOrderError(result.error)
      setSubmitting(false)
      return
    }

    clearCart()

    // Pago en línea: el pedido ya existe; mandamos al cliente a la página del proveedor
    if (result.urlPago) {
      window.location.href = result.urlPago
      return
    }
    setOrderResult({ orderNumber: result.orderNumber, avisoPago: result.avisoPago })
  }

  if (orderResult) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="font-display text-3xl text-brand-ink mb-2 font-semibold">{t(siteConfig.checkout.successTitle)}</h2>
        <p className="text-gray-600 mb-1">
          {conPartes(t('Tu pedido <1>{numero}</1> quedó registrado.', { numero: orderResult.orderNumber }), {
            1: texto => <strong className="font-mono">{texto}</strong>,
          })}
        </p>
        {orderResult.avisoPago
          ? <p role="alert" className="text-sm text-amber-800 bg-amber-50 rounded-lg px-3 py-2 mb-6 max-w-md mx-auto">{orderResult.avisoPago}</p>
          : <p className="text-sm text-gray-600 mb-6">{t(siteConfig.checkout.successMessage)}</p>}
        <Link href="/products" className="bg-brand-accent text-white px-6 py-3 rounded-tema font-semibold hover:bg-brand-accent/90 transition-colors">
          {t('Seguir comprando')}
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-16 text-gray-600">
        <p className="text-lg font-semibold mb-4">{t('Tu carrito está vacío.')}</p>
        <Link href="/products" className="text-brand-accent font-bold hover:underline">{t('Ver productos')}</Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid lg:grid-cols-[1fr_380px] gap-8">
      {/* Left: contact + address + payment */}
      <div className="space-y-8">
        {/* Contact */}
        <Section title={t('Datos de contacto')}>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={t('Nombre completo')} error={errors.fullName?.message}>
              <input {...register('fullName')} autoComplete="name" className={input} placeholder={t('Nombre Apellido')} />
            </Field>
            <Field label={t('Correo electrónico')} error={errors.email?.message}>
              <input {...register('email')} type="email" autoComplete="email" className={input} placeholder="tu@email.com" />
            </Field>
            <Field label={t('Teléfono')} error={errors.phone?.message}>
              <input {...register('phone')} type="tel" autoComplete="tel" className={input} placeholder={t('10 dígitos')} />
            </Field>
          </div>
        </Section>

        {/* Entrega: los modos los decide la tienda (NEXT_PUBLIC_ENTREGA o el nicho) */}
        <Section title={t('¿Cómo quieres recibir tu pedido?')}>
          {modosEntrega.length > 1 && (
            <div className="grid sm:grid-cols-3 gap-3 mb-4">
              {modosEntrega.map(m => (
                <label key={m} className={`flex flex-col gap-0.5 border-2 rounded-tema p-3 cursor-pointer transition-all ${modo === m ? 'border-brand-accent bg-brand-accent/5 text-brand-ink' : 'border-brand-muted hover:border-gray-300'}`}>
                  <input type="radio" value={m} {...register('deliveryMode')} className="sr-only" />
                  <span className="font-bold text-sm">{t(ETIQUETA_MODO_ENTREGA[m])}</span>
                  <span className="text-xs opacity-60">
                    {m === 'envio' ? (costoEnvioCents > 0 ? formatCurrency(costoEnvioCents, locale) : t('Envío gratis')) : t('Sin costo')}
                  </span>
                </label>
              ))}
            </div>
          )}
          {modosEntrega.length === 1 && (
            <p className="text-sm font-bold text-brand-ink mb-3">{t(ETIQUETA_MODO_ENTREGA[modosEntrega[0]])}</p>
          )}

          {modo === 'recoger' && (
            <div className="bg-brand-muted/50 rounded-tema p-4 text-sm text-gray-700">
              <p className="font-bold text-brand-ink mb-1">{t('Recoge tu pedido en:')}</p>
              <p>{direccionTienda}</p>
              <p className="text-xs text-gray-600 mt-2">{t('Te avisaremos cuando esté listo.')}</p>
            </div>
          )}

          {modo !== 'recoger' && (
            <>
              <p className="text-xs text-gray-600 mb-3">
                {modo === 'zonas' ? t('Solo entregamos en las zonas habilitadas.') : t('Enviamos a cualquier parte de México.')}
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label={t('Calle')} error={errors.street?.message} className="sm:col-span-2">
                  <input {...register('street')} autoComplete="address-line1" className={input} placeholder={t('Calle Ejemplo')} />
                </Field>
                <Field label={t('Número exterior')} error={errors.exteriorNumber?.message}>
                  <input {...register('exteriorNumber')} className={input} placeholder="123" />
                </Field>
                <Field label={t('Interior (opcional)')} error={errors.interiorNumber?.message}>
                  <input {...register('interiorNumber')} autoComplete="address-line2" className={input} placeholder="3B" />
                </Field>
                {modo === 'zonas' ? (
                  <Field label={t('Zona de entrega')} error={errors.colonia?.message}>
                    <select {...register('colonia')} className={input}>
                      <option value="">{t('Selecciona tu zona')}</option>
                      {deliveryZones.map(z => <option key={z} value={z}>{z}</option>)}
                    </select>
                  </Field>
                ) : (
                  <Field label={t('Colonia')} error={errors.colonia?.message}>
                    <input {...register('colonia')} className={input} placeholder={t('Colonia')} />
                  </Field>
                )}
                <Field label={t('Código postal')} error={errors.cp?.message}>
                  <input {...register('cp')} autoComplete="postal-code" inputMode="numeric" className={input} placeholder="00000" maxLength={5} />
                </Field>
                {modo === 'envio' && (
                  <>
                    <Field label={t('Ciudad o municipio')} error={errors.ciudad?.message}>
                      <input {...register('ciudad')} autoComplete="address-level2" className={input} />
                    </Field>
                    <Field label={t('Estado', undefined, 'dirección')} error={errors.estado?.message}>
                      <input {...register('estado')} autoComplete="address-level1" className={input} />
                    </Field>
                  </>
                )}
                <Field label={t('Referencias')} error={errors.referencias?.message} className="sm:col-span-2">
                  <input {...register('referencias')} className={input} placeholder={t('Entre calles, color de fachada…')} />
                </Field>
              </div>
            </>
          )}
        </Section>

        {/* Pago: en línea (si la tienda lo activó) o "te contactamos para cobrar" */}
        <Section title={t('¿Cómo prefieres pagar?')}>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {proveedorEnLinea && (
              <label className={`col-span-2 sm:col-span-3 flex flex-col gap-0.5 border-2 rounded-tema p-3 cursor-pointer transition-all ${pagaEnLinea ? 'border-brand-accent bg-brand-accent/5 text-brand-ink' : 'border-brand-muted hover:border-gray-300'}`}>
                <input type="radio" value="en_linea" {...register('paymentMethod')} className="sr-only" />
                <span className="font-bold text-sm">{t('Pagar en línea ahora')}</span>
                <span className="text-xs opacity-60">{t('Pago seguro con {proveedor}. Te llevamos a su página para pagar.', { proveedor: proveedorEnLinea })}</span>
              </label>
            )}
            {metodosContacto.map(m => (
              <label key={m.val} className={`flex flex-col gap-0.5 border-2 rounded-tema p-3 cursor-pointer transition-all ${watch('paymentMethod') === m.val ? 'border-brand-accent bg-brand-accent/5 text-brand-ink' : 'border-brand-muted hover:border-gray-300'}`}>
                <input type="radio" value={m.val} {...register('paymentMethod')} className="sr-only" />
                <span className="font-bold text-sm">{t(m.label)}</span>
                {m.sub && <span className="text-xs opacity-60">{t(m.sub)}</span>}
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-600 mt-3">
            {pagaEnLinea ? t('Al enviar tu pedido te llevamos a {proveedor} para pagar.', { proveedor: proveedorEnLinea ?? '' }) : t(siteConfig.checkout.paymentNote)}
          </p>
        </Section>

        {/* Notes */}
        <Section title={t('Notas adicionales (opcional)')}>
          <textarea {...register('notes')} rows={2} className={input} placeholder={t('Instrucciones especiales para tu pedido…')} />
        </Section>
      </div>

      {/* Right: Order summary */}
      <div className="lg:sticky lg:top-24 self-start">
        <div className="bg-white border-2 border-brand-muted rounded-tema p-5">
          <h3 className="font-display text-xl text-brand-ink mb-4 font-semibold">{t('Tu pedido')}</h3>
          <div className="space-y-3 mb-4">
            {items.map(item => {
              const price = displayUnitPrice(item)
              return (
                <div key={`${item.variantId}-${item.isSubscription}`} className="flex items-start gap-2">
                  <div className="w-1.5 h-10 rounded-full flex-shrink-0 mt-0.5" style={{ backgroundColor: item.accentHex }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-brand-ink leading-tight">{item.productName}</p>
                    <p className="text-xs text-gray-600">{item.variantName} × {item.quantity}</p>
                    {item.isSubscription && siteConfig.features.subscriptions && <span className="text-xs text-green-600">{t('Suscripción −{porcentaje}%', { porcentaje: item.subscriptionDiscount })}</span>}
                  </div>
                  <p className="text-sm font-bold flex-shrink-0">{formatCurrency(price * item.quantity, locale)}</p>
                </div>
              )
            })}
          </div>

          {/* Coupon */}
          <div className="border-t border-brand-muted pt-4 mb-4">
            <p className="text-xs font-bold uppercase text-gray-500 mb-2">{t('Cupón de descuento')}</p>
            <div className="flex gap-2">
              <input {...register('couponCode')} className={`${input} flex-1 uppercase font-mono`} placeholder={t('CODIGO')} />
              <button type="button" onClick={applyCoupon} className="bg-brand-ink text-white px-3 py-2 rounded-tema text-sm font-semibold hover:bg-brand-ink/90 transition-colors">
                {t('Aplicar')}
              </button>
            </div>
            {couponError && <p className="text-red-700 text-xs mt-1">{couponError}</p>}
            {discount > 0 && <p className="text-green-600 text-xs mt-1 font-bold">{t('✓ Descuento aplicado: −{monto}', { monto: formatCurrency(discount, locale) })}</p>}
          </div>

          {/* Totals */}
          <div className="space-y-1.5 border-t border-brand-muted pt-3">
            <div className="flex justify-between text-sm text-gray-600">
              <span>{t('Subtotal')}</span><span>{formatCurrency(subtotal, locale)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>{t('Descuento')}</span><span>−{formatCurrency(discount, locale)}</span>
              </div>
            )}
            {modo === 'envio' && (
              <div className="flex justify-between text-sm text-gray-600">
                <span>{t('Envío')}</span><span>{envio > 0 ? formatCurrency(envio, locale) : t('Gratis')}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg text-brand-ink border-t border-brand-muted pt-2 mt-2">
              <span>{t('Total')}</span><span>{formatCurrency(total, locale)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 w-full bg-brand-accent text-white py-4 rounded-tema font-semibold text-base hover:bg-brand-accent/90 transition-all duration-200 disabled:opacity-60"
          >
            {submitting ? t('Enviando...') : `${pagaEnLinea ? t('Ir a pagar') : t(siteConfig.checkout.submitLabel)} · ${formatCurrency(total, locale)}`}
          </button>
          {orderError && (
            <p role="alert" className="mt-3 text-sm text-red-700 bg-red-50 rounded-lg px-3 py-2">{orderError}</p>
          )}
          {!pagaEnLinea && <p className="text-xs text-gray-600 text-center mt-2">{t('No se realiza ningún cargo en línea.')}</p>}
          <p className="text-xs text-gray-600 text-center mt-1">
            {conPartes(t('Al hacer tu pedido aceptas el <1>aviso de privacidad</1>.'), {
              1: texto => <Link href="/aviso-de-privacidad" className="underline">{texto}</Link>,
            })}
          </p>
        </div>
      </div>
    </form>
  )
}

// helpers
const input = 'w-full border-2 border-brand-muted rounded-tema px-3 py-2.5 text-sm focus:outline-none focus:border-brand-ink transition-colors'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-xl text-brand-ink mb-4 font-semibold">{title}</h2>
      {children}
    </div>
  )
}

// El <label> envuelve al campo: así queda asociado sin necesidad de ids y
// los lectores de pantalla leen la etiqueta al enfocar el input.
function Field({ label, error, children, className }: { label: string; error?: string; children: React.ReactNode; className?: string }) {
  const { t } = useIdioma()
  return (
    <div className={className}>
      <label className="block">
        <span className="block text-xs font-bold text-gray-600 mb-1">{label}</span>
        {children}
      </label>
      {error && <p role="alert" className="text-red-700 text-xs mt-1">{t(error)}</p>}
    </div>
  )
}
