-- ============================================================
-- INSTALACIÓN COMPLETA DE LA BASE DE DATOS (archivo generado)
--
-- Cómo usarlo:
--   Pega TODO este archivo en Supabase > SQL Editor > Run, UNA sola vez,
--   en un proyecto NUEVO. Debe terminar sin errores ("Success").
--
--   * No lo corras dos veces sobre la misma base.
--   * No trae datos de ejemplo (esos están en supabase/seed.sql, solo para pruebas).
--   * Después abre la página /instalar de tu panel para crear la primera
--     cuenta de administración.
--
-- NO edites este archivo a mano: se genera con
--   npm run sql:instalacion
-- a partir de supabase/migrations/ (8 migraciones: 001_initial_schema.sql … 008_idioma_por_usuario.sql).
-- ============================================================


-- ############################################################
-- ## Migración: 001_initial_schema.sql
-- ############################################################

-- ============================================================
-- Tienda Abierta — Migración 001: Schema inicial completo
-- Compartido por storefront/ y backoffice/.
-- Los cambios de esquema se hacen con nuevas migraciones, nunca editando ésta.
-- ============================================================

-- ── Extensiones ──────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- búsqueda de texto

-- ── Tipos enumerados ─────────────────────────────────────────
CREATE TYPE product_type_enum AS ENUM ('shot', 'juice', 'bundle');
CREATE TYPE order_status_enum AS ENUM ('pending','confirmed','preparing','ready','delivered','cancelled');
CREATE TYPE payment_status_enum AS ENUM ('pending','paid','failed','refunded');
CREATE TYPE payment_method_enum AS ENUM ('stripe','mercadopago','spei','oxxo','paypal');
CREATE TYPE subscription_status_enum AS ENUM ('active','paused','cancelled');
CREATE TYPE discount_type_enum AS ENUM ('percentage','fixed');
CREATE TYPE staff_role_enum AS ENUM ('admin','staff');
CREATE TYPE adjustment_reason_enum AS ENUM ('manual','order','return','correction','initial');

-- ============================================================
-- TABLAS CORE
-- ============================================================

