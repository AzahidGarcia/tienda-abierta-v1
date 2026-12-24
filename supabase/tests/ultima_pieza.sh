#!/usr/bin/env bash
# ============================================================
# La última pieza: 100 pedidos la quieren y el equipo los confirma a la vez.
# Debe confirmarse uno y rechazarse 99, sin dejar existencias negativas.
# Al cancelar el pedido confirmado, la pieza regresa sola.
#
# Se corre contra una base de PRUEBA recién migrada y con seed.sql cargado
# (crea pedidos de prueba y no los quita). Usa las variables PG* de psql:
#
#   bash supabase/tests/ultima_pieza.sh
# ============================================================
set -euo pipefail

PEDIDOS=100
SALIDA=$(mktemp -d)
sql() { psql -v ON_ERROR_STOP=1 -qAt -c "$1"; }

# Cambia el estado de un pedido con la sesión de alguien del equipo, igual que el panel.
STAFF=$(sql "SELECT id FROM staff_profiles WHERE is_active LIMIT 1")
cambiar() {
  PGOPTIONS="-c request.jwt.claim.sub=$STAFF -c role=authenticated" \
    psql -qAt -c "SELECT cambiar_estado_pedido('$1', '$2')"
}

esperar() { # descripción, valor real, valor esperado
  if [ "$2" != "$3" ]; then echo "FALLA: $1 (salió $2, se esperaba $3)"; exit 1; fi
  echo "ok: $1"
}

# Un producto con una sola pieza y 100 pedidos pendientes que la quieren.
VARIANTE=$(sql "SELECT variant_id FROM inventory ORDER BY variant_id LIMIT 1")
sql "UPDATE inventory SET quantity = 1 WHERE variant_id = '$VARIANTE'"
sql "WITH nuevos AS (
       INSERT INTO orders (order_number, guest_name, guest_email, subtotal_cents, total_cents)
       SELECT 'ULTIMA-' || n, 'Prueba', 'prueba@example.org', 100, 100 FROM generate_series(1, $PEDIDOS) n
       RETURNING id)
     INSERT INTO order_items (order_id, variant_id, quantity, unit_price_cents, total_price_cents)
     SELECT id, '$VARIANTE', 1, 100, 100 FROM nuevos"

# Todos a la vez: cada confirmación es su propia conexión en segundo plano.
for PEDIDO in $(sql "SELECT id FROM orders WHERE order_number LIKE 'ULTIMA-%'"); do
  cambiar "$PEDIDO" confirmed > "$SALIDA/$PEDIDO" 2>&1 &
done
wait || true

# Se cuentan los rechazos por su mensaje, para no confundirlos con otra falla.
RECHAZADOS=$(cat "$SALIDA"/* | grep -c 'Inventario insuficiente' || true)
esperar "un solo pedido confirmado" "$(sql "SELECT count(*) FROM orders WHERE order_number LIKE 'ULTIMA-%' AND status = 'confirmed'")" 1
esperar "los demás se rechazan por falta de existencias" "$RECHAZADOS" $((PEDIDOS - 1))
esperar "la existencia queda en cero" "$(sql "SELECT quantity FROM inventory WHERE variant_id = '$VARIANTE'")" 0

# Al cancelar el que sí pasó, la pieza vuelve.
GANADOR=$(sql "SELECT id FROM orders WHERE order_number LIKE 'ULTIMA-%' AND status = 'confirmed'")
cambiar "$GANADOR" cancelled > /dev/null
esperar "al cancelar, la pieza regresa" "$(sql "SELECT quantity FROM inventory WHERE variant_id = '$VARIANTE'")" 1

echo "La última pieza: todo pasó"
