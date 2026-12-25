// Selector de idioma: cambia <html lang> y los formatos, se recuerda al recargar
// y nunca cambia la moneda ni vacía el carrito.
import { test, expect } from '@playwright/test'
import { PANEL, SESION_PANEL, vigilarErrores, sinDesbordeHorizontal, llenarCarrito, soloEscritorioChromium } from './ayuda'

test('la tienda cambia de idioma, lo recuerda y conserva el carrito', async ({ page }, info) => {
  test.skip(!soloEscritorioChromium(info), 'basta en un proyecto')
  const revisar = vigilarErrores(page)
  await llenarCarrito(page)
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-MX')

  // El selector es el único <select> del pie de página
  await page.locator('footer select').selectOption('de')
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
  // Pesos escritos a la alemana: 95,00 MX$
  await expect(page.getByText(/\d,\d{2}\s(MX\$|MXN)/).first()).toBeVisible()

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
  await expect(page.getByText(/\d,\d{2}\s(MX\$|MXN)/).first()).toBeVisible()   // el carrito sigue lleno
  await sinDesbordeHorizontal(page)
  revisar()
})

test.describe('panel', () => {
  test.use({ storageState: SESION_PANEL })

  test('el panel cambia de idioma desde el menú', async ({ page }, info) => {
    test.skip(!soloEscritorioChromium(info), 'basta en un proyecto')
    const revisar = vigilarErrores(page)
    await page.goto(`${PANEL}/orders`)
    await page.waitForLoadState('networkidle')
    await page.locator('aside select').selectOption('ja')
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja')
    await page.locator('aside select').selectOption('es-MX')
    await expect(page.locator('html')).toHaveAttribute('lang', 'es-MX')
    await expect(page.getByRole('heading', { name: 'Pedidos', level: 1 })).toBeVisible()
    revisar()
  })
})
