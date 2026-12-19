-- ============================================================
-- seed.sql — Datos de EJEMPLO para desarrollo local
--
-- Todo aquí es ficticio: productos, personas, correos (example.org),
-- teléfonos (5500000001…) y zonas de entrega.
--
-- Úsalo con `supabase db reset` (lo aplica después de las migraciones).
-- NO lo ejecutes en producción.
--
-- ⚠️ CONTRASEÑA SOLO PARA DESARROLLO LOCAL ⚠️
--   Todos los usuarios de ejemplo usan la contraseña:  dev-password-123
--   Admin del panel:  admin@example.org / dev-password-123
--   Cambia o borra estos usuarios antes de exponer la base de datos.
-- ============================================================


-- ────────────────────────────────────────────────────────────
-- 1. Usuarios de auth (staff + clientes)
--    customers.id y staff_profiles.id son FK a auth.users, así que
--    primero se crean los usuarios de auth.
-- ────────────────────────────────────────────────────────────
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
)
SELECT
  '00000000-0000-0000-0000-000000000000',
  u.id, 'authenticated', 'authenticated', u.email,
  extensions.crypt('dev-password-123', extensions.gen_salt('bf')),
  now(), '{"provider":"email","providers":["email"]}', '{}',
  now(), now(),
  '', '', '', ''
FROM (VALUES
  ('00000000-0000-4000-8000-000000000001'::uuid, 'admin@example.org'),
  ('00000000-0000-4000-8000-000000000101'::uuid, 'ana@example.org'),
  ('00000000-0000-4000-8000-000000000102'::uuid, 'luis@example.org'),
  ('00000000-0000-4000-8000-000000000103'::uuid, 'sofia@example.org')
) AS u(id, email)
ON CONFLICT (id) DO NOTHING;

-- Identidad "email" para que el login con contraseña funcione en GoTrue
INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
SELECT
  gen_random_uuid(), u.id, u.id::text,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
FROM auth.users u
WHERE u.email IN ('admin@example.org', 'ana@example.org', 'luis@example.org', 'sofia@example.org')
  AND NOT EXISTS (SELECT 1 FROM auth.identities i WHERE i.user_id = u.id AND i.provider = 'email');

-- Staff: un administrador
INSERT INTO staff_profiles (id, full_name, role, is_active)
VALUES ('00000000-0000-4000-8000-000000000001', 'Mariana Ríos', 'admin', true)
ON CONFLICT (id) DO NOTHING;

-- Clientes
INSERT INTO customers (id, email, full_name, phone) VALUES
  ('00000000-0000-4000-8000-000000000101', 'ana@example.org',   'Ana Robles Méndez', '5500000001'),
  ('00000000-0000-4000-8000-000000000102', 'luis@example.org',  'Luis Herrera Paz',  '5500000002'),
  ('00000000-0000-4000-8000-000000000103', 'sofia@example.org', 'Sofía Campos Lara', '5500000003')
ON CONFLICT (id) DO NOTHING;


-- ────────────────────────────────────────────────────────────
-- 2. Catálogo de ejemplo (nicho "alimentos": panadería, despensa y bebidas)
--    Productos inventados, sin afirmaciones de salud. Precios en centavos MXN.
-- ────────────────────────────────────────────────────────────
INSERT INTO products (name, slug, tagline, description, product_type, objective, accent_hex,
                      ingredients_combo, ingredients_list, net_content,
                      badge_cold_pressed, badge_no_sugar, badge_no_preservatives, sort_order)
VALUES
  ('Pan de masa madre', 'pan-masa-madre', 'Hogaza horneada cada mañana',
   'Pan de fermentación lenta, corteza crujiente y miga suave. Producto de ejemplo.',
   'simple', 'Panadería', '#B45309',
   'Harina · Agua · Sal', ARRAY['Harina de trigo', 'Agua', 'Sal de mar', 'Masa madre'], '800 g',
   true, true, true, 1),
  ('Galletas de avena', 'galletas-avena', 'Bolsa de 12 piezas',
   'Galletas de avena con un toque de canela. Producto de ejemplo.',
   'simple', 'Panadería', '#A16207',
   'Avena · Canela', ARRAY['Avena', 'Harina de trigo', 'Mantequilla', 'Piloncillo', 'Canela'], '250 g',
   true, false, true, 2),
  ('Granola de la casa', 'granola-casa', 'Tostada en pequeños lotes',
   'Avena tostada con nuez y semillas. Producto de ejemplo.',
   'simple', 'Despensa', '#4D7C0F',
   'Avena · Nuez · Semillas', ARRAY['Avena', 'Nuez', 'Semilla de girasol', 'Miel'], '500 g',
   true, false, true, 3),
  ('Mermelada de fresa', 'mermelada-fresa', 'Frasco de vidrio',
   'Fresa cocida a fuego lento con poca azúcar. Producto de ejemplo.',
   'simple', 'Despensa', '#BE123C',
   'Fresa · Azúcar · Limón', ARRAY['Fresa', 'Azúcar', 'Jugo de limón'], '300 g',
   true, false, true, 4),
  ('Agua de jamaica', 'agua-jamaica', 'Botella de 1 litro',
   'Agua fresca de jamaica, ligeramente endulzada. Producto de ejemplo.',
   'juice', 'Bebidas', '#9D174D',
   'Jamaica · Agua', ARRAY['Agua', 'Flor de jamaica', 'Azúcar'], '1 L',
   true, false, true, 5),
  ('Canasta de regalo', 'canasta-regalo', 'Pan, galletas, granola y mermelada',
   'Una pieza de cada producto de panadería y despensa, lista para regalar.',
   'bundle', 'Paquetes', '#475569',
   'Cuatro productos', ARRAY[]::TEXT[], '4 piezas',
   true, false, true, 10)
