// ============================================================
// Capturas de pantalla para los manuales (docs/img/).
//
// No es una prueba: recorre la tienda y el panel con datos de ejemplo
// y guarda una imagen de cada pantalla. Cómo correrlo: e2e/README.md,
// sección "Capturas para los manuales". Solo contra una base LOCAL.
// ============================================================
import { defineConfig, devices } from '@playwright/test'

const comun = {
  baseURL: process.env.TIENDA_URL ?? 'http://127.0.0.1:3000',
  locale: 'es-MX',
  timezoneId: 'America/Mexico_City',
}

export default defineConfig({
  testDir: './capturas',
  workers: 1,
  timeout: 300_000,
  reporter: 'list',
  projects: [
    // Base SIN datos: la instalación guiada (/instalar)
    { name: 'instalacion', testMatch: /instalacion\.capturas\.ts/, use: { ...devices['Desktop Chrome'], ...comun, viewport: { width: 1280, height: 800 } } },
    // Base CON datos de ejemplo: tienda y panel
    { name: 'escritorio', testMatch: /sistema\.capturas\.ts/, use: { ...devices['Desktop Chrome'], ...comun, viewport: { width: 1280, height: 800 } } },
    { name: 'celular', testMatch: /sistema\.capturas\.ts/, use: { ...devices['iPhone 13'], ...comun, deviceScaleFactor: 2 } },
  ],
})
