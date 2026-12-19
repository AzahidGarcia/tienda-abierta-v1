-- ============================================================
-- 006: Tienda para cualquier nicho, modos de entrega y pago en línea.
--
-- 1. product_type_enum gana el valor 'simple' (producto normal) para tiendas
--    que no venden jugos. 'shot', 'juice' y 'bundle' se quedan: no se borra
--    ni se cambia ningún dato existente.
--    Ojo: Postgres no deja USAR un valor nuevo de un enum en la misma
--    transacción en que se agrega. Por eso ninguna migración ni seed.sql usa
--    'simple'; la app lo manda al crear productos.
-- 2. orders.delivery_mode: cómo recibe el cliente su pedido
--    (zonas | recoger | envio). Los pedidos viejos quedan como 'zonas'.
-- 3. orders.shipping_cents: costo del envío, YA INCLUIDO en total_cents.
-- 4. app_config.shipping_flat_cents (opcional): costo fijo del envío nacional.
--    Es público (el checkout lo muestra), por eso entra a la lista de claves
--    que el público puede leer. No se inserta aquí: si no existe, la tienda
--    usa la variable NEXT_PUBLIC_COSTO_ENVIO.
-- 5. Textos de portada de ejemplo que hablaban de jugos: si nadie los
--    cambió, se vacían para que la tienda use el eslogan del nicho.
--
-- El pago en línea no necesita columnas nuevas: usa payment_method
-- ('stripe' | 'mercadopago'), payment_status y payment_provider_id, que ya
-- existían desde la migración 001.
-- ============================================================

-- ── 1. Tipo de producto genérico ──────────────────────────────
ALTER TYPE product_type_enum ADD VALUE IF NOT EXISTS 'simple';


-- ── 2 y 3. Modo de entrega y costo de envío en el pedido ──────
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS delivery_mode TEXT NOT NULL DEFAULT 'zonas',
  ADD COLUMN IF NOT EXISTS shipping_cents INTEGER NOT NULL DEFAULT 0;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_delivery_mode_check') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_delivery_mode_check
      CHECK (delivery_mode IN ('zonas', 'recoger', 'envio'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_shipping_cents_check') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_shipping_cents_check
      CHECK (shipping_cents >= 0);
  END IF;
END $$;

COMMENT ON COLUMN orders.delivery_mode  IS 'zonas = a domicilio en zonas del panel; recoger = en tienda; envio = nacional con costo fijo';
COMMENT ON COLUMN orders.shipping_cents IS 'Costo de envío en centavos. Ya está sumado en total_cents.';
COMMENT ON COLUMN orders.payment_provider_id IS 'ID del cobro en línea: sesión de Stripe o pago/preferencia de Mercado Pago';


-- ── 4. Costo de envío legible por el público ──────────────────
DROP POLICY IF EXISTS "config_public_read_safe_keys" ON app_config;

CREATE POLICY "config_public_read_safe_keys" ON app_config
  FOR SELECT USING (
    key IN ('subscription_discount_percentage', 'store_name', 'store_email', 'order_prefix', 'shipping_flat_cents')
  );


-- ── 5. Textos de ejemplo de la portada ────────────────────────
-- Solo si siguen exactamente como los dejó la migración 001.
UPDATE cms_content SET body = NULL
 WHERE key = 'home_hero_headline' AND body = 'Jugos prensados en frío, hechos cada día.';

UPDATE cms_content SET body = NULL
 WHERE key = 'home_hero_subline' AND body = 'Elige tus favoritos y te los llevamos a casa.';
