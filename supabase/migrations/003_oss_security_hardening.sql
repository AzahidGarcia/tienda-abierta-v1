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