ON CONFLICT (slug) DO NOTHING;

-- Una variante por producto
INSERT INTO product_variants (product_id, name, sku, price_cents, net_content, sort_order)
SELECT p.id, v.name, v.sku, v.price_cents, v.net_content, 1
FROM (VALUES
  ('pan-masa-madre',  'Hogaza 800 g',   'DEMO-PAN-800',       8500, '800 g'),
  ('galletas-avena',  'Bolsa 250 g',    'DEMO-GALLETAS-250',  6000, '250 g'),
  ('granola-casa',    'Bolsa 500 g',    'DEMO-GRANOLA-500',  12000, '500 g'),
  ('mermelada-fresa', 'Frasco 300 g',   'DEMO-MERMELADA-300', 9500, '300 g'),
  ('agua-jamaica',    'Botella 1 L',    'DEMO-JAMAICA-1L',    4500, '1 L'),
  ('canasta-regalo',  'Canasta',        'DEMO-CANASTA',      29000, '4 piezas')
) AS v(slug, name, sku, price_cents, net_content)
JOIN products p ON p.slug = v.slug
ON CONFLICT (sku) DO NOTHING;

-- Inventario inicial
INSERT INTO inventory (variant_id, quantity, low_stock_threshold, auto_hide_when_empty)
SELECT pv.id,
       CASE pv.sku WHEN 'DEMO-GRANOLA-500' THEN 3 ELSE 40 END,  -- Granola con pocas existencias para la demo
       5, false
FROM product_variants pv
WHERE pv.sku LIKE 'DEMO-%'
ON CONFLICT (variant_id) DO NOTHING;

-- Composición de la canasta (1 de cada producto de panadería y despensa)
INSERT INTO bundle_items (bundle_product_id, variant_id, quantity)
SELECT (SELECT id FROM products WHERE slug = 'canasta-regalo'), pv.id, 1
FROM product_variants pv
WHERE pv.sku IN ('DEMO-PAN-800', 'DEMO-GALLETAS-250', 'DEMO-GRANOLA-500', 'DEMO-MERMELADA-300');


-- ────────────────────────────────────────────────────────────
-- 3. Zonas de entrega ficticias
-- ────────────────────────────────────────────────────────────
INSERT INTO delivery_zones (colonia, cp, is_active, notes) VALUES
  ('Zona Centro',   NULL, true, 'Zona de ejemplo'),
  ('Zona Norte',    NULL, true, NULL),
  ('Zona Sur',      NULL, true, NULL),
  ('Zona Oriente',  NULL, true, NULL),
  ('Zona Poniente', NULL, true, NULL);


-- ────────────────────────────────────────────────────────────
-- 4. Cupones de ejemplo
--    discount_value: porcentaje (10 = 10%) o, si es 'fixed', CENTAVOS (5000 = $50.00)
-- ────────────────────────────────────────────────────────────
INSERT INTO coupons (code, discount_type, discount_value, minimum_order_cents, max_uses, valid_until, description) VALUES
  ('BIENVENIDA10', 'percentage', 10,   NULL,  100, now() + interval '90 days', 'Ejemplo: 10% de descuento'),
  ('MENOS50',      'fixed',      5000, 20000, 50,  NULL,                       'Ejemplo: $50 de descuento en pedidos desde $200')
ON CONFLICT (code) DO NOTHING;


-- ────────────────────────────────────────────────────────────
-- 5. Reseñas ficticias (publicadas para que se vean en la demo)
-- ────────────────────────────────────────────────────────────
INSERT INTO reviews (product_id, customer_id, author_name, rating, body, is_published)
SELECT p.id, r.customer_id::uuid, r.author_name, r.rating, r.body, true
FROM (VALUES
  ('pan-masa-madre',  '00000000-0000-4000-8000-000000000101', 'Ana R.',   5, 'Reseña de ejemplo: la corteza queda perfecta.'),
  ('granola-casa',    '00000000-0000-4000-8000-000000000102', 'Luis H.',  4, 'Reseña de ejemplo: muy buena, un poco dulce.'),
  ('mermelada-fresa', '00000000-0000-4000-8000-000000000103', 'Sofía C.', 5, 'Reseña de ejemplo: mi favorita.')
) AS r(slug, customer_id, author_name, rating, body)
JOIN products p ON p.slug = r.slug;


