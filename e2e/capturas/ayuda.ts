// Utilidades para tomar las capturas de los manuales.
import type { Locator, Page, TestInfo } from '@playwright/test'

export { PANEL, entrarAlPanel, CLAVE_SEED, rest } from '../pruebas/ayuda'

/**
 * Guarda una captura en docs/img/<escritorio|celular|instalacion>/<nombre>.png.
 * Espera a que la página termine de cargar y a que terminen las animaciones.
 * Con { completa: true } sale la página entera, no solo lo que cabe en pantalla.
 */
export async function foto(page: Page, info: TestInfo, nombre: string, opciones: { completa?: boolean; sinEsperarRed?: boolean } = {}) {
  if (!opciones.sinEsperarRed) await page.waitForLoadState('networkidle')
  // Animaciones de CSS al final al instante (no "none": algunas entradas parten de opacidad 0)
  await page.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important;caret-color:transparent!important}' })
  await page.evaluate(() => document.fonts.ready)
  // Las animaciones hechas con JavaScript (framer-motion) no se aceleran: se espera a que terminen
  await page.waitForTimeout(1500)
  const ruta = `../docs/img/${info.project.name}/${nombre}.png`

  if (opciones.completa) {
    // Recorre la página para que aparezcan los bloques que se animan al verse
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
        window.scrollTo(0, y)
        await new Promise(r => setTimeout(r, 120))
      }
      window.scrollTo(0, 0)
    })
    await page.waitForTimeout(800)
  }

  if (!opciones.completa) {
    await page.screenshot({ path: ruta })
    return
  }
  // El panel no desplaza la página sino una columna interna; ahí "fullPage" no sirve
  // y se agranda la ventana hasta que quepa todo el contenido.
  const ventana = page.viewportSize()!
  const altoInterno = await page.evaluate(() => {
    if (document.documentElement.scrollHeight > window.innerHeight + 1) return 0
    let alto = 0
    for (const el of Array.from(document.querySelectorAll<HTMLElement>('*'))) {
      const estilo = getComputedStyle(el)
      if (/(auto|scroll)/.test(estilo.overflowY) && el.scrollHeight > el.clientHeight + 1) {
        alto = Math.max(alto, el.getBoundingClientRect().top + el.scrollHeight)
      }
    }
    return Math.ceil(alto)
  })
  if (altoInterno > ventana.height) {
    await page.setViewportSize({ width: ventana.width, height: Math.min(altoInterno + 24, 5000) })
    await page.waitForTimeout(500)
    await page.screenshot({ path: ruta })
    await page.setViewportSize(ventana)
  } else {
    await page.screenshot({ path: ruta, fullPage: true })
  }
}

/** Desplaza la página para que el elemento quede al centro de la pantalla. */
export async function centrar(elemento: Locator) {
  await elemento.evaluate((el) => el.scrollIntoView({ block: 'center' }))
}

export const esCelular = (info: TestInfo) => info.project.name === 'celular'
