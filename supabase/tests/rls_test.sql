-- ============================================================
-- Pruebas de permisos (RLS) de la tienda. Se corren contra una base
-- recién migrada y con supabase/seed.sql cargado:
--
--   supabase db reset
--   psql "$DB_URL" -f supabase/tests/rls_test.sql
--
-- Cada prueba lanza un error si falla. Todo corre en una transacción que
-- se deshace al final: no cambia ningún dato.
-- ============================================================
\set ON_ERROR_STOP on
BEGIN;

-- Ayuda: actuar como anónimo o como un cliente (simula el JWT de Supabase)
CREATE OR REPLACE FUNCTION pg_temp.como(rol text, uid text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claim.sub', uid, true);
  PERFORM set_config('request.jwt.claim.role', rol, true);
  PERFORM set_config('role', rol, true);
END $$;

CREATE OR REPLACE FUNCTION pg_temp.esperar(condicion boolean, mensaje text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  IF NOT coalesce(condicion, false) THEN RAISE EXCEPTION 'FALLA: %', mensaje; END IF;
  RAISE NOTICE 'ok: %', mensaje;
END $$;

-- 1. Anónimo: ve el catálogo, pero no pedidos, direcciones, cupones ni secretos
SELECT pg_temp.como('anon', '');
SELECT pg_temp.esperar((SELECT count(*) FROM public.products) > 0, 'anon ve productos');
SELECT pg_temp.esperar((SELECT count(*) FROM public.orders) = 0, 'anon no ve pedidos');
SELECT pg_temp.esperar((SELECT count(*) FROM public.addresses) = 0, 'anon no ve direcciones');
SELECT pg_temp.esperar((SELECT count(*) FROM public.coupons) = 0, 'anon no lista cupones');
SELECT pg_temp.esperar((SELECT count(*) FROM public.app_config WHERE key = 'slack_webhook_url') = 0,
  'anon no lee el webhook de Slack');

-- 1b. El costo de envío (migración 006) es público; los demás ajustes no
RESET role;
INSERT INTO public.app_config (key, value, label) VALUES ('shipping_flat_cents', '9900', 'Costo de envío')
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
INSERT INTO public.app_config (key, value, label) VALUES ('prueba_privada', '"x"', 'No pública')
  ON CONFLICT (key) DO NOTHING;
SELECT pg_temp.como('anon', '');
SELECT pg_temp.esperar((SELECT count(*) FROM public.app_config WHERE key = 'shipping_flat_cents') = 1,
  'anon lee el costo de envío');
SELECT pg_temp.esperar((SELECT count(*) FROM public.app_config WHERE key = 'prueba_privada') = 0,
  'anon no lee ajustes fuera de la lista pública');

-- 1c. La apariencia (migración 007) es pública para leer, pero anon no la escribe
RESET role;
INSERT INTO public.app_config (key, value, label) VALUES ('apariencia', '{"tema":"lino"}', 'Apariencia')
  ON CONFLICT (key) DO NOTHING;
SELECT pg_temp.como('anon', '');
SELECT pg_temp.esperar((SELECT count(*) FROM public.app_config WHERE key = 'apariencia') = 1,
  'anon lee la apariencia');
DO $$
BEGIN
  UPDATE public.app_config SET value = '{"tema":"pirata"}' WHERE key = 'apariencia';
EXCEPTION WHEN insufficient_privilege THEN NULL;
END $$;
SELECT pg_temp.esperar((SELECT value->>'tema' FROM public.app_config WHERE key = 'apariencia') = 'lino',
  'anon no cambia la apariencia');

-- 2. Anónimo no puede crear pedidos (solo el checkout del servidor)
DO $$
BEGIN
  BEGIN
    INSERT INTO public.orders (order_number, subtotal_cents, total_cents, payment_status)
    VALUES ('PED-FALSO', 100, 100, 'paid');
    RAISE EXCEPTION 'FALLA: anon creó un pedido';
  EXCEPTION WHEN insufficient_privilege THEN
    RAISE NOTICE 'ok: anon no crea pedidos';
  END;
END $$;

-- 3. Un cliente ve solo sus pedidos y no puede publicar reseñas directo
SELECT pg_temp.como('authenticated', '00000000-0000-4000-8000-000000000101');
SELECT pg_temp.esperar(
  (SELECT count(*) FROM public.orders WHERE customer_id <> auth.uid() OR customer_id IS NULL) = 0,
  'cliente ve solo sus pedidos');
DO $$
BEGIN
  BEGIN
    INSERT INTO public.reviews (product_id, customer_id, author_name, rating, is_published)
    SELECT id, auth.uid(), 'Prueba', 5, true FROM public.products LIMIT 1;
    RAISE EXCEPTION 'FALLA: cliente publicó una reseña sin revisión';
  EXCEPTION WHEN insufficient_privilege OR check_violation THEN
    RAISE NOTICE 'ok: reseñas pasan por revisión';
  END;
END $$;

-- 4. Un cliente no puede cambiar el estado ni el total de un pedido
DO $$
DECLARE n int;
BEGIN
  UPDATE public.orders SET payment_status = 'paid', total_cents = 0 WHERE customer_id = auth.uid();
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN RAISE EXCEPTION 'FALLA: cliente modificó su pedido'; END IF;
  RAISE NOTICE 'ok: cliente no modifica pedidos';
EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE 'ok: cliente no modifica pedidos';
END $$;

-- 5. Pedidos (migración 006): el modo de entrega solo acepta valores conocidos
RESET role;
DO $$
BEGIN
  BEGIN
    UPDATE public.orders SET delivery_mode = 'dron' WHERE id = (SELECT id FROM public.orders LIMIT 1);
    RAISE EXCEPTION 'FALLA: se guardó un modo de entrega desconocido';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'ok: delivery_mode solo acepta zonas, recoger o envio';
  END;
  BEGIN
    UPDATE public.orders SET shipping_cents = -1 WHERE id = (SELECT id FROM public.orders LIMIT 1);
    RAISE EXCEPTION 'FALLA: se guardó un envío negativo';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'ok: shipping_cents no acepta negativos';
  END;
END $$;

-- 6. Un cliente no puede marcar su pedido como pagado (eso solo lo hace el
--    aviso del proveedor de pago, con la llave de servicio)
SELECT pg_temp.como('authenticated', '00000000-0000-4000-8000-000000000101');
DO $$
DECLARE n int;
BEGIN
  UPDATE public.orders SET payment_status = 'paid', payment_provider_id = 'falso' WHERE customer_id = auth.uid();
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN RAISE EXCEPTION 'FALLA: cliente marcó su pedido como pagado'; END IF;
  RAISE NOTICE 'ok: cliente no marca pedidos como pagados';
EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE 'ok: cliente no marca pedidos como pagados';
END $$;

-- 7. Idioma de cada persona (migración 008): cada quien lee y escribe solo su fila
RESET role;
INSERT INTO public.idioma_usuario (user_id, idioma) VALUES ('00000000-0000-4000-8000-000000000102', 'ja');
SELECT pg_temp.como('authenticated', '00000000-0000-4000-8000-000000000101');
INSERT INTO public.idioma_usuario (user_id, idioma) VALUES (auth.uid(), 'de')
  ON CONFLICT (user_id) DO UPDATE SET idioma = EXCLUDED.idioma;
UPDATE public.idioma_usuario SET idioma = 'pt-BR' WHERE user_id = auth.uid();
SELECT pg_temp.esperar((SELECT idioma FROM public.idioma_usuario WHERE user_id = auth.uid()) = 'pt-BR',
  'cliente guarda y cambia su idioma');
SELECT pg_temp.esperar((SELECT count(*) FROM public.idioma_usuario) = 1,
  'cliente ve solo su fila de idioma');
DO $$
DECLARE n int;
BEGIN
  UPDATE public.idioma_usuario SET idioma = 'en' WHERE user_id = '00000000-0000-4000-8000-000000000102';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN RAISE EXCEPTION 'FALLA: cliente cambió el idioma de otra persona'; END IF;
  DELETE FROM public.idioma_usuario WHERE user_id = '00000000-0000-4000-8000-000000000102';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN RAISE EXCEPTION 'FALLA: cliente borró el idioma de otra persona'; END IF;
  BEGIN
    INSERT INTO public.idioma_usuario (user_id, idioma) VALUES ('00000000-0000-4000-8000-000000000103', 'en');
    RAISE EXCEPTION 'FALLA: cliente guardó un idioma a nombre de otra persona';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    UPDATE public.idioma_usuario SET idioma = 'klingon' WHERE user_id = auth.uid();
    RAISE EXCEPTION 'FALLA: se guardó un idioma desconocido';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  RAISE NOTICE 'ok: cliente no toca el idioma de otros ni guarda idiomas desconocidos';
END $$;
RESET role;
SELECT pg_temp.esperar((SELECT idioma FROM public.idioma_usuario WHERE user_id = '00000000-0000-4000-8000-000000000102') = 'ja',
  'el idioma de otra persona sigue igual');

-- 7b. Anónimo no lee idiomas de nadie, pero sí el idioma general
INSERT INTO public.app_config (key, value, label) VALUES ('idioma_general', '"en"', 'Idioma general de la plataforma')
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
SELECT pg_temp.como('anon', '');
SELECT pg_temp.esperar((SELECT count(*) FROM public.idioma_usuario) = 0, 'anon no lee idiomas de las personas');
SELECT pg_temp.esperar((SELECT value #>> '{}' FROM public.app_config WHERE key = 'idioma_general') = 'en',
  'anon lee el idioma general');

-- 7c. Personal que no es admin no cambia el idioma general (ni otros ajustes)
RESET role;
INSERT INTO public.staff_profiles (id, full_name, role, is_active)
  VALUES ('00000000-0000-4000-8000-000000000103', 'Personal de prueba', 'staff', true)
  ON CONFLICT (id) DO UPDATE SET role = 'staff', is_active = true;
SELECT pg_temp.como('authenticated', '00000000-0000-4000-8000-000000000103');
SELECT pg_temp.esperar(public.is_staff() AND NOT public.is_admin(), 'la cuenta de prueba es personal, no admin');
DO $$
DECLARE n int;
BEGIN
  UPDATE public.app_config SET value = '"de"' WHERE key = 'idioma_general';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN RAISE EXCEPTION 'FALLA: personal no admin cambió el idioma general'; END IF;
  BEGIN
    INSERT INTO public.app_config (key, value) VALUES ('prueba_personal', '"x"');
    RAISE EXCEPTION 'FALLA: personal no admin creó un ajuste';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  RAISE NOTICE 'ok: personal no admin no escribe app_config';
EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE 'ok: personal no admin no escribe app_config';
END $$;
RESET role;
SELECT pg_temp.esperar((SELECT value #>> '{}' FROM public.app_config WHERE key = 'idioma_general') = 'en',
  'el idioma general sigue igual');

-- 7d. Al borrar la cuenta se borra su idioma
DELETE FROM auth.users WHERE id = '00000000-0000-4000-8000-000000000102';
SELECT pg_temp.esperar((SELECT count(*) FROM public.idioma_usuario WHERE user_id = '00000000-0000-4000-8000-000000000102') = 0,
  'borrar la cuenta borra su idioma');

RESET role;
ROLLBACK;
\echo 'Pruebas de RLS: todas pasaron'
