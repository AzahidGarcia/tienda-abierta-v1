// Panel del equipo: cada pantalla carga sin errores ni desborde, el menú
// se abre en celular y un pedido avanza de estado.
import { test, expect } from '@playwright/test'
import { PANEL, SESION_PANEL, vigilarErrores, sinDesbordeHorizontal, esAngosta, soloEscritorioChromium, rest } from './ayuda'

test.use({ storageState: SESION_PANEL })

const PANTALLAS = ['/', '/orders', '/products', '/products/new', '/inventory', '/customers', '/coupons', '/coupons/new', '/content', '/settings', '/apariencia', '/instalar']

for (const ruta of PANTALLAS) {
  test(`pantalla del panel ${ruta}`, async ({ page }) => {
    const revisar = vigilarErrores(page)
    const res = await page.goto(`${PANEL}${ruta}`)
    expect(res?.status(), `estado HTTP de ${ruta}`).toBeLessThan(400)
    await expect(page).not.toHaveURL(/\/login/)
    await page.waitForLoadState('networkidle')
    await sinDesbordeHorizontal(page)
    revisar()
  })
}

test('en celular el menú del panel se abre y navega', async ({ page }) => {
  test.skip(!esAngosta(page), 'solo en pantallas angostas')
  await page.goto(`${PANEL}/`)
  await page.getByRole('button', { name: 'Abrir menú' }).click()
  await page.getByRole('link', { name: 'Pedidos', exact: true }).filter({ visible: true }).first().click()
  await expect(page).toHaveURL(/\/orders/)
})

test('detalle de un pedido y cambio de estado', async ({ page }, info) => {
  test.skip(!soloEscritorioChromium(info), 'cambia datos: solo en un proyecto')
  const [pedido] = await rest('orders?status=eq.pending&select=id&order=created_at.desc&limit=1')
  test.skip(!pedido, 'no hay pedidos pendientes')
  const revisar = vigilarErrores(page)
  await page.goto(`${PANEL}/orders/${pedido.id}`)
  await page.getByLabel('Estado del pedido').selectOption('confirmed')
  await expect.poll(async () => (await rest(`orders?id=eq.${pedido.id}&select=status`))[0].status).toBe('confirmed')
  revisar()
})
