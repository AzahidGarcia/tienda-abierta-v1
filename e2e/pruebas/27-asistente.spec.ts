// Asistente de IA del panel, con el proveedor "demo" (responde un texto fijo
// sin llamar a ningún modelo). En CI el panel arranca con ASISTENTE_PROVEEDOR=demo.
import { test, expect } from '@playwright/test'
import { PANEL, SESION_PANEL, vigilarErrores, sinDesbordeHorizontal, soloEscritorioChromium } from './ayuda'

test.describe('con sesión del panel', () => {
  test.use({ storageState: SESION_PANEL })

  test('abrir, preguntar, ver la respuesta demo y cerrar', async ({ page }) => {
    const revisar = vigilarErrores(page)
    await page.goto(`${PANEL}/orders`)
    await page.waitForLoadState('networkidle')

    await page.getByRole('button', { name: 'Asistente', exact: true }).click()
    const panel = page.getByTestId('asistente-panel')
    await expect(panel).toBeVisible()
    await expect(panel.getByText(/No escribas datos personales de clientes/)).toBeVisible()
    await sinDesbordeHorizontal(page)

    // Conversación vacía: hay preguntas de ejemplo
    await expect(panel.getByRole('button', { name: '¿Cómo cambio el estado de un pedido?' })).toBeVisible()

    await panel.getByLabel('Escribe tu pregunta').fill('¿Qué significa Pendiente?')
    await panel.getByRole('button', { name: 'Enviar' }).click()
    await expect(panel.getByText(/Respuesta de prueba \(modo demo\)/)).toBeVisible()
    await expect(panel.getByText(/Tu pregunta fue: «¿Qué significa Pendiente\?»/)).toBeVisible()

    await panel.getByRole('button', { name: 'Cerrar asistente' }).click()
    await expect(panel).toBeHidden()
    await expect(page.getByRole('button', { name: 'Asistente', exact: true })).toBeVisible()
    revisar()
  })

  test('una pregunta de ejemplo se envía con un clic', async ({ page }, info) => {
    test.skip(!soloEscritorioChromium(info), 'basta en un proyecto')
    await page.goto(`${PANEL}/`)
    await page.waitForLoadState('networkidle')
    await page.getByRole('button', { name: 'Asistente', exact: true }).click()
    const panel = page.getByTestId('asistente-panel')
    await panel.getByRole('button', { name: '¿Qué significa «Pendiente»?' }).click()
    await expect(panel.getByText(/Respuesta de prueba/)).toBeVisible()
  })

  test('la API rechaza mensajes inválidos', async ({ page }, info) => {
    test.skip(!soloEscritorioChromium(info), 'basta en un proyecto')
    await page.goto(`${PANEL}/`)
    const vacio = await page.request.post(`${PANEL}/api/asistente`, { data: { mensajes: [] } })
    expect(vacio.status()).toBe(400)
    const largo = await page.request.post(`${PANEL}/api/asistente`, {
      data: { mensajes: [{ rol: 'usuario', texto: 'x'.repeat(2001) }] },
    })
    expect(largo.status()).toBe(400)
    const bien = await page.request.post(`${PANEL}/api/asistente`, {
      data: { mensajes: [{ rol: 'usuario', texto: 'hola' }], ruta: '/' },
    })
    expect(bien.status()).toBe(200)
    expect((await bien.json()).respuesta).toMatch(/modo demo/)
  })
})

test('sin sesión la API del asistente responde 401', async ({ playwright }, info) => {
  test.skip(!soloEscritorioChromium(info), 'basta en un proyecto')
  // Contexto nuevo, sin cookies de sesión
  const api = await playwright.request.newContext()
  const res = await api.post(`${PANEL}/api/asistente`, {
    data: { mensajes: [{ rol: 'usuario', texto: 'hola' }] },
    maxRedirects: 0,
  })
  expect([401, 403]).toContain(res.status())
  await api.dispose()
})
