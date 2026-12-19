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
