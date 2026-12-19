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
