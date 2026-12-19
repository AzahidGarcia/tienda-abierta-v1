// Funciones que comparten las pruebas.
import { expect, type Page, type TestInfo } from '@playwright/test'

export const PANEL = process.env.PANEL_URL ?? 'http://127.0.0.1:3001'
export const SESION_PANEL = '.auth/panel.json'
export const CLAVE_SEED = 'dev-password-123'

export const SUPABASE_URL = process.env.SUPABASE_URL ?? 'http://127.0.0.1:54321'
export const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''

/** Consulta la base con la llave de servicio (solo pruebas, base local). */
export async function rest(ruta: string, init: RequestInit = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${ruta}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(init.headers ?? {}),
    },
  })
  const texto = await res.text()
  if (!res.ok) throw new Error(`REST ${ruta}: ${res.status} ${texto}`)
  return texto ? JSON.parse(texto) : null
}

/** Falla la prueba si la página lanza un error de JavaScript. */
export function vigilarErrores(page: Page) {
  const errores: string[] = []
  page.on('pageerror', (e) => {
    // Firefox reporta como error un aviso interno de supabase-js: el refresco
    // automático de sesión encuentra el candado ocupado y lo salta (la propia
    // librería lo maneja). No afecta a la persona usuaria.
    if (/Navigator LockManager lock .* immediately failed/.test(e.message)) return
    errores.push(e.message)
  })
  return () => expect(errores, `errores de JavaScript en ${page.url()}`).toEqual([])
}

/** La página no debe desbordarse a lo ancho. */
export async function sinDesbordeHorizontal(page: Page) {
  const { ancho, ventana } = await page.evaluate(() => ({
    ancho: document.documentElement.scrollWidth,
    ventana: window.innerWidth,
  }))
  expect(ancho, `la página mide ${ancho}px en una ventana de ${ventana}px`).toBeLessThanOrEqual(ventana + 1)
}

export function soloEscritorioChromium(info: TestInfo) {
  return info.project.name === 'escritorio-chromium'
}

export const esAngosta = (page: Page) => (page.viewportSize()?.width ?? 1280) < 768

export async function entrarAlPanel(page: Page, correo: string, clave: string) {
  await page.goto(`${PANEL}/login`)
  // Esperar a que React tome el formulario; si no, el clic hace un envío nativo
  await page.waitForLoadState('networkidle')
  await page.getByLabel('Correo electrónico').fill(correo)
  await page.getByLabel('Contraseña').fill(clave)
  await page.getByRole('button', { name: 'Entrar al panel' }).click()
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30_000 })
}

/** Agrega al carrito el primer producto con existencias y abre el checkout. */
export async function llenarCarrito(page: Page) {
  await page.goto('/products')
  await page.locator('a[href^="/products/"]').first().click()
  await page.waitForLoadState('networkidle')
  await page.getByRole('button', { name: 'Agregar al carrito' }).click()
  await expect(page.getByRole('button', { name: /Carrito, [1-9]/ })).toBeVisible()
  await page.goto('/checkout')
  await page.waitForLoadState('networkidle')
}
