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
