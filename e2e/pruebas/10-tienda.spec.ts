// Tienda pública: catálogo, ficha, carrito y checkout en cada pantalla.
import { test, expect } from '@playwright/test'
import { vigilarErrores, sinDesbordeHorizontal, llenarCarrito, esAngosta, soloEscritorioChromium, rest } from './ayuda'

const PAGINAS = ['/', '/products', '/account/login', '/account/recuperar', '/aviso-de-privacidad', '/pago/gracias', '/pago/cancelado']

for (const ruta of PAGINAS) {
  test(`página ${ruta}`, async ({ page }) => {
    const revisar = vigilarErrores(page)
    const res = await page.goto(ruta)
    expect(res?.status(), `estado HTTP de ${ruta}`).toBeLessThan(400)
    await page.waitForLoadState('networkidle')
    await sinDesbordeHorizontal(page)
    revisar()
  })
}

test('la portada muestra sus secciones en el orden del tema por defecto', async ({ page }) => {
  await page.goto('/')
  const secciones = await page.locator('[data-seccion]').evaluateAll(els => els.map(e => e.getAttribute('data-seccion')))
  expect(secciones).toEqual(['hero', 'categorias', 'productos', 'nosotros'])
})

test('ficha de producto y carrito', async ({ page }) => {
  const revisar = vigilarErrores(page)
  await page.goto('/products')
  await page.locator('a[href^="/products/"]').first().click()
  await expect(page).toHaveURL(/\/products\/.+/)
  await sinDesbordeHorizontal(page)
  await page.getByRole('button', { name: 'Agregar al carrito' }).click()
  // Al agregar, el carrito se abre solo y el contador del encabezado sube
  await expect(page.getByRole('button', { name: /Carrito, [1-9]/ })).toBeAttached()
  await expect(page.getByRole('link', { name: 'Ir al checkout' })).toBeVisible()
  revisar()
})

test('el menú de la tienda se abre en celular', async ({ page }) => {
  test.skip(!esAngosta(page), 'solo en pantallas angostas')
  await page.goto('/')
  await page.getByRole('button', { name: 'Menú' }).click()
  await expect(page.getByRole('link', { name: 'Productos', exact: true }).filter({ visible: true }).first()).toBeVisible()
})

test('hacer un pedido para recoger en tienda', async ({ page }, info) => {
  const revisar = vigilarErrores(page)
  await llenarCarrito(page)
  await sinDesbordeHorizontal(page)
  await page.getByLabel('Nombre completo').fill('Cliente de Prueba')
  await page.getByLabel('Correo electrónico').fill(`prueba-${info.project.name}@example.org`)
  await page.getByLabel('Teléfono').fill('5512345678')
  await page.getByText('Recoger en tienda', { exact: true }).click()
  await page.getByText('SPEI', { exact: true }).click()
  await page.getByRole('button', { name: / · / }).click()
  await expect(page.getByText(/quedó registrado/)).toBeVisible()
  revisar()
})

test('hacer un pedido con entrega a domicilio en una zona', async ({ page }, info) => {
  test.skip(!soloEscritorioChromium(info) && info.project.name !== 'celular-iphone', 'dos pantallas bastan')
  await llenarCarrito(page)
  await page.getByLabel('Nombre completo').fill('Cliente Domicilio')
  await page.getByLabel('Correo electrónico').fill(`domicilio-${info.project.name}@example.org`)
  await page.getByLabel('Teléfono').fill('5512345678')
  await page.getByText('Entrega a domicilio', { exact: true }).click()
  await page.getByLabel('Calle').fill('Calle de Prueba')
  await page.getByLabel('Número exterior').fill('10')
  await page.getByLabel('Zona de entrega').selectOption('Zona Centro')
  await page.getByLabel('Código postal').fill('01000')
  await page.getByText('SPEI', { exact: true }).click()
  await page.getByRole('button', { name: / · / }).click()
  await expect(page.getByText(/quedó registrado/)).toBeVisible()
  const [pedido] = await rest(`orders?guest_email=eq.domicilio-${info.project.name}@example.org&select=delivery_mode,status&order=created_at.desc&limit=1`)
  expect(pedido.delivery_mode).toBe('zonas')
  expect(pedido.status).toBe('pending')
})

test('el pago en línea aparece como opción en el checkout', async ({ page }) => {
  await llenarCarrito(page)
  await expect(page.getByText('Pagar en línea ahora', { exact: true })).toBeVisible()
})

test('una cuenta de cliente entra y ve sus pedidos', async ({ page }, info) => {
  test.skip(!soloEscritorioChromium(info) && info.project.name !== 'celular-android', 'dos pantallas bastan')
  await page.goto('/account/login')
  await page.getByLabel('Correo electrónico').fill('ana@example.org')
  await page.getByLabel('Contraseña').fill('dev-password-123')
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await page.waitForURL((u) => !u.pathname.startsWith('/account/login'))
  await page.goto('/account/orders')
  await expect(page).toHaveURL(/\/account\/orders/)
  await sinDesbordeHorizontal(page)
})
