'use server'

import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { couponDiscountCents, couponProblem } from '@tienda/shared/cupones'
import { notifySlack } from '@/lib/notifications/slack'
import type { CartItem } from '@/components/providers/cart-provider'
import type { Database, Json } from '@tienda/shared/database.types'
import { siteConfig } from '@tienda/shared/site-config'
import { costoEnvioCents, problemaDireccion, resolverEntrega, totalConEnvio } from '@tienda/shared/entrega'
import { proveedorActivo, monedaPagos, urlSitio } from '@/lib/pagos-en-linea/tipos'
import { leerTraductor } from '@tienda/shared/idiomas-servidor'
import { marca } from '@tienda/shared/idiomas'

// ============================================================
// Checkout — ÚNICA forma de crear pedidos.
//
// La base de datos ya no permite que el navegador inserte pedidos
// (migración 004). Aquí, en el servidor:
//   1. se valida el formulario,
//   2. se recalculan precios, descuentos y stock desde la BD
//      (nunca se confía en lo que manda el navegador),
//   3. se valida el modo de entrega (zonas / recoger / envio) y su costo,
//   4. se crea el pedido con la service-role key,
//   5. si el cliente eligió "Pagar en línea ahora" y hay proveedor activo,
//      se crea el cobro y se devuelve la URL de la página de pago.
// El pedido siempre queda status = pending y payment_status = pending.
// El pago en línea lo confirma después el aviso del proveedor
// (app/api/pagos-en-linea/aviso); el estado del pedido lo avanza el equipo.
// ============================================================

type PaymentMethod = Database['public']['Enums']['payment_method_enum']
// Formas de pago "te contactamos para cobrar" (sin cobro en línea)
const ALLOWED_PAYMENT_METHODS: PaymentMethod[] = ['stripe', 'paypal', 'spei', 'oxxo', 'mercadopago']
// Valor especial del formulario: cobrar en línea con el proveedor activo
const PAGO_EN_LINEA = 'en_linea'

const MAX_STR = 255
const MAX_NOTES = 1000

function sanitize(s: unknown, max = MAX_STR): string {
  return String(s ?? '').trim().slice(0, max)
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= MAX_STR
}

