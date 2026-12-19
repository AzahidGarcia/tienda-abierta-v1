// Capturas de la instalación guiada del panel (/instalar), sobre una base vacía.
import { test, expect } from '@playwright/test'
import { foto, PANEL } from './ayuda'

const CLAVE = process.env.CLAVE_INSTALACION ?? 'clave-de-prueba-e2e'

test('instalación guiada', async ({ page }, info) => {
  await page.goto(`${PANEL}/instalar`)
  await expect(page.getByText('Variables de Supabase', { exact: true })).toBeVisible()
  await foto(page, info, 'instalar-1-revision', { completa: true })

  await page.getByLabel('Clave de instalación').fill(CLAVE)
  await page.getByLabel('Tu nombre').fill('Mariana Ríos')
  await page.getByLabel(/Correo \(con este entras/).fill('mariana@example.org')
  await page.getByLabel(/Contraseña \(12 caracteres/).fill('una-clave-larga-de-ejemplo')
  await page.getByRole('button', { name: 'Crear cuenta de administración' }).scrollIntoViewIfNeeded()
  await foto(page, info, 'instalar-2-formulario')

  await page.getByRole('button', { name: 'Crear cuenta de administración' }).click()
  await expect(page.getByText('Cuenta de administración creada.', { exact: true })).toBeVisible()
  await foto(page, info, 'instalar-3-listo')
})
