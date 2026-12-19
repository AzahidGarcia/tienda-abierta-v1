// Editor de apariencia (Panel → Apariencia) y su efecto en la tienda.
import { test, expect } from '@playwright/test'
import { PANEL, SESION_PANEL, vigilarErrores, sinDesbordeHorizontal, soloEscritorioChromium, rest } from './ayuda'

test.use({ storageState: SESION_PANEL })

test('el editor carga, la vista previa cambia con un tema y avisa si un color se lee mal', async ({ page }) => {
  const revisar = vigilarErrores(page)
  await page.goto(`${PANEL}/apariencia`)
  await expect(page.getByRole('heading', { name: 'Apariencia', level: 1 })).toBeVisible()
  await sinDesbordeHorizontal(page)

  const vista = page.getByTestId('vista-previa')
  // Grafito usa el acento #2F5BD3 → "47 91 211"
  await page.getByRole('button', { name: /^Grafito/ }).click()
  await expect(page.getByRole('button', { name: /^Grafito/ })).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => vista.evaluate(el => el.style.getPropertyValue('--color-accent'))).toBe('47 91 211')

  // Un texto claro sobre fondo claro muestra el aviso de legibilidad
  await page.getByLabel('Texto', { exact: true }).fill('#EEEEEE')
  await expect(page.getByText(/El texto se lee poco sobre el fondo/)).toBeVisible()

  // Ocultar una sección la quita de la vista previa; Deshacer la regresa
  await page.getByLabel('Mostrar Categorías').uncheck()
  await expect(vista.getByText('Explora por categoría')).toHaveCount(0)
  await page.getByRole('button', { name: 'Deshacer cambios' }).click()
  await expect(vista.getByText('Explora por categoría')).toBeVisible()
  revisar()
})

test('guardar un tema cambia la tienda y el orden de la portada', async ({ page }, info) => {
  test.skip(!soloEscritorioChromium(info), 'cambia datos: solo en un proyecto')
  const revisar = vigilarErrores(page)
  try {
    await page.goto(`${PANEL}/apariencia`)
    await page.getByRole('button', { name: /^Bosque/ }).click()
    await page.getByLabel('Mostrar Categorías').uncheck()
    await page.getByRole('button', { name: 'Subir Productos' }).click()
    await page.getByRole('button', { name: 'Guardar cambios' }).click()
    await expect(page.getByText(/Apariencia guardada/)).toBeVisible()

    // En la base quedó validado
    const [fila] = await rest('app_config?key=eq.apariencia&select=value')
    expect(fila.value.tema).toBe('bosque')
    expect(fila.value.portada.map((s: { id: string }) => s.id)).toEqual(['hero', 'productos', 'categorias', 'nosotros'])

    // La tienda guarda la apariencia 10 segundos: se recarga hasta ver el cambio
    await expect.poll(async () => {
      await page.goto('/')
      return page.locator('[data-seccion]').evaluateAll(els => els.map(e => e.getAttribute('data-seccion')))
    }, { timeout: 40_000, intervals: [3_000] }).toEqual(['hero', 'productos', 'nosotros'])
    const acento = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim())
    expect(acento).toBe('63 107 79')
    revisar()
  } finally {
    // Regresa la tienda al tema por defecto para las demás pruebas
    await rest('app_config?key=eq.apariencia', { method: 'DELETE' })
  }
})

test('la apariencia no se guarda con colores inválidos', async ({ page }, info) => {
  test.skip(!soloEscritorioChromium(info), 'basta en un proyecto')
  await page.goto(`${PANEL}/apariencia`)
  await page.getByLabel('Acento', { exact: true }).fill('rojo')
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(page.getByText(/Revisa los colores/)).toBeVisible()
  expect(await rest('app_config?key=eq.apariencia&select=value')).toEqual([])
})