function validatePhone(phone: string): boolean {
  return /^[\d\s\-+()]{7,20}$/.test(phone)
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

interface PlaceOrderInput {
  formData: {
    fullName: string; email: string; phone: string
    // La dirección es opcional aquí: se exige según el modo de entrega (ver entrega.ts)
    street?: string; exteriorNumber?: string; interiorNumber?: string
    colonia?: string; cp?: string; referencias?: string
    ciudad?: string; estado?: string
    deliveryMode: string
    paymentMethod: string; notes?: string
  }
  items: Pick<CartItem, 'variantId' | 'quantity' | 'isSubscription'>[]
  couponId: string | null
}

// urlPago: a dónde mandar al cliente para pagar en línea.
// avisoPago: el pedido se creó pero el cobro en línea no se pudo abrir.
type PlaceOrderResult =
  | { orderNumber: string; urlPago?: string; avisoPago?: string; error?: undefined }
  | { error: string; orderNumber?: undefined }

const AVISO_COBRO_FALLIDO =
  marca('No pudimos abrir el pago en línea. Tu pedido quedó registrado y te contactaremos para completar el pago.')

// Mensaje genérico para errores internos (el detalle va al log del servidor)
const GENERIC_ERROR = marca('No pudimos procesar tu pedido. Intenta de nuevo en unos minutos.')

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const traductor = await leerTraductor()
  const { t } = traductor
  // --- Usuario: se obtiene de la sesión (cookie), nunca del navegador ---
  const authClient = await createClient()
  const { data: { user } } = await authClient.auth.getUser()

  const db = createServiceClient()

  // --- Validación del formulario ---
  const fullName = sanitize(input.formData.fullName)
  const email    = sanitize(input.formData.email)
  const phone    = sanitize(input.formData.phone, 20)
  const street   = sanitize(input.formData.street)
  const extNum   = sanitize(input.formData.exteriorNumber, 20)
  const intNum   = input.formData.interiorNumber ? sanitize(input.formData.interiorNumber, 20) : null
  const colonia  = sanitize(input.formData.colonia)
  const cp       = sanitize(input.formData.cp, 10)
  const ciudad   = sanitize(input.formData.ciudad, 120)
  const estado   = sanitize(input.formData.estado, 120)
  const refs     = input.formData.referencias ? sanitize(input.formData.referencias, 500) : null
  const notes    = input.formData.notes ? sanitize(input.formData.notes, MAX_NOTES) : null
  const paymentPedido = sanitize(input.formData.paymentMethod, 20)

  if (!fullName || fullName.length < 2) return { error: t('Nombre inválido.') }
  if (!validateEmail(email))            return { error: t('Correo inválido.') }
  if (!validatePhone(phone))            return { error: t('Teléfono inválido.') }
  if (!Array.isArray(input.items) || input.items.length === 0) return { error: t('El carrito está vacío.') }
  if (input.items.length > 50)          return { error: t('Demasiados productos en el carrito.') }
  if (input.items.some(i => !UUID_RE.test(String(i.variantId)))) return { error: t('Uno o más productos no están disponibles.') }

  // --- Forma de pago: en línea (si hay proveedor activo) o "te contactamos" ---
  const pagoEnLinea = paymentPedido === PAGO_EN_LINEA
  const proveedor = pagoEnLinea ? proveedorActivo() : null
  if (pagoEnLinea && !proveedor) {
    return { error: t('El pago en línea no está disponible en este momento. Elige otra forma de pago.') }
  }
  const payment: PaymentMethod | null = proveedor
    ? proveedor.nombre
    : (ALLOWED_PAYMENT_METHODS as string[]).includes(paymentPedido) ? paymentPedido as PaymentMethod : null
  if (!payment) return { error: t('Método de pago inválido.') }

  // --- Entrega: modo, costo y dirección (todo validado aquí, nunca en el navegador) ---
  const { data: filaEnvio } = await db
    .from('app_config')
    .select('value')
    .eq('key', 'shipping_flat_cents')
    .maybeSingle()
  const entrega = resolverEntrega(
    sanitize(input.formData.deliveryMode, 20),
    siteConfig.entrega.modos,
    costoEnvioCents(filaEnvio?.value, siteConfig.entrega.costoEnvioVariable),
    traductor,
  )
  if (!entrega.ok) return { error: entrega.error }

  const problema = problemaDireccion(entrega.modo, { calle: street, numeroExterior: extNum, colonia, cp, ciudad, estado }, traductor)
  if (problema) return { error: problema }

  // Zonas: la colonia tiene que estar dada de alta y activa en el panel
  if (entrega.pideZona) {
    const { data: zone } = await db
      .from('delivery_zones')
      .select('id')
      .eq('colonia', colonia)
      .eq('is_active', true)
      .maybeSingle()

    if (!zone) return { error: t('Lo sentimos, todavía no entregamos en esa zona.') }
  }

  // --- Precios y stock desde la BD ---
  const variantIds = Array.from(new Set(input.items.map(i => i.variantId)))

  const { data: variants, error: variantsError } = await db
    .from('product_variants')
    .select('id, name, price_cents, is_active, products(name, accent_hex, is_active), inventory(quantity)')
    .in('id', variantIds)

  if (variantsError) {
    console.error('[checkout] error leyendo variantes', variantsError)
    return { error: t(GENERIC_ERROR) }
  }
  if (!variants || variants.length !== variantIds.length) {
    return { error: t('Uno o más productos no están disponibles.') }
  }

  const variantMap = new Map(variants.map(v => [v.id, v]))

  // Suma cantidades por variante (la misma variante puede venir en dos líneas)
  const qtyByVariant = new Map<string, number>()
  for (const item of input.items) {
    const qty = Math.min(Math.max(1, Math.floor(Number(item.quantity) || 1)), 99)
    qtyByVariant.set(item.variantId, (qtyByVariant.get(item.variantId) ?? 0) + qty)
  }

  let subtotalCents = 0
  const orderItemsPayload: Omit<Database['public']['Tables']['order_items']['Insert'], 'order_id'>[] = []
  const slackItems: { name: string; quantity: number }[] = []

  for (const [variantId, qty] of Array.from(qtyByVariant.entries())) {
    const v = variantMap.get(variantId)!
    const product = v.products
    if (!v.is_active || !product?.is_active) {
      return { error: t('"{producto}" ya no está disponible.', { producto: product?.name ?? v.name }) }
    }

    // Stock: siempre se revisa. Sin fila de inventario = sin existencias.
    // (El descuento real del stock lo hace el trigger al confirmar el pedido.)
    const stock = v.inventory?.quantity ?? 0
    if (stock < qty) {
      return { error: t('"{producto}" no tiene suficientes existencias (disponibles: {n}).', { producto: product.name, n: stock }) }
    }

    // TODO(suscripciones): mientras siteConfig.features.subscriptions sea false,
    // todo se cobra a precio normal aunque el carrito diga "suscripción".
    // Para activarlo hay que crear la fila en `subscriptions` aquí y calcular
    // el descuento desde app_config (nunca desde el navegador).
    const unitPrice = v.price_cents
    const lineTotal = unitPrice * qty
    subtotalCents += lineTotal

    const snapshot: Json = {
      product_name:    product.name,
      variant_name:    v.name,
      accent_hex:      product.accent_hex,
      is_subscription: false,
    }
    orderItemsPayload.push({
      variant_id:        variantId,
      quantity:          qty,
      unit_price_cents:  unitPrice,
      total_price_cents: lineTotal,
      product_snapshot:  snapshot,
    })
    slackItems.push({ name: `${product.name} — ${v.name}`, quantity: qty })
  }

  // --- Cupón (validado en el servidor con las mismas reglas que la vista previa) ---
  let discountCents = 0
  let verifiedCouponId: string | null = null

  if (input.couponId) {
    const couponId = sanitize(input.couponId, 36)
    if (!UUID_RE.test(couponId)) return { error: t('Cupón no válido.') }

    const { data: coupon } = await db.from('coupons').select('*').eq('id', couponId).maybeSingle()
    if (!coupon) return { error: t('Cupón no válido.') }
    const problem = couponProblem(coupon, subtotalCents, new Date(), traductor)
    if (problem) return { error: problem }

    discountCents = couponDiscountCents(coupon, subtotalCents)
    verifiedCouponId = coupon.id
  }

  // El envío se suma después del descuento (el cupón no descuenta el envío)
  const shippingCents = entrega.costoCents
  const totalCents = totalConEnvio(subtotalCents, discountCents, shippingCents)

  // --- Si hay sesión, nos aseguramos de que exista su fila en customers ---
  if (user) {
    const { error: customerError } = await db
      .from('customers')
      .upsert({ id: user.id, email: user.email ?? email, full_name: fullName, phone },
              { onConflict: 'id', ignoreDuplicates: true })
    if (customerError) {
      console.error('[checkout] error creando customer', customerError)
      return { error: t(GENERIC_ERROR) }
    }
  }

  // --- Número de pedido (secuencia en la BD) ---
  const { data: orderNumber, error: numberError } = await db.rpc('generate_order_number')
  if (numberError || !orderNumber) {
    console.error('[checkout] error generando número de pedido', numberError)
    return { error: t(GENERIC_ERROR) }
  }

  // --- Dirección (no aplica cuando el cliente recoge en tienda) ---
  let addressId: string | null = null
  if (entrega.pideDireccion) {
    const { data: address, error: addrError } = await db
      .from('addresses')
      .insert({
        customer_id:      user?.id ?? null,
        guest_session_id: user ? null : crypto.randomUUID(),
        full_name:        fullName,
        phone,
        street,
        exterior_number:  extNum,
        interior_number:  intNum,
        colonia,
        cp,
        // Ciudad y estado solo se piden en envío nacional; en zonas se usan
        // los valores por defecto de la tabla.
        ...(entrega.modo === 'envio' ? { ciudad, estado } : {}),
        referencias:      refs,
      })
      .select('id')
      .single()

    if (addrError || !address) {
      console.error('[checkout] error guardando dirección', addrError)
      return { error: t(GENERIC_ERROR) }
    }
    addressId = address.id
  }

  // --- Pedido ---
  const { data: order, error: orderError } = await db
    .from('orders')
    .insert({
      order_number:   orderNumber,
      customer_id:    user?.id ?? null,
      guest_email:    user ? null : email,
      guest_name:     user ? null : fullName,
      guest_phone:    user ? null : phone,
      address_id:     addressId,
      payment_method: payment,
      subtotal_cents: subtotalCents,
      discount_cents: discountCents,
      shipping_cents: shippingCents,
      delivery_mode:  entrega.modo,
      total_cents:    totalCents,
      coupon_id:      verifiedCouponId,
      notes,
      status:         'pending',
      payment_status: 'pending',
    })
    .select('id')
    .single()

  if (orderError || !order) {
    console.error('[checkout] error creando pedido', orderError)
    return { error: t(GENERIC_ERROR) }
  }

  // Si algo falla después de crear el pedido, lo borramos (sus ítems se
  // borran en cascada) para no dejar pedidos a medias.
  const orderId = order.id
  async function rollback(reason: string, detail: unknown) {
    console.error(`[checkout] ${reason}`, detail)
    await db.from('orders').delete().eq('id', orderId)
  }

  // --- Ítems ---
  const { error: itemsError } = await db
    .from('order_items')
    .insert(orderItemsPayload.map(item => ({ ...item, order_id: orderId })))

  if (itemsError) {
    await rollback('error guardando ítems', itemsError)
    return { error: t(GENERIC_ERROR) }
  }

  // --- Cupón: incremento atómico (falla si se agotó mientras tanto) ---
  if (verifiedCouponId) {
    const { data: claimed, error: couponError } = await db.rpc('increment_coupon_uses', { p_coupon_id: verifiedCouponId })
    if (couponError || !claimed) {
      await rollback('no se pudo aplicar el cupón', couponError)
      return { error: t('El cupón ya no está disponible. Quítalo e intenta de nuevo.') }
    }
  }

  // --- Aviso a Slack (solo si SLACK_WEBHOOK_URL está configurado) ---
  await notifySlack({
    orderNumber,
    customerName: fullName,
    totalCents,
    items: slackItems,
    paymentMethod: payment,
  })

  // --- Pago en línea (opcional) ---
  // Si algo falla aquí, el pedido NO se borra: queda pendiente y la tienda
  // contacta al cliente, igual que sin pago en línea.
  if (proveedor) {
    if (totalCents === 0) return { orderNumber }   // nada que cobrar (cupón del 100 %)

    const sitio = urlSitio()!   // proveedorActivo() ya revisó que exista
    const numero = encodeURIComponent(orderNumber)
    try {
      const cobro = await proveedor.crearCobro({
        montoCentavos: totalCents,
        moneda:        monedaPagos(),
        concepto:      t('Pedido {numero} · {tienda}', { numero: orderNumber, tienda: siteConfig.name }),
        referencia:    orderId,
        urlExito:      `${sitio}/pago/gracias?pedido=${numero}`,
        urlCancelar:   `${sitio}/pago/cancelado?pedido=${numero}`,
        correo:        email,
      })

      // Guardamos el id del cobro para poder buscarlo en el proveedor
      const { error: idError } = await db
        .from('orders')
        .update({ payment_provider_id: cobro.idExterno })
        .eq('id', orderId)
      if (idError) console.error('[checkout] no se pudo guardar el id del cobro', idError)

      return { orderNumber, urlPago: cobro.url }
    } catch (err) {
      console.error(`[checkout] no se pudo crear el cobro con ${proveedor.nombre}`, err)
      return { orderNumber, avisoPago: t(AVISO_COBRO_FALLIDO) }
    }
  }

  return { orderNumber }
}
