# Pruebas de punta a punta (Playwright)

Abren la tienda y el panel en navegadores reales y prueban cada función como
lo haría una persona: instalación (`/instalar`), catálogo, ficha de producto,
carrito, checkout (recoger en tienda y entrega por zona), cuenta de cliente,
cada pantalla del panel, cambio de estado de un pedido y pago en línea
simulado.

Cada prueba corre en 6 combinaciones de navegador y pantalla: escritorio
(Chromium, Firefox y WebKit/Safari), celular Android (Pixel 7), iPhone 13 e
iPad. En todas se revisa que la página no tenga errores de JavaScript ni se
desborde a lo ancho.

**Corren solas en GitHub** (job `e2e` de `.github/workflows/ci.yml`) contra un
Supabase local con `supabase/seed.sql`. Lo que necesita cuentas reales se
simula: el pago en línea se prueba mandando a la tienda avisos firmados igual
que los de Stripe, con un secreto de prueba; no se cobra nada.

## Correrlas en tu computadora

Necesitas Node 20.9+, Docker y la CLI de Supabase.

```bash
supabase init && supabase start          # base local
# storefront/.env.local y backoffice/.env.local con las llaves de `supabase status`, más:
#   CLAVE_INSTALACION=clave-de-prueba-e2e  NEXT_PUBLIC_ENTREGA=zonas,recoger,envio
#   PAGOS_EN_LINEA=stripe  STRIPE_SECRET_KEY=sk_test_falsa  STRIPE_WEBHOOK_SECRET=whsec_prueba_e2e_1234567890
#   NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000  NEXT_PUBLIC_APP_URL=http://127.0.0.1:3001
npm run build && (npm start -w storefront -- -p 3000 &) && (npm start -w backoffice -- -p 3001 &)
cd e2e && npm install && npx playwright install
export SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SERVICE_ROLE_KEY=<service_role> STRIPE_WEBHOOK_SECRET=whsec_prueba_e2e_1234567890
npx playwright test --project=escritorio-chromium   # o sin --project para todas
```

`00-instalacion` necesita una base **sin** datos de ejemplo (crea la primera
cuenta); en CI corre antes de cargar `seed.sql`. Nunca apuntes estas pruebas a
producción: crean pedidos de prueba.

## Capturas para los manuales

`playwright.capturas.config.ts` no prueba nada: recorre la tienda y el panel y
guarda las capturas de `docs/img/` que usan los manuales. Los pasos están en el
manual técnico, sección 15. Como las pruebas, corre solo contra una base local.
