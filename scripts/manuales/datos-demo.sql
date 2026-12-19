-- ============================================================
-- datos-demo.sql — Datos de ejemplo para las CAPTURAS de los manuales
--
-- Se aplica DESPUÉS de supabase/seed.sql, solo en una base local.
-- Todo es ficticio: nombres inventados, correos @example.org y
-- teléfonos 5500000xxx. NO lo ejecutes en producción.
--
-- Qué hace:
--   1. Agrega pedidos en cada estado y con cada forma de entrega,
--      para que las pantallas del panel se vean con datos reales.
--   2. Pone un costo de envío nacional de ejemplo.
-- ============================================================

-- 1. Más pedidos ----------------------------------------------
-- Se insertan con su estado final. Los que ya "pasaron" por confirmado
-- llevan stock_deducted = true para que, si alguien los cancela desde
-- el panel, la base regrese el inventario.
DO $$
DECLARE
  v_sofia   UUID := '00000000-0000-4000-8000-000000000103';
  v_ana     UUID := '00000000-0000-4000-8000-000000000101';
  v_pan       UUID;
  v_granola   UUID;
  v_jamaica   UUID;
  v_canasta   UUID;
  v_dir     UUID;
  v_pedido  UUID;
BEGIN
  SELECT id INTO v_pan     FROM product_variants WHERE sku = 'DEMO-PAN-800';
  SELECT id INTO v_granola FROM product_variants WHERE sku = 'DEMO-GRANOLA-500';
  SELECT id INTO v_jamaica FROM product_variants WHERE sku = 'DEMO-JAMAICA-1L';
  SELECT id INTO v_canasta FROM product_variants WHERE sku = 'DEMO-CANASTA';

  -- Confirmado: recoger en tienda, pagado en línea (Stripe)
  INSERT INTO orders (order_number, customer_id, payment_method, payment_provider_id,
                      subtotal_cents, discount_cents, total_cents, delivery_mode,
                      status, payment_status, stock_deducted, created_at)
  VALUES (generate_order_number(), v_sofia, 'stripe', 'cs_test_ejemplo_manual',
          29000, 0, 29000, 'recoger', 'confirmed', 'paid', true, now() - interval '5 hours')
  RETURNING id INTO v_pedido;
  INSERT INTO order_items (order_id, variant_id, quantity, unit_price_cents, total_price_cents, product_snapshot)
  VALUES (v_pedido, v_canasta, 1, 29000, 29000,
          '{"product_name":"Canasta de regalo","variant_name":"Canasta","accent_hex":"#475569","is_subscription":false}');

  -- Preparando: envío a todo el país, pagado con Mercado Pago, con cupón
  INSERT INTO addresses (customer_id, full_name, phone, street, exterior_number, colonia, ciudad, estado, cp)
  VALUES (v_ana, 'Ana Robles Méndez', '5500000001', 'Calle Hidalgo', '45', 'Centro', 'Puebla', 'Puebla', '72000')
  RETURNING id INTO v_dir;
  INSERT INTO orders (order_number, customer_id, address_id, payment_method, payment_provider_id,
                      subtotal_cents, discount_cents, shipping_cents, total_cents, delivery_mode,
                      coupon_id, status, payment_status, stock_deducted, created_at)
  VALUES (generate_order_number(), v_ana, v_dir, 'mercadopago', 'mp_ejemplo_manual',
          25000, 2500, 15000, 37500, 'envio',
          (SELECT id FROM coupons WHERE code = 'BIENVENIDA10'),
          'preparing', 'paid', true, now() - interval '1 day')
  RETURNING id INTO v_pedido;
  INSERT INTO order_items (order_id, variant_id, quantity, unit_price_cents, total_price_cents, product_snapshot)
  VALUES (v_pedido, v_granola, 1, 12000, 12000,
          '{"product_name":"Granola de la casa","variant_name":"Bolsa 500 g","accent_hex":"#4D7C0F","is_subscription":false}'),
         (v_pedido, v_jamaica, 1, 4500, 4500,
          '{"product_name":"Agua de jamaica","variant_name":"Botella 1 L","accent_hex":"#9D174D","is_subscription":false}'),
         (v_pedido, v_pan, 1, 8500, 8500,
          '{"product_name":"Pan de masa madre","variant_name":"Hogaza 800 g","accent_hex":"#B45309","is_subscription":false}');

  -- Listo: a domicilio en zona, pago por transferencia (SPEI), invitada
  INSERT INTO addresses (guest_session_id, full_name, phone, street, exterior_number, colonia, cp, referencias)
  VALUES (gen_random_uuid()::text, 'Valeria Ortiz Soto', '5500000005', 'Calle Magnolias', '31', 'Zona Poniente', '00005', 'Portón verde')
  RETURNING id INTO v_dir;
  INSERT INTO orders (order_number, guest_name, guest_email, guest_phone, address_id, payment_method,
                      subtotal_cents, discount_cents, total_cents, delivery_mode,
                      status, payment_status, stock_deducted, notes, created_at)
  VALUES (generate_order_number(), 'Valeria Ortiz Soto', 'valeria.ortiz@example.org', '5500000005', v_dir, 'spei',
          17000, 0, 17000, 'zonas', 'ready', 'pending', true, 'Entregar después de las 4 pm', now() - interval '3 hours')
  RETURNING id INTO v_pedido;
  INSERT INTO order_items (order_id, variant_id, quantity, unit_price_cents, total_price_cents, product_snapshot)
  VALUES (v_pedido, v_pan, 2, 8500, 17000,
          '{"product_name":"Pan de masa madre","variant_name":"Hogaza 800 g","accent_hex":"#B45309","is_subscription":false}');

  -- Cancelado: OXXO, invitado
  INSERT INTO orders (order_number, guest_name, guest_email, guest_phone, payment_method,
                      subtotal_cents, discount_cents, total_cents, delivery_mode,
                      status, payment_status, created_at)
  VALUES (generate_order_number(), 'Jorge Salinas Vega', 'jorge.salinas@example.org', '5500000006', 'oxxo',
          4500, 0, 4500, 'recoger', 'cancelled', 'pending', now() - interval '2 days')
  RETURNING id INTO v_pedido;
  INSERT INTO order_items (order_id, variant_id, quantity, unit_price_cents, total_price_cents, product_snapshot)
  VALUES (v_pedido, v_jamaica, 1, 4500, 4500,
          '{"product_name":"Agua de jamaica","variant_name":"Botella 1 L","accent_hex":"#9D174D","is_subscription":false}');
END $$;

-- 2. Costo del envío a todo el país: $150 (se guarda en centavos)
INSERT INTO app_config (key, value, label)
VALUES ('shipping_flat_cents', '15000', 'Costo de envío nacional (centavos)')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
