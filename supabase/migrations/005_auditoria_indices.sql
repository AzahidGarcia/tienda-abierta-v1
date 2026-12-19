-- ============================================================
-- Migración 005 — Índices (auditoría de diciembre 2026)
--
-- 1. Seis índices duplicaban a un índice UNIQUE que Postgres ya crea solo;
--    no aceleran nada y hacen más lenta cada escritura.
-- 2. Llaves foráneas sin índice: hacen lentos los JOIN (pedido → dirección,
--    ítems → variante) y los borrados/updates en cascada cuando crecen las
--    tablas. Postgres no las indexa por su cuenta.
--
-- Deshacer: DROP INDEX de los nuevos y volver a crear los de la sección 1
-- con las mismas columnas (ver 001_initial_schema.sql).
-- ============================================================

BEGIN;

-- 1. Duplicados de índices UNIQUE
DROP INDEX IF EXISTS public.idx_products_slug;      -- = products_slug_key
DROP INDEX IF EXISTS public.idx_inventory_variant;  -- = inventory_variant_id_key
DROP INDEX IF EXISTS public.idx_customers_email;    -- = customers_email_key
DROP INDEX IF EXISTS public.idx_coupons_code;       -- = coupons_code_key
DROP INDEX IF EXISTS public.idx_orders_number;      -- = orders_order_number_key
DROP INDEX IF EXISTS public.idx_cms_key;            -- = cms_content_key_key

-- 2. Llaves foráneas que se consultan o se borran en cascada
CREATE INDEX IF NOT EXISTS idx_product_images_product   ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_bundle_items_bundle      ON public.bundle_items(bundle_product_id);
CREATE INDEX IF NOT EXISTS idx_addresses_customer       ON public.addresses(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_address           ON public.orders(address_id);
CREATE INDEX IF NOT EXISTS idx_orders_coupon            ON public.orders(coupon_id);
CREATE INDEX IF NOT EXISTS idx_order_items_variant      ON public.order_items(variant_id);
CREATE INDEX IF NOT EXISTS idx_inv_adj_order            ON public.inventory_adjustments(order_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_customer   ON public.subscriptions(customer_id);
CREATE INDEX IF NOT EXISTS idx_subscription_items_sub   ON public.subscription_items(subscription_id);
CREATE INDEX IF NOT EXISTS idx_reviews_customer         ON public.reviews(customer_id);

COMMIT;
