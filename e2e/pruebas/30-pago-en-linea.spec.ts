// Pago en línea SIMULADO: sin cuenta real de Stripe. Se crea un pedido y se
// manda a la tienda un aviso firmado igual que Stripe (secreto de prueba
// del CI): se prueba de verdad la firma, el monto y la idempotencia.
import { test, expect } from '@playwright/test'
import { createHmac } from 'node:crypto'
import { rest, soloEscritorioChromium, llenarCarrito } from './ayuda'

const SECRETO = process.env.STRIPE_WEBHOOK_SECRET ?? ''

function firmar(cuerpo: string) {
  const t = Math.floor(Date.now() / 1000)
  return `t=${t},v1=${createHmac('sha256', SECRETO).update(`${t}.${cuerpo}`).digest('hex')}`
}

function evento(idPedido: string, centavos: number, idSesion: string) {
  return JSON.stringify({
    id: `evt_${idSesion}`, type: 'checkout.session.completed',
    data: { object: { object: 'checkout.session', id: idSesion, client_reference_id: idPedido, payment_status: 'paid', amount_total: centavos, currency: 'mxn' } },
  })
}

test('un aviso firmado marca el pedido como pagado', async ({ page, request }, info) => {
  test.skip(!soloEscritorioChromium(info), 'cambia datos: solo en un proyecto')
  test.skip(!SECRETO, 'falta STRIPE_WEBHOOK_SECRET de prueba')

  // Pedido real hecho en la tienda
  await llenarCarrito(page)
  await page.getByLabel('Nombre completo').fill('Cliente Pago')
  await page.getByLabel('Correo electrónico').fill('pago-en-linea@example.org')
  await page.getByLabel('Teléfono').fill('5512345678')
  await page.getByText('Recoger en tienda', { exact: true }).click()
  await page.getByText('SPEI', { exact: true }).click()
  await page.getByRole('button', { name: / · / }).click()
  await expect(page.getByText(/quedó registrado/)).toBeVisible()
  const [pedido] = await rest('orders?guest_email=eq.pago-en-linea@example.org&select=id,total_cents&order=created_at.desc&limit=1')
  // El pedido se hizo con SPEI para no llamar a Stripe de verdad; lo marcamos
  // como "se paga con Stripe", que es lo que el aviso exige.
  await rest(`orders?id=eq.${pedido.id}`, { method: 'PATCH', body: JSON.stringify({ payment_method: 'stripe' }) })

  // Monto distinto: no se marca pagado
  const otro = evento(pedido.id, pedido.total_cents + 1, 'cs_monto_mal')
  const r1 = await request.post('/api/pagos-en-linea/aviso', { data: otro, headers: { 'stripe-signature': firmar(otro), 'content-type': 'application/json' } })
  expect(r1.status()).toBeLessThan(500)
  expect((await rest(`orders?id=eq.${pedido.id}&select=payment_status`))[0].payment_status).toBe('pending')

  // Firma inválida: 400
  const bueno = evento(pedido.id, pedido.total_cents, 'cs_bueno')
  const r2 = await request.post('/api/pagos-en-linea/aviso', { data: bueno, headers: { 'stripe-signature': 't=1,v1=00', 'content-type': 'application/json' } })
  expect(r2.status()).toBe(400)

  // Firma y monto correctos: pagado (y repetir el aviso no cambia nada)
  for (let i = 0; i < 2; i++) {
    const r = await request.post('/api/pagos-en-linea/aviso', { data: bueno, headers: { 'stripe-signature': firmar(bueno), 'content-type': 'application/json' } })
    expect(r.status(), await r.text()).toBe(200)
  }
  const [despues] = await rest(`orders?id=eq.${pedido.id}&select=payment_status,status`)
  expect(despues.payment_status).toBe('paid')
  expect(despues.status).toBe('pending')   // el estado lo cambia el equipo desde el panel
})
