// Instalación guiada del panel (/instalar) sobre una base SIN datos de ejemplo.
import { test, expect } from '@playwright/test'
import { PANEL, vigilarErrores, entrarAlPanel } from './ayuda'

const CLAVE = process.env.CLAVE_INSTALACION ?? 'clave-de-prueba-e2e'

test('la primera cuenta de administración se crea desde /instalar', async ({ page, browser }) => {
  const revisar = vigilarErrores(page)
  await page.goto(`${PANEL}/instalar`)
  await expect(page.getByText('Variables de Supabase', { exact: true })).toBeVisible()
  await expect(page.getByText('Todas las tablas están creadas.', { exact: true })).toBeVisible()

  await page.getByLabel('Clave de instalación').fill('clave-equivocada')
  await page.getByLabel('Tu nombre').fill('Admin E2E')
  await page.getByLabel(/Correo \(con este entras/).fill('admin-e2e@example.org')
  await page.getByLabel(/Contraseña \(12 caracteres/).fill('una-clave-larga-de-prueba')
  await page.getByRole('button', { name: 'Crear cuenta de administración' }).click()
  await expect(page.getByText(/no coincide/)).toBeVisible()

  await page.getByLabel('Clave de instalación').fill(CLAVE)
  await page.getByRole('button', { name: 'Crear cuenta de administración' }).click()
  await expect(page.getByText('Cuenta de administración creada.', { exact: true })).toBeVisible()

  await entrarAlPanel(page, 'admin-e2e@example.org', 'una-clave-larga-de-prueba')
  await expect(page.getByRole('link', { name: 'Pedidos' }).first()).toBeAttached()
  revisar()

  const anonimo = await browser.newContext()
  const otra = await anonimo.newPage()
  await otra.goto(`${PANEL}/instalar`)
  await expect(otra.getByRole('button', { name: 'Crear cuenta de administración' })).toHaveCount(0)
  await anonimo.close()
})