-- ── Staff profiles ───────────────────────────────────────────
-- Extiende auth.users para personal del panel
CREATE TABLE staff_profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL,
  role        staff_role_enum NOT NULL DEFAULT 'staff',
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Productos ────────────────────────────────────────────────
CREATE TABLE products (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                    TEXT NOT NULL,
  slug                    TEXT UNIQUE NOT NULL,
  tagline                 TEXT,                              -- "Jugo prensado · 500 ml"
  description             TEXT,
  product_type            product_type_enum NOT NULL DEFAULT 'shot',
  objective               TEXT NOT NULL,                     -- categoría: 'Verdes', 'Frutales', etc.
  accent_hex              TEXT NOT NULL DEFAULT '#6B7280',  -- Color del producto; default = gris neutro
  icon_name               TEXT,                              -- nombre de ícono opcional
  -- Ingrediente destacado (opcional)
  functional_compound     TEXT,                              -- p. ej. 'Ingrediente X'
  functional_amount       TEXT,                              -- p. ej. '100 g'
  functional_dose_label   TEXT,                              -- texto a mostrar (display)
  -- Ingredientes
  ingredients_combo       TEXT,                              -- 'Espinaca · Pepino' (display corto)
  ingredients_list        TEXT[] DEFAULT '{}',               -- lista completa
  -- Info nutricional como JSONB para flexibilidad
  nutrition_table         JSONB DEFAULT '{}',
  -- Uso y advertencias
  usage_instructions      TEXT,
  warnings                TEXT[] DEFAULT '{}',
  net_content             TEXT,                              -- '500 ml'
  -- Sellos (badges)
  badge_no_sugar          BOOLEAN NOT NULL DEFAULT false,
  badge_no_preservatives  BOOLEAN NOT NULL DEFAULT false,
  badge_cold_pressed      BOOLEAN NOT NULL DEFAULT true,
  -- Estado y orden
  is_active               BOOLEAN NOT NULL DEFAULT true,
  sort_order              INTEGER NOT NULL DEFAULT 0,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Variantes de producto ────────────────────────────────────
-- Cada shot/jugo puede tener variantes por tamaño/sabor
CREATE TABLE product_variants (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id              UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name                    TEXT NOT NULL,                     -- 'Botella 500 ml', 'Litro', etc.
  sku                     TEXT UNIQUE NOT NULL,
  price_cents             INTEGER NOT NULL CHECK (price_cents > 0), -- centavos MXN
  compare_at_price_cents  INTEGER,                           -- precio tachado (referencia)
  net_content             TEXT,
  is_active               BOOLEAN NOT NULL DEFAULT true,
  sort_order              INTEGER NOT NULL DEFAULT 0,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Imágenes de producto ─────────────────────────────────────
CREATE TABLE product_images (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id    UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id    UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  storage_path  TEXT NOT NULL,  -- path en Supabase Storage bucket 'products'
  alt_text      TEXT,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  is_primary    BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Bundles (paquetes compuestos) ────────────────────────────
-- Un bundle es un product con product_type='bundle'; sus ítems van aquí
CREATE TABLE bundle_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bundle_product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id        UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  quantity          INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0)
);

-- ── Inventario ───────────────────────────────────────────────
CREATE TABLE inventory (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id          UUID NOT NULL UNIQUE REFERENCES product_variants(id) ON DELETE CASCADE,
  quantity            INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  -- auto_hide OFF por default: el staff decide manualmente
  auto_hide_when_empty BOOLEAN NOT NULL DEFAULT false,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Log de ajustes de inventario ────────────────────────────
CREATE TABLE inventory_adjustments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id   UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  adjustment   INTEGER NOT NULL,           -- positivo = entrada, negativo = salida
  reason       adjustment_reason_enum NOT NULL DEFAULT 'manual',
  order_id     UUID,                       -- FK a orders (se añade después)
  notes        TEXT,
  performed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Zonas de entrega ─────────────────────────────────────────
CREATE TABLE delivery_zones (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  colonia   TEXT NOT NULL,
  cp        TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  notes     TEXT
);

-- ── Clientes ─────────────────────────────────────────────────
CREATE TABLE customers (
  id                UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name         TEXT,
  phone             TEXT,
  email             TEXT UNIQUE NOT NULL,
  consumption_goal  TEXT,  -- preferencia del cliente (texto libre)
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Direcciones ──────────────────────────────────────────────
CREATE TABLE addresses (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id      UUID REFERENCES customers(id) ON DELETE CASCADE,
  guest_session_id TEXT,              -- para invitados
  full_name        TEXT NOT NULL,
  phone            TEXT NOT NULL,
  street           TEXT NOT NULL,
  exterior_number  TEXT NOT NULL,
  interior_number  TEXT,
  colonia          TEXT NOT NULL,
  ciudad           TEXT NOT NULL DEFAULT 'Ciudad de México',
  estado           TEXT NOT NULL DEFAULT 'CDMX',
  cp               TEXT NOT NULL,
  referencias      TEXT,
  is_default       BOOLEAN NOT NULL DEFAULT false,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Cupones ──────────────────────────────────────────────────
CREATE TABLE coupons (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code                 TEXT UNIQUE NOT NULL,
  discount_type        discount_type_enum NOT NULL DEFAULT 'percentage',
  discount_value       NUMERIC(7,2) NOT NULL CHECK (discount_value > 0),
  minimum_order_cents  INTEGER,
  max_uses             INTEGER,             -- NULL = ilimitado
  uses_count           INTEGER NOT NULL DEFAULT 0,
  valid_from           TIMESTAMPTZ NOT NULL DEFAULT now(),
  valid_until          TIMESTAMPTZ,         -- NULL = sin expiración
  is_active            BOOLEAN NOT NULL DEFAULT true,
  description          TEXT,               -- notas internas del panel
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Pedidos ──────────────────────────────────────────────────
CREATE TABLE orders (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number            TEXT UNIQUE NOT NULL,
  customer_id             UUID REFERENCES customers(id) ON DELETE SET NULL,
  -- Datos del invitado (cuando no hay cuenta)
  guest_email             TEXT,
  guest_name              TEXT,
  guest_phone             TEXT,
  address_id              UUID REFERENCES addresses(id) ON DELETE SET NULL,
  status                  order_status_enum NOT NULL DEFAULT 'pending',
  payment_status          payment_status_enum NOT NULL DEFAULT 'pending',
  payment_method          payment_method_enum,
  payment_provider_id     TEXT,  -- ID externo (Stripe PI id, MP preference id, etc.)
  -- Totales en centavos MXN
  subtotal_cents          INTEGER NOT NULL CHECK (subtotal_cents >= 0),
  discount_cents          INTEGER NOT NULL DEFAULT 0,
  coupon_id               UUID REFERENCES coupons(id) ON DELETE SET NULL,
  total_cents             INTEGER NOT NULL CHECK (total_cents >= 0),
  notes                   TEXT,
  is_subscription_order   BOOLEAN NOT NULL DEFAULT false,
  subscription_id         UUID,  -- FK a subscriptions (se añade después para evitar ciclo)
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Ítems del pedido ─────────────────────────────────────────
CREATE TABLE order_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id          UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  variant_id        UUID NOT NULL REFERENCES product_variants(id) ON DELETE RESTRICT,
  quantity          INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents  INTEGER NOT NULL,
  total_price_cents INTEGER NOT NULL,
  -- Snapshot del producto al momento del pedido (inmutable)
  product_snapshot  JSONB NOT NULL DEFAULT '{}'
);

-- ── Suscripciones ────────────────────────────────────────────
CREATE TABLE subscriptions (
  id                              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id                     UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  status                          subscription_status_enum NOT NULL DEFAULT 'active',
  discount_percentage             NUMERIC(4,2) NOT NULL DEFAULT 15.00,
  frequency_days                  INTEGER NOT NULL DEFAULT 30,
  next_billing_date               DATE,
  payment_method                  payment_method_enum,
  payment_provider_subscription_id TEXT,
  created_at                      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Ítems de suscripción ─────────────────────────────────────
CREATE TABLE subscription_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  variant_id      UUID NOT NULL REFERENCES product_variants(id) ON DELETE RESTRICT,
  quantity        INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0)
);

-- ── Contenido CMS ────────────────────────────────────────────
-- Textos e imágenes editables desde el panel (sin tocar código)
CREATE TABLE cms_content (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key         TEXT UNIQUE NOT NULL,  -- 'home_banner', 'about_text', 'home_hero_cta', etc.
  title       TEXT,
  body        TEXT,
  image_path  TEXT,                  -- Supabase Storage path, bucket 'cms'
  metadata    JSONB DEFAULT '{}',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- ── Reseñas ──────────────────────────────────────────────────
CREATE TABLE reviews (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id   UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  customer_id  UUID REFERENCES customers(id) ON DELETE SET NULL,
  author_name  TEXT NOT NULL,
  rating       INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body         TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,  -- moderación desde panel
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Log de notificaciones ────────────────────────────────────
CREATE TABLE notification_log (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type       TEXT NOT NULL,   -- 'new_order', 'low_stock'
  channel    TEXT NOT NULL,   -- 'slack'
  payload    JSONB DEFAULT '{}',
  status     TEXT NOT NULL DEFAULT 'sent',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Config global ─────────────────────────────────────────────
-- Valores configurables sin deploy (ej. descuento de suscripción global)
CREATE TABLE app_config (
  key        TEXT PRIMARY KEY,
  value      JSONB NOT NULL,
  label      TEXT,            -- descripción legible para el panel
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- FOREIGN KEYS TARDÍAS (evitar ciclos en CREATE TABLE)
-- ============================================================

ALTER TABLE inventory_adjustments
  ADD CONSTRAINT fk_inv_adj_order
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL;

ALTER TABLE orders
  ADD CONSTRAINT fk_order_subscription
  FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE SET NULL;

-- ============================================================
-- ÍNDICES
-- ============================================================

CREATE INDEX idx_products_slug        ON products(slug);
CREATE INDEX idx_products_type        ON products(product_type);
CREATE INDEX idx_products_objective   ON products(objective);
CREATE INDEX idx_products_active      ON products(is_active);
CREATE INDEX idx_variants_product     ON product_variants(product_id);
CREATE INDEX idx_inventory_variant    ON inventory(variant_id);
CREATE INDEX idx_orders_customer      ON orders(customer_id);
CREATE INDEX idx_orders_status        ON orders(status);
CREATE INDEX idx_orders_created       ON orders(created_at DESC);
CREATE INDEX idx_orders_number        ON orders(order_number);
CREATE INDEX idx_order_items_order    ON order_items(order_id);
CREATE INDEX idx_coupons_code         ON coupons(code);
CREATE INDEX idx_customers_email      ON customers(email);
CREATE INDEX idx_reviews_product      ON reviews(product_id);
CREATE INDEX idx_reviews_published    ON reviews(is_published);
CREATE INDEX idx_cms_key              ON cms_content(key);
CREATE INDEX idx_inv_adj_variant      ON inventory_adjustments(variant_id);
CREATE INDEX idx_inv_adj_created      ON inventory_adjustments(created_at DESC);

-- ============================================================
-- FUNCIONES Y TRIGGERS
-- ============================================================

-- Actualiza updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_variants_updated_at
  BEFORE UPDATE ON product_variants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_inventory_updated_at
  BEFORE UPDATE ON inventory
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Genera número de pedido legible: PED-YYYYMMDD-XXXX
-- (reemplazada en 003_oss_security_hardening.sql por una versión con secuencia)
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT LANGUAGE plpgsql AS $$
DECLARE
  seq  INTEGER;
  today TEXT;
BEGIN
  today := to_char(now(), 'YYYYMMDD');
  SELECT COUNT(*) + 1 INTO seq
    FROM orders
   WHERE created_at::date = CURRENT_DATE;
  RETURN 'PED-' || today || '-' || LPAD(seq::TEXT, 4, '0');
END;
$$;

-- Descuenta inventario cuando un pedido se confirma
CREATE OR REPLACE FUNCTION deduct_inventory_on_confirm()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  item RECORD;
BEGIN
  -- Solo actuar al pasar de 'pending' → 'confirmed'
  IF OLD.status = 'pending' AND NEW.status = 'confirmed' THEN
    FOR item IN
      SELECT oi.variant_id, oi.quantity
        FROM order_items oi WHERE oi.order_id = NEW.id
    LOOP
      UPDATE inventory
         SET quantity = GREATEST(0, quantity - item.quantity),
             updated_at = now()
       WHERE variant_id = item.variant_id;

      INSERT INTO inventory_adjustments (variant_id, adjustment, reason, order_id)
        VALUES (item.variant_id, -item.quantity, 'order', NEW.id);
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_deduct_inventory
  AFTER UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION deduct_inventory_on_confirm();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE products            ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants    ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images      ENABLE ROW LEVEL SECURITY;
ALTER TABLE bundle_items        ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory           ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_zones      ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers           ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses           ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons             ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders              ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items         ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions       ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_items  ENABLE ROW LEVEL SECURITY;
ALTER TABLE cms_content         ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews             ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_log    ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_config          ENABLE ROW LEVEL SECURITY;

-- ── Helper: ¿es el usuario staff activo? ─────────────────────
CREATE OR REPLACE FUNCTION is_staff()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM staff_profiles
    WHERE id = auth.uid() AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM staff_profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = true
  );
$$;

-- ── Políticas: products ───────────────────────────────────────
-- Pública (storefront): solo productos activos
CREATE POLICY "products_public_read" ON products
  FOR SELECT USING (is_active = true);

-- Staff puede ver todos (incluyendo inactivos)
CREATE POLICY "products_staff_read" ON products
  FOR SELECT USING (is_staff());

-- Solo staff puede crear/editar/eliminar
CREATE POLICY "products_staff_write" ON products
  FOR ALL USING (is_staff());

-- ── Políticas: product_variants ───────────────────────────────
CREATE POLICY "variants_public_read" ON product_variants
  FOR SELECT USING (
    is_active = true
    AND EXISTS (SELECT 1 FROM products p WHERE p.id = product_id AND p.is_active = true)
  );

CREATE POLICY "variants_staff_all" ON product_variants
  FOR ALL USING (is_staff());

-- ── Políticas: product_images ─────────────────────────────────
CREATE POLICY "images_public_read" ON product_images
  FOR SELECT USING (true);

CREATE POLICY "images_staff_all" ON product_images
  FOR ALL USING (is_staff());

-- ── Políticas: bundle_items ───────────────────────────────────
CREATE POLICY "bundles_public_read" ON bundle_items
  FOR SELECT USING (true);

CREATE POLICY "bundles_staff_all" ON bundle_items
  FOR ALL USING (is_staff());

-- ── Políticas: inventory ──────────────────────────────────────
-- Storefront necesita ver cantidad para mostrar "pocas existencias" o "agotado"
CREATE POLICY "inventory_public_read" ON inventory
  FOR SELECT USING (true);

CREATE POLICY "inventory_staff_all" ON inventory
  FOR ALL USING (is_staff());

-- ── Políticas: inventory_adjustments ─────────────────────────
CREATE POLICY "inv_adj_staff_all" ON inventory_adjustments
  FOR ALL USING (is_staff());

-- ── Políticas: delivery_zones ─────────────────────────────────
CREATE POLICY "delivery_zones_public_read" ON delivery_zones
  FOR SELECT USING (is_active = true);

CREATE POLICY "delivery_zones_staff_all" ON delivery_zones
  FOR ALL USING (is_staff());

-- ── Políticas: customers ──────────────────────────────────────
-- Cliente ve y edita solo su fila
CREATE POLICY "customers_own_read" ON customers
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "customers_own_update" ON customers
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "customers_insert_own" ON customers
  FOR INSERT WITH CHECK (id = auth.uid());

-- Staff puede ver todos los clientes
CREATE POLICY "customers_staff_read" ON customers
  FOR SELECT USING (is_staff());

-- ── Políticas: addresses ──────────────────────────────────────
CREATE POLICY "addresses_own_read" ON addresses
  FOR SELECT USING (
    customer_id = auth.uid()
    OR guest_session_id IS NOT NULL  -- invitados pueden leer sus propias (por session id pasado)
  );

CREATE POLICY "addresses_own_insert" ON addresses
  FOR INSERT WITH CHECK (
    customer_id = auth.uid() OR customer_id IS NULL
  );

CREATE POLICY "addresses_own_update" ON addresses
  FOR UPDATE USING (customer_id = auth.uid());

CREATE POLICY "addresses_staff_all" ON addresses
  FOR ALL USING (is_staff());

-- ── Políticas: coupons ────────────────────────────────────────
-- El storefront necesita validar un cupón (leer código, vigencia)
-- pero no exponer la lista completa
CREATE POLICY "coupons_public_validate" ON coupons
  FOR SELECT USING (is_active = true);

CREATE POLICY "coupons_staff_all" ON coupons
  FOR ALL USING (is_staff());

-- ── Políticas: orders ─────────────────────────────────────────
-- Cliente ve sus propios pedidos
CREATE POLICY "orders_customer_read" ON orders
  FOR SELECT USING (customer_id = auth.uid());

-- Invitado puede insertar (guest checkout)
CREATE POLICY "orders_anon_insert" ON orders
  FOR INSERT WITH CHECK (customer_id IS NULL OR customer_id = auth.uid());

-- Actualización del estado solo por staff (o el cliente cancela el suyo)
CREATE POLICY "orders_customer_cancel" ON orders
  FOR UPDATE USING (
    customer_id = auth.uid() AND status = 'pending'
  );

CREATE POLICY "orders_staff_all" ON orders
  FOR ALL USING (is_staff());

-- ── Políticas: order_items ────────────────────────────────────
CREATE POLICY "order_items_customer_read" ON order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders o WHERE o.id = order_id AND o.customer_id = auth.uid())
  );

CREATE POLICY "order_items_anon_insert" ON order_items
  FOR INSERT WITH CHECK (true);  -- la validación real va en la server action

CREATE POLICY "order_items_staff_all" ON order_items
  FOR ALL USING (is_staff());

-- ── Políticas: subscriptions ──────────────────────────────────
CREATE POLICY "subscriptions_own" ON subscriptions
  FOR ALL USING (customer_id = auth.uid());

CREATE POLICY "subscriptions_staff_all" ON subscriptions
  FOR ALL USING (is_staff());

-- ── Políticas: subscription_items ────────────────────────────
CREATE POLICY "sub_items_own" ON subscription_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM subscriptions s WHERE s.id = subscription_id AND s.customer_id = auth.uid())
  );

CREATE POLICY "sub_items_staff_all" ON subscription_items
  FOR ALL USING (is_staff());

-- ── Políticas: cms_content ────────────────────────────────────
CREATE POLICY "cms_public_read" ON cms_content
  FOR SELECT USING (true);

CREATE POLICY "cms_staff_write" ON cms_content
  FOR ALL USING (is_staff());

-- ── Políticas: reviews ────────────────────────────────────────
CREATE POLICY "reviews_published_read" ON reviews
  FOR SELECT USING (is_published = true);

CREATE POLICY "reviews_customer_insert" ON reviews
  FOR INSERT WITH CHECK (customer_id = auth.uid() OR customer_id IS NULL);

CREATE POLICY "reviews_staff_all" ON reviews
  FOR ALL USING (is_staff());

-- ── Políticas: staff_profiles ─────────────────────────────────
-- Staff ve solo su propio perfil; admin ve todos
CREATE POLICY "staff_own_read" ON staff_profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "staff_admin_all" ON staff_profiles
  FOR ALL USING (is_admin());

-- ── Políticas: notification_log ───────────────────────────────
CREATE POLICY "notif_staff_read" ON notification_log
  FOR SELECT USING (is_staff());

CREATE POLICY "notif_system_insert" ON notification_log
  FOR INSERT WITH CHECK (true);  -- el sistema inserta vía service role

-- ── Políticas: app_config ─────────────────────────────────────
CREATE POLICY "config_public_read" ON app_config
  FOR SELECT USING (true);

CREATE POLICY "config_admin_write" ON app_config
  FOR ALL USING (is_admin());

-- ============================================================
-- CONFIGURACIÓN MÍNIMA PARA QUE LA APP ARRANQUE
-- (valores neutros; los datos de ejemplo viven en supabase/seed.sql)
-- ============================================================

-- ── Claves de contenido CMS ───────────────────────────────────
INSERT INTO cms_content (key, title, body, metadata) VALUES
('home_hero_headline',  'Titular del hero', 'Jugos prensados en frío, hechos cada día.', '{"type":"text"}'),
('home_hero_subline',   'Subtítulo del hero', 'Elige tus favoritos y te los llevamos a casa.', '{"type":"text"}'),
('home_hero_cta',       'Texto del botón hero', 'Ver productos', '{"type":"text"}'),
('home_hero_image',     'Imagen del hero', NULL, '{"type":"image","bucket":"cms","recommended_size":"1920x1080"}'),
('about_headline',      'Titular Acerca de nosotros', 'Acerca de nosotros', '{"type":"text"}'),
('about_body',          'Texto Acerca de nosotros', 'Escribe aquí la historia de tu tienda.', '{"type":"richtext"}'),
('about_image',         'Imagen Acerca de nosotros', NULL, '{"type":"image","bucket":"cms"}');

-- ── Configuración global ──────────────────────────────────────
-- IMPORTANTE: aquí NO se guardan secretos. El webhook de Slack se
-- configura con la variable de entorno SLACK_WEBHOOK_URL.
INSERT INTO app_config (key, value, label) VALUES
('subscription_discount_percentage', '15',                     'Descuento de suscripción (%)'),
('low_stock_global_threshold',       '5',                      'Umbral global de pocas existencias (unidades)'),
('store_name',                       '"Tienda Abierta"',       'Nombre de la tienda'),
('store_email',                      '"contacto@example.org"', 'Email de contacto de la tienda');


-- ############################################################
-- ## Migración: 002_functions.sql
-- ############################################################

-- Migración 002: Funciones adicionales

-- Función para incrementar usos de cupón (usada desde el storefront vía RPC; endurecida en 004)
CREATE OR REPLACE FUNCTION increment_coupon_uses(coupon_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE coupons SET uses_count = uses_count + 1 WHERE id = coupon_id;
END;
$$;

-- Permitir que usuarios autenticados llamen esta función
GRANT EXECUTE ON FUNCTION increment_coupon_uses(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION increment_coupon_uses(UUID) TO anon;


-- ############################################################
-- ## Migración: 003_oss_security_hardening.sql
-- ############################################################

-- ============================================================
-- Migración 004: endurecimiento de seguridad (versión open source)
--
-- Cada bloque corrige un hallazgo de la auditoría. Idea general:
--   * El navegador (rol anon / authenticated) solo LEE datos públicos
--     o sus propios datos.
--   * Todo lo que crea pedidos, valida cupones o mueve inventario se
--     hace en el servidor (server actions) con la service-role key.
--
-- Requiere 001 y 002 aplicadas.
-- ============================================================


-- ────────────────────────────────────────────────────────────
-- C1. app_config era legible por cualquiera y guardaba el webhook de Slack.
--     Ahora el público solo ve una lista explícita de claves; el staff ve todo.
--     El webhook se configura SOLO con la variable de entorno SLACK_WEBHOOK_URL.
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "config_public_read" ON app_config;

CREATE POLICY "config_public_read_safe_keys" ON app_config
  FOR SELECT USING (
    key IN ('subscription_discount_percentage', 'store_name', 'store_email', 'order_prefix')
  );

CREATE POLICY "config_staff_read" ON app_config
  FOR SELECT USING (is_staff());

-- Borra cualquier secreto que haya quedado guardado en la tabla
DELETE FROM app_config WHERE key IN ('slack_webhook_url', 'whatsapp_support');

-- Prefijo genérico para números de pedido (usado por generate_order_number)
INSERT INTO app_config (key, value, label)
VALUES ('order_prefix', '"PED"', 'Prefijo del número de pedido')
ON CONFLICT (key) DO NOTHING;


-- ────────────────────────────────────────────────────────────
-- C2 / C3 / H12. Pedidos.
--   Antes: anon podía insertar pedidos con status/pago/total inventados,
--   cualquiera insertaba order_items y el cliente podía reescribir su
--   pedido pendiente (sin WITH CHECK).
--   Ahora: solo el servidor (service role) crea pedidos e ítems; el cliente
--   solo puede CANCELAR su propio pedido pendiente mediante cancel_my_order().
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "orders_anon_insert"      ON orders;
DROP POLICY IF EXISTS "orders_customer_cancel"  ON orders;
DROP POLICY IF EXISTS "order_items_anon_insert" ON order_items;

REVOKE INSERT ON orders      FROM anon, authenticated;
REVOKE INSERT ON order_items FROM anon, authenticated;

-- Cancelación por el cliente: solo su pedido, solo si sigue pendiente,
-- y solo cambia el status (nada de totales ni pagos).
CREATE OR REPLACE FUNCTION cancel_my_order(p_order_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  WITH upd AS (
    UPDATE orders
       SET status = 'cancelled'
     WHERE id = p_order_id
       AND customer_id = auth.uid()
       AND status = 'pending'
    RETURNING id
  )
  SELECT EXISTS (SELECT 1 FROM upd);
$$;

REVOKE ALL ON FUNCTION cancel_my_order(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION cancel_my_order(UUID) TO authenticated;


-- ────────────────────────────────────────────────────────────
-- C4. Las direcciones de invitados eran legibles por anon
--     (`OR guest_session_id IS NOT NULL`). Ahora cada quien ve solo las suyas;
--     las de invitados solo se leen desde el servidor (service role).
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "addresses_own_read"   ON addresses;
DROP POLICY IF EXISTS "addresses_own_insert" ON addresses;

CREATE POLICY "addresses_own_read" ON addresses
  FOR SELECT USING (customer_id = auth.uid());

-- Un usuario con sesión puede guardar direcciones a su nombre.
-- Las direcciones de invitados las crea el checkout del servidor.
CREATE POLICY "addresses_own_insert" ON addresses
  FOR INSERT WITH CHECK (customer_id = auth.uid());


-- ────────────────────────────────────────────────────────────
-- C6. generate_order_number contaba filas (bajo RLS, con carreras y en UTC).
--     Ahora usa una secuencia (sin carreras) y la fecha de America/Mexico_City.
--     Formato: <prefijo>-YYYYMMDD-000123 ; el prefijo sale de app_config.
-- ────────────────────────────────────────────────────────────
CREATE SEQUENCE IF NOT EXISTS order_number_seq;

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prefix TEXT;
  v_today  TEXT;
  v_seq    BIGINT;
BEGIN
  -- value es JSONB; #>> '{}' lo convierte a texto plano ("PED" -> PED)
  SELECT value #>> '{}' INTO v_prefix FROM app_config WHERE key = 'order_prefix';
  v_prefix := COALESCE(NULLIF(v_prefix, ''), 'PED');

  v_today := to_char(now() AT TIME ZONE 'America/Mexico_City', 'YYYYMMDD');
  v_seq   := nextval('order_number_seq');

  RETURN v_prefix || '-' || v_today || '-' || LPAD(v_seq::TEXT, 6, '0');
END;
$$;

-- Solo el servidor genera números de pedido
REVOKE ALL ON FUNCTION generate_order_number() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION generate_order_number() TO service_role;


-- ────────────────────────────────────────────────────────────
-- H8. Cupones.
--   Antes: anon listaba todos los códigos activos y podía "quemarlos" llamando
--   increment_coupon_uses (SECURITY DEFINER, sin search_path, sin límite).
--   Ahora: sin lectura pública (se valida en el servidor) y el incremento es
--   atómico y respeta max_uses y vigencia. Devuelve false si ya no se puede usar.
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "coupons_public_validate" ON coupons;

DROP FUNCTION IF EXISTS increment_coupon_uses(UUID);

CREATE FUNCTION increment_coupon_uses(p_coupon_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  WITH upd AS (
    UPDATE coupons
       SET uses_count = uses_count + 1
     WHERE id = p_coupon_id
       AND is_active = true
       AND valid_from <= now()
       AND (valid_until IS NULL OR valid_until > now())
       AND (max_uses IS NULL OR uses_count < max_uses)
    RETURNING id
  )
  SELECT EXISTS (SELECT 1 FROM upd);
$$;

REVOKE ALL ON FUNCTION increment_coupon_uses(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION increment_coupon_uses(UUID) TO service_role;


-- ────────────────────────────────────────────────────────────
-- H9. Suscripciones: el cliente podía crear/editar las suyas (FOR ALL),
--     incluido discount_percentage. Ahora son de solo lectura para el cliente.
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "subscriptions_own" ON subscriptions;
DROP POLICY IF EXISTS "sub_items_own"     ON subscription_items;

CREATE POLICY "subscriptions_own_read" ON subscriptions
  FOR SELECT USING (customer_id = auth.uid());

CREATE POLICY "sub_items_own_read" ON subscription_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM subscriptions s
             WHERE s.id = subscription_id AND s.customer_id = auth.uid())
  );


-- ────────────────────────────────────────────────────────────
-- H10. Inventario.
--   Antes: se descontaba solo en pending→confirmed, así que
--   confirmed→pending→confirmed descontaba dos veces y cancelar no devolvía nada.
--   Ahora: la columna stock_deducted recuerda si ya se descontó.
--     * Pasar a confirmed/preparing/ready/delivered sin haber descontado → descuenta.
--     * Pasar a pending/cancelled habiendo descontado → regresa el stock.
--   Si no alcanza el stock al confirmar, la actualización falla con un error
--   (en lugar de dejar el inventario en 0 y vender de más).
-- ────────────────────────────────────────────────────────────
DROP TRIGGER  IF EXISTS trg_deduct_inventory ON orders;
DROP FUNCTION IF EXISTS deduct_inventory_on_confirm();

ALTER TABLE orders ADD COLUMN IF NOT EXISTS stock_deducted BOOLEAN NOT NULL DEFAULT false;

-- Pedidos que ya existían en un estado activo: asumimos que el trigger anterior
-- ya les descontó stock, para no descontarlo otra vez.
UPDATE orders
   SET stock_deducted = true
 WHERE status IN ('confirmed', 'preparing', 'ready', 'delivered');

CREATE OR REPLACE FUNCTION sync_inventory_with_order_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  item    RECORD;
  v_rows  INTEGER;
BEGIN
  -- Caso 1: el pedido entra a un estado "activo" y aún no se descontó
  IF NEW.status IN ('confirmed', 'preparing', 'ready', 'delivered')
     AND NOT OLD.stock_deducted THEN

    FOR item IN
      SELECT variant_id, SUM(quantity)::INTEGER AS qty
        FROM order_items
       WHERE order_id = NEW.id
       GROUP BY variant_id
    LOOP
      UPDATE inventory
         SET quantity = quantity - item.qty
       WHERE variant_id = item.variant_id
         AND quantity >= item.qty;

      GET DIAGNOSTICS v_rows = ROW_COUNT;
      IF v_rows = 0 THEN
        RAISE EXCEPTION 'Inventario insuficiente para la variante %', item.variant_id
          USING ERRCODE = 'check_violation';
      END IF;

      INSERT INTO inventory_adjustments (variant_id, adjustment, reason, order_id)
      VALUES (item.variant_id, -item.qty, 'order', NEW.id);
    END LOOP;

    NEW.stock_deducted := true;

  -- Caso 2: el pedido regresa a pendiente o se cancela y ya se había descontado
  ELSIF NEW.status IN ('pending', 'cancelled') AND OLD.stock_deducted THEN

    FOR item IN
      SELECT variant_id, SUM(quantity)::INTEGER AS qty
        FROM order_items
       WHERE order_id = NEW.id
       GROUP BY variant_id
    LOOP
      UPDATE inventory
         SET quantity = quantity + item.qty
       WHERE variant_id = item.variant_id;

      INSERT INTO inventory_adjustments (variant_id, adjustment, reason, order_id, notes)
      VALUES (item.variant_id, item.qty, 'return', NEW.id, 'Devolución automática por cambio de estado');
    END LOOP;

    NEW.stock_deducted := false;
  END IF;

  RETURN NEW;
END;
$$;

-- BEFORE para poder marcar NEW.stock_deducted en la misma fila
CREATE TRIGGER trg_sync_inventory_with_order_status
  BEFORE UPDATE OF status ON orders
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION sync_inventory_with_order_status();


-- ────────────────────────────────────────────────────────────
-- H11. Reseñas: solo usuarios con sesión, a su nombre, y siempre sin publicar
--      (el staff las modera desde el panel).
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "reviews_customer_insert" ON reviews;

CREATE POLICY "reviews_customer_insert" ON reviews
  FOR INSERT WITH CHECK (
    customer_id = auth.uid()
    AND is_published = false
  );


-- ────────────────────────────────────────────────────────────
-- MEDIUM. is_staff / is_admin son SECURITY DEFINER: fijamos search_path
--         para que no se puedan secuestrar con objetos en otro esquema.
-- ────────────────────────────────────────────────────────────
ALTER FUNCTION is_staff() SET search_path = public;
ALTER FUNCTION is_admin() SET search_path = public;


-- ────────────────────────────────────────────────────────────
-- LOW. notification_log aceptaba inserts de cualquiera. Solo el servidor escribe.
-- ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "notif_system_insert" ON notification_log;
REVOKE INSERT ON notification_log FROM anon, authenticated;


-- ────────────────────────────────────────────────────────────
-- LOW. Buckets de Storage.
--   products: imágenes de producto (lectura pública).
--   cms:      imágenes del contenido editable (lectura pública).
--   Solo el staff puede subir, cambiar o borrar archivos.
-- ────────────────────────────────────────────────────────────
INSERT INTO storage.buckets (id, name, public)
VALUES ('products', 'products', true),
       ('cms',      'cms',      true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "storefront_public_read" ON storage.objects
  FOR SELECT USING (bucket_id IN ('products', 'cms'));

CREATE POLICY "storefront_staff_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('products', 'cms') AND public.is_staff());

CREATE POLICY "storefront_staff_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id IN ('products', 'cms') AND public.is_staff());

CREATE POLICY "storefront_staff_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id IN ('products', 'cms') AND public.is_staff());


-- ############################################################
-- ## Migración: 004_comando_cambiar_estado_pedido.sql
-- ############################################################

-- ============================================================
-- 004 — Comando único para cambiar el estado de un pedido.
--
-- Antes: la tabla de transiciones vivía solo en TypeScript (backoffice) y
-- cancel_my_order() tenía su propia regla. La base de datos no impedía,
-- por ejemplo, pasar un pedido de "delivered" a "pending".
--
-- Ahora: TODO cambio de estado pasa por cambiar_estado_pedido(). Es la
-- autoridad. El panel y la cancelación del cliente la llaman a ella; si
-- cambias una regla aquí, cambia para todos.
--
-- ⚠️ La misma tabla existe en packages/shared/estados-pedido.ts SOLO para
-- la interfaz (qué opciones mostrar). Si cambias la tabla aquí, cámbiala
-- también allá (la prueba estados-pedido.test.ts la fija).
-- Si cambias esto, revisa docs/MAPA.md para ver a quién afecta.
--
-- El inventario NO se toca aquí: lo sigue haciendo el trigger
-- trg_sync_inventory_with_order_status (migración 003) al cambiar status.
-- ============================================================


-- ── 1. La tabla de transiciones ──────────────────────────────
-- De cada estado, a cuáles se puede pasar. "delivered" y "cancelled" son finales.
CREATE OR REPLACE FUNCTION transicion_pedido_permitida(p_de order_status_enum, p_a order_status_enum)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
SET search_path = public, pg_temp
AS $$
  SELECT CASE p_de
    WHEN 'pending'   THEN p_a IN ('confirmed', 'cancelled')
    WHEN 'confirmed' THEN p_a IN ('preparing', 'cancelled')
    WHEN 'preparing' THEN p_a IN ('ready',     'cancelled')
    WHEN 'ready'     THEN p_a IN ('delivered', 'cancelled')
    ELSE false  -- delivered y cancelled no van a ningún lado
  END;
$$;


-- ── 2. El comando ─────────────────────────────────────────────
-- Quién puede usarlo:
--   * Staff activo (is_staff()): cualquier transición de la tabla.
--   * El cliente dueño del pedido: SOLO cancelar, y SOLO mientras siga pendiente.
--
-- Errores que lanza (el código lo lee la app para mostrar un mensaje):
--   P0002  no_data_found          el pedido no existe
--   42501  insufficient_privilege quien llama no puede hacer este cambio
--   22023  invalid_parameter_value la transición no está permitida
--                                  (DETAIL trae el estado actual del pedido)
--   22P02  (automático)           p_nuevo no es un estado válido
--   23514  check_violation        (del trigger de inventario) no alcanza el stock
--
-- Devuelve el estado nuevo.
CREATE OR REPLACE FUNCTION cambiar_estado_pedido(p_order_id UUID, p_nuevo TEXT)
RETURNS order_status_enum
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_nuevo    order_status_enum := p_nuevo::order_status_enum;  -- falla si no es un estado válido
  v_actual   order_status_enum;
  v_cliente  UUID;
BEGIN
  -- FOR UPDATE bloquea el pedido: si dos personas lo cambian al mismo tiempo,
  -- la segunda espera y valida contra el estado que dejó la primera.
  SELECT status, customer_id
    INTO v_actual, v_cliente
    FROM orders
   WHERE id = p_order_id
     FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pedido no encontrado' USING ERRCODE = 'no_data_found';
  END IF;

  -- ¿Quién llama?
  IF NOT is_staff() THEN
    IF v_cliente IS NULL
       OR v_cliente IS DISTINCT FROM auth.uid()
       OR v_nuevo <> 'cancelled'
       OR v_actual <> 'pending' THEN
      RAISE EXCEPTION 'No tienes permiso para cambiar este pedido'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
  END IF;

  -- ¿La transición está en la tabla?
  IF NOT transicion_pedido_permitida(v_actual, v_nuevo) THEN
    RAISE EXCEPTION 'No se puede pasar de % a %', v_actual, v_nuevo
      USING ERRCODE = 'invalid_parameter_value',
            DETAIL  = v_actual::text;
  END IF;

  -- El trigger de inventario se encarga del stock (puede fallar con 23514)
  UPDATE orders SET status = v_nuevo WHERE id = p_order_id;

  RETURN v_nuevo;
END;
$$;

REVOKE ALL ON FUNCTION cambiar_estado_pedido(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION cambiar_estado_pedido(UUID, TEXT) TO authenticated;


-- ── 3. cancel_my_order ahora es un atajo del comando ──────────
-- Misma firma y mismo resultado que antes (true = se canceló, false = no se
-- pudo), así la tienda no cambia. La regla "solo el dueño y solo si está
-- pendiente" ya no vive aquí: vive en cambiar_estado_pedido().
CREATE OR REPLACE FUNCTION cancel_my_order(p_order_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  -- Esta función es "cancelar MI pedido": solo pedidos propios,
  -- aunque quien llama también sea staff.
  IF NOT EXISTS (SELECT 1 FROM orders WHERE id = p_order_id AND customer_id = auth.uid()) THEN
    RETURN false;
  END IF;

  PERFORM cambiar_estado_pedido(p_order_id, 'cancelled');
  RETURN true;
EXCEPTION
  -- Ya no está pendiente / no se permite: se responde false como antes
  WHEN insufficient_privilege OR invalid_parameter_value OR no_data_found THEN
    RETURN false;
END;
$$;

REVOKE ALL ON FUNCTION cancel_my_order(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION cancel_my_order(UUID) TO authenticated;


-- ############################################################
-- ## Migración: 005_auditoria_indices.sql
-- ############################################################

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


-- ############################################################
-- ## Migración: 006_nichos_entrega_pagos.sql
-- ############################################################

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


-- ############################################################
-- ## Migración: 007_apariencia.sql
-- ############################################################

-- ============================================================
-- 007: Apariencia editable desde el panel.
--
-- Panel → Apariencia guarda en app_config, llave 'apariencia', un JSON con
-- el tema, los colores, las fuentes, las esquinas, las columnas del catálogo
-- y el orden de las secciones de la portada (forma exacta y validación:
-- packages/shared/apariencia.ts).
--
-- La tienda lo lee sin sesión para pintar cada página, así que la llave
-- entra a la lista de claves que el público puede leer. Escribirla sigue
-- siendo solo de administración (el panel usa la llave de servicio después
-- de requireAdmin()).
--
-- No se inserta ningún valor: si la llave no existe, la tienda usa el tema
-- por defecto.
-- ============================================================

DROP POLICY IF EXISTS "config_public_read_safe_keys" ON app_config;

CREATE POLICY "config_public_read_safe_keys" ON app_config
  FOR SELECT USING (
    key IN ('subscription_discount_percentage', 'store_name', 'store_email', 'order_prefix',
            'shipping_flat_cents', 'apariencia')
  );


-- ############################################################
-- ## Migración: 008_idioma_por_usuario.sql
-- ############################################################

-- ============================================================
-- 008: El idioma de cada persona y el idioma general de la plataforma.
--
-- 1. Tabla idioma_usuario: el idioma que eligió cada persona con sesión
--    (cliente de la tienda o personal del panel). Así lo sigue en cualquier
--    dispositivo. Va en una tabla aparte porque staff_profiles no deja que el
--    personal edite su propia fila (solo un admin), y los clientes no tienen
--    perfil de staff.
--    Cada quien lee y escribe SOLO su fila. A propósito no hay política para
--    que un admin cambie el idioma de otra persona: es decisión de cada quien.
-- 2. app_config.idioma_general (opcional): el idioma de quien todavía no
--    elige uno y de los avisos de Slack. Lo cambia un admin en
--    Panel → Configuración. La tienda lo lee sin sesión, así que entra a la
--    lista de claves que el público puede leer. Escribirla sigue siendo solo
--    de administración (el panel usa la llave de servicio después de
--    requireAdmin()). No se inserta ningún valor: si la llave no existe, se
--    usa la variable IDIOMA_POR_DEFECTO de la instalación.
--
-- Orden con el que se elige el idioma (packages/shared/idiomas.ts):
--   idioma guardado de la persona > cookie del selector > idioma_general
--   > IDIOMA_POR_DEFECTO > es-MX
-- ============================================================

-- ── 1. Idioma de cada persona ─────────────────────────────────
-- La lista del CHECK debe ser igual a IDIOMAS en packages/shared/idiomas.ts
-- (una prueba de idiomas.test.ts lo revisa). Para agregar un idioma: amplía
-- el CHECK con una migración NUEVA; nunca edites esta.
-- 'pseudo' (modo de prueba) no se guarda.
CREATE TABLE IF NOT EXISTS idioma_usuario (
  user_id    UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  idioma     TEXT NOT NULL CHECK (idioma IN ('es-MX','es-419','en','en-GB','zh-CN','ja','pt-BR','pt-PT','de')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE idioma_usuario IS 'Idioma elegido por cada persona con sesión (tienda y panel). Cada quien ve y cambia solo el suyo.';

ALTER TABLE idioma_usuario ENABLE ROW LEVEL SECURITY;

CREATE POLICY "idioma_propio_select" ON idioma_usuario
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "idioma_propio_insert" ON idioma_usuario
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "idioma_propio_update" ON idioma_usuario
  FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "idioma_propio_delete" ON idioma_usuario
  FOR DELETE USING (user_id = auth.uid());


-- ── 2. Idioma general legible por el público ─────────────────
-- Misma lista que la migración 007, más 'idioma_general'.
DROP POLICY IF EXISTS "config_public_read_safe_keys" ON app_config;

CREATE POLICY "config_public_read_safe_keys" ON app_config
  FOR SELECT USING (
    key IN ('subscription_discount_percentage', 'store_name', 'store_email', 'order_prefix',
            'shipping_flat_cents', 'apariencia', 'idioma_general')
  );
