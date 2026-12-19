// Notificación de pedido nuevo a Slack.
// El webhook se lee SOLO de la variable de entorno SLACK_WEBHOOK_URL
// (nunca de la base de datos). Si no está definida, no hace nada.

import { formatCurrency } from '@tienda/shared/dinero'

interface SlackOrderPayload {
  orderNumber: string
  customerName: string
  totalCents: number
  items: { name: string; quantity: number }[]
  paymentMethod: string
}

// Escapa los caracteres especiales de Slack (&, <, >) para que el texto
// escrito por el cliente no pueda inyectar menciones ni enlaces.
export function escapeSlack(text: string): string {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

const PAYMENT_LABELS: Record<string, string> = {
  stripe: 'Tarjeta', mercadopago: 'MercadoPago', spei: 'SPEI', oxxo: 'OXXO', paypal: 'PayPal',
}

export async function notifySlack(payload: SlackOrderPayload) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL
  if (!webhookUrl) return

  const itemsText = payload.items.map(i => `• ${i.quantity}× ${escapeSlack(i.name)}`).join('\n')

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        blocks: [
          { type: 'header', text: { type: 'plain_text', text: `Nuevo pedido ${payload.orderNumber}` } },
          {
            type: 'section',
            fields: [
              { type: 'mrkdwn', text: `*Cliente:*\n${escapeSlack(payload.customerName)}` },
              { type: 'mrkdwn', text: `*Total:*\n${formatCurrency(payload.totalCents)} MXN` },
              { type: 'mrkdwn', text: `*Pago (pendiente):*\n${PAYMENT_LABELS[payload.paymentMethod] ?? escapeSlack(payload.paymentMethod)}` },
            ],
          },
          { type: 'section', text: { type: 'mrkdwn', text: `*Productos:*\n${itemsText}` } },
        ],
      }),
    })
  } catch (err) {
    console.error('[slack] no se pudo enviar la notificación', err)
  }
}
