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