-- ────────────────────────────────────────────────────────────
-- 6. Pedidos de ejemplo (para ver el panel con datos)
--    Se insertan directo con su estado final. stock_deducted = true en los
--    entregados para que, si alguien los cancela, el trigger regrese el stock.
-- ────────────────────────────────────────────────────────────
DO $$
DECLARE
  v_addr_ana  UUID;
  v_addr_luis UUID;
  v_addr_inv  UUID;
  v_pan       UUID;
  v_mermelada UUID;
  v_galletas  UUID;
  v_order     UUID;
BEGIN
  SELECT id INTO v_pan       FROM product_variants WHERE sku = 'DEMO-PAN-800';
  SELECT id INTO v_mermelada FROM product_variants WHERE sku = 'DEMO-MERMELADA-300';
  SELECT id INTO v_galletas  FROM product_variants WHERE sku = 'DEMO-GALLETAS-250';

  INSERT INTO addresses (customer_id, full_name, phone, street, exterior_number, colonia, cp)
  VALUES ('00000000-0000-4000-8000-000000000101', 'Ana Robles Méndez', '5500000001', 'Calle de los Fresnos', '14', 'Zona Centro', '00001')
  RETURNING id INTO v_addr_ana;

  INSERT INTO addresses (customer_id, full_name, phone, street, exterior_number, colonia, cp)
  VALUES ('00000000-0000-4000-8000-000000000102', 'Luis Herrera Paz', '5500000002', 'Avenida de las Palmas', '220', 'Zona Norte', '00002')
  RETURNING id INTO v_addr_luis;

  INSERT INTO addresses (customer_id, guest_session_id, full_name, phone, street, exterior_number, colonia, cp)
  VALUES (NULL, gen_random_uuid()::text, 'Diego Navarro Gil', '5500000004', 'Calle Jacarandas', '8', 'Zona Sur', '00003')
  RETURNING id INTO v_addr_inv;

  -- Pedido entregado (cliente con cuenta)
  INSERT INTO orders (order_number, customer_id, address_id, payment_method,
                      subtotal_cents, discount_cents, total_cents,
                      status, payment_status, stock_deducted, created_at)
  VALUES (generate_order_number(), '00000000-0000-4000-8000-000000000101', v_addr_ana, 'spei',
          17000, 0, 17000, 'delivered', 'paid', true, now() - interval '3 days')
  RETURNING id INTO v_order;

  INSERT INTO order_items (order_id, variant_id, quantity, unit_price_cents, total_price_cents, product_snapshot)
  VALUES (v_order, v_pan, 2, 8500, 17000,
          '{"product_name":"Pan de masa madre","variant_name":"Hogaza 800 g","accent_hex":"#B45309","is_subscription":false}');

  -- Pedido pendiente (cliente con cuenta)
  INSERT INTO orders (order_number, customer_id, address_id, payment_method,
                      subtotal_cents, discount_cents, total_cents, status, payment_status, created_at)
  VALUES (generate_order_number(), '00000000-0000-4000-8000-000000000102', v_addr_luis, 'oxxo',
          19000, 0, 19000, 'pending', 'pending', now() - interval '2 hours')
  RETURNING id INTO v_order;

  INSERT INTO order_items (order_id, variant_id, quantity, unit_price_cents, total_price_cents, product_snapshot)
  VALUES (v_order, v_mermelada, 2, 9500, 19000,
          '{"product_name":"Mermelada de fresa","variant_name":"Frasco 300 g","accent_hex":"#BE123C","is_subscription":false}');

  -- Pedido pendiente de invitado (sin cuenta)
  INSERT INTO orders (order_number, guest_name, guest_email, guest_phone, address_id, payment_method,
                      subtotal_cents, discount_cents, total_cents, status, payment_status, created_at)
  VALUES (generate_order_number(), 'Diego Navarro Gil', 'diego.navarro@example.org', '5500000004', v_addr_inv, 'spei',
          6000, 0, 6000, 'pending', 'pending', now() - interval '10 minutes')
  RETURNING id INTO v_order;

  INSERT INTO order_items (order_id, variant_id, quantity, unit_price_cents, total_price_cents, product_snapshot)
  VALUES (v_order, v_galletas, 1, 6000, 6000,
          '{"product_name":"Galletas de avena","variant_name":"Bolsa 250 g","accent_hex":"#A16207","is_subscription":false}');
END $$;
