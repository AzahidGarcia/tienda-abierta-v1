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
