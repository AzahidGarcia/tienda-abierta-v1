// Inicia sesión una vez en el panel con el admin de supabase/seed.sql.
import { test as setup } from '@playwright/test'
import { entrarAlPanel, SESION_PANEL, CLAVE_SEED } from './ayuda'

setup('sesión del panel', async ({ page }) => {
  await entrarAlPanel(page, 'admin@example.org', CLAVE_SEED)
  await page.context().storageState({ path: SESION_PANEL })
})
