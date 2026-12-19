import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { proveedorActivo, monedaPagos, FirmaInvalidaError } from '@/lib/pagos-en-linea/tipos'

// ============================================================
// Aviso de pago (webhook) de Stripe o Mercado Pago.
// URL que se pega en el proveedor: <url-de-tu-tienda>/api/pagos-en-linea/aviso
//
// Qué hace:
//   1. El proveedor activo lee el aviso y verifica la firma (400 si no es válida).
//   2. Busca el pedido por la referencia (el id del pedido).
//   3. Revisa que el monto cobrado sea EXACTAMENTE el total del pedido; si no,
//      NO lo marca pagado y deja una alerta en el log.
//   4. Marca payment_status = paid o failed y guarda payment_provider_id.
//      Es idempotente: si el mismo aviso llega dos veces, la segunda no cambia nada.
//
// NO cambia el estado del pedido (pending/confirmed/...): eso lo hace el
// equipo desde el panel con cambiar_estado_pedido(), que además mueve el
// inventario.
//
// Respuestas: 200 = recibido (aunque no haya nada que hacer), 400 = firma
// inválida, 404 = pago en línea apagado, 500 = error nuestro (el proveedor
// reintenta más tarde).
// ============================================================

export const dynamic = 'force-dynamic'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const recibido = () => NextResponse.json({ recibido: true })

export async function POST(req: Request) {
  const proveedor = proveedorActivo()
  if (!proveedor) return NextResponse.json({ error: 'Pago en línea desactivado' }, { status: 404 })

  // ── 1. Leer y verificar el aviso ──
  let aviso
  try {
    aviso = await proveedor.leerAviso(req)
  } catch (err) {
    if (err instanceof FirmaInvalidaError) {
      console.warn(`[pagos] aviso rechazado (${proveedor.nombre}): ${err.message}`)
      return NextResponse.json({ error: 'Firma inválida' }, { status: 400 })
    }
    console.error(`[pagos] error leyendo aviso de ${proveedor.nombre}`, err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }

  // Eventos que no nos interesan o pagos todavía en proceso
  if (!aviso || aviso.estado === 'pendiente') return recibido()

  if (!UUID_RE.test(aviso.referencia)) {
    console.warn(`[pagos] aviso con referencia desconocida (${proveedor.nombre}, cobro ${aviso.idExterno})`)
    return recibido()
  }

  // ── 2. Buscar el pedido ──
  const db = createServiceClient()
  const { data: pedido, error: errorPedido } = await db
    .from('orders')
    .select('id, order_number, total_cents, payment_status, payment_method')
    .eq('id', aviso.referencia)
    .maybeSingle()

  if (errorPedido) {
    console.error('[pagos] error buscando el pedido', errorPedido)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
  if (!pedido) {
    console.warn(`[pagos] aviso de un pedido que no existe (cobro ${aviso.idExterno})`)
    return recibido()
  }
  if (pedido.payment_method !== proveedor.nombre) {
    console.warn(`[pagos] el pedido ${pedido.order_number} no se pagaba con ${proveedor.nombre}; aviso ignorado`)
    return recibido()
  }

  // ── 3 y 4. Actualizar el estado del pago ──
  if (aviso.estado === 'pagado') {
    const monedaOk = !aviso.moneda || aviso.moneda === monedaPagos()
    if (aviso.montoCentavos !== pedido.total_cents || !monedaOk) {
      console.error(
        `[pagos] ALERTA: el pedido ${pedido.order_number} vale ${pedido.total_cents} centavos ${monedaPagos()}, ` +
        `pero ${proveedor.nombre} reporta ${aviso.montoCentavos} ${aviso.moneda ?? ''} (cobro ${aviso.idExterno}). ` +
        'NO se marcó como pagado: revísalo a mano en el proveedor.',
      )
      return recibido()
    }

    // Solo pasa a "paid" si no lo estaba (idempotente)
    const { error } = await db
      .from('orders')
      .update({ payment_status: 'paid', payment_provider_id: aviso.idExterno })
      .eq('id', pedido.id)
      .in('payment_status', ['pending', 'failed'])
    if (error) {
      console.error('[pagos] error marcando el pedido como pagado', error)
      return NextResponse.json({ error: 'Error interno' }, { status: 500 })
    }
  } else {
    // Fallido: solo si seguía pendiente (un pago confirmado no se "despaga")
    const { error } = await db
      .from('orders')
      .update({ payment_status: 'failed', payment_provider_id: aviso.idExterno })
      .eq('id', pedido.id)
      .eq('payment_status', 'pending')
    if (error) {
      console.error('[pagos] error marcando el pago como fallido', error)
      return NextResponse.json({ error: 'Error interno' }, { status: 500 })
    }
  }

  return recibido()
}
