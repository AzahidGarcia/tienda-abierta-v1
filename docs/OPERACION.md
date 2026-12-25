# Operación: respaldos, monitoreo y recuperación

**Español** · [English](en/OPERACION.md) · [简体中文](zh-CN/OPERACION.md) · [日本語](ja/OPERACION.md) · [Português](pt-BR/OPERACION.md) · [Deutsch](de/OPERACION.md)

Guía corta para quien mantiene una instalación en producción. Revísala una vez
al mes y después de cualquier incidente.

## 1. Respaldos de la base de datos

Supabase solo hace respaldos diarios automáticos en planes de pago, y la
recuperación a un punto exacto (PITR) es un complemento aparte. En el plan
gratuito **no hay respaldos**: hazlos tú.

Respaldo manual (requiere la cadena de conexión de *Project Settings → Database*):

```bash
# Esquema y datos por separado, comprimidos y con fecha
pg_dump "$DB_URL" --schema=public --schema-only -Fc -f "respaldo_esquema_$(date +%F).dump"
pg_dump "$DB_URL" --schema=public --data-only   -Fc -f "respaldo_datos_$(date +%F).dump"
```

- Guarda los respaldos **cifrados** (por ejemplo `gpg -c archivo.dump`) y fuera
  de Supabase. Contienen nombres, teléfonos y direcciones de clientes: nunca en un repo, un chat o una
  carpeta compartida sin cifrar.
- Las imágenes de productos en Storage no van en
  `pg_dump`. Descárgalas con la CLI de Supabase o desde el panel.
- Frecuencia sugerida: diaria si hay movimiento diario; al menos semanal.
- Conserva 4 semanales y 3 mensuales; borra los más viejos.


### Respaldo automático con GitHub (opcional)

El repositorio trae `.github/workflows/respaldo.yml`. Viene **apagado**: no hace
nada hasta que agregas dos secretos en *Settings > Secrets and variables > Actions*:

- `RESPALDO_DB_URL`: la cadena de conexión de Supabase (*Connect > Session pooler*).
- `RESPALDO_CLAVE`: una contraseña larga para cifrar (guárdala en un gestor de
  contraseñas; sin ella el respaldo no se puede abrir).

Cada día hace `pg_dump`, lo cifra con `gpg` y lo deja 7 días como *artifact* del
run (Actions > Respaldo > el run del día > *respaldo-cifrado*). Úsalo solo en un
repositorio **privado** y baja los respaldos que quieras conservar más tiempo.
Para abrir uno: `gpg -d respaldo_AAAA-MM-DD.dump.gpg > respaldo.dump` y luego
`pg_restore`. No incluye las imágenes de Storage.

## 2. Probar que el respaldo sirve (cada mes)

Un respaldo que nunca se restauró no está probado.

```bash
supabase start && supabase db reset          # base local vacía con las migraciones
pg_restore --data-only --disable-triggers -d "$LOCAL_DB_URL" respaldo_datos_AAAA-MM-DD.dump
psql "$LOCAL_DB_URL" -c "select count(*) from orders; select count(*) from customers;"
```

## 3. Si algo se rompe

1. **Contén:** si hay una fuga o un acceso indebido, desactiva la cuenta del
   panel (`staff_profiles.is_active = false`) y rota las llaves en Supabase
   (*Project Settings → API*) y el webhook de Slack si se expuso.
2. **Mide:** revisa `inventory_adjustments` y `notification_log`, y los logs
   de Vercel y de Supabase (*Logs → API / Auth / Postgres*).
3. **Restaura** solo lo necesario desde el respaldo más reciente.
4. **Avisa:** la LFPDPPP pide informar de inmediato a las personas afectadas
   cuando una vulneración afecte de forma significativa sus derechos.
5. **Anota** qué pasó y qué cambió para que no se repita.

## 4. Monitoreo mínimo

| Qué | Cómo |
|---|---|
| El sitio responde | Un monitor externo gratuito (UptimeRobot, Better Stack) a la tienda (`/`) y al panel (`/login`) cada 5 min. |
| Errores del servidor | Logs de Vercel; para alertas, conecta Sentry o un *log drain*. |
| Uso de la base | *Supabase → Reports*: conexiones, CPU y tamaño. |

## 5. Retención de datos personales

El sistema todavía no borra datos de forma automática. Mientras tanto:

- Pedidos de invitados: conserva nombre, teléfono y dirección solo el tiempo
  que necesites para facturación y aclaraciones (sugerido: 2 años) y después
  anonimízalos.
- `notification_log`: depura lo que tenga más de 6 meses.
- Atiende las solicitudes ARCO que lleguen al correo de
  `NEXT_PUBLIC_CORREO_PRIVACIDAD` (el correo del aviso de privacidad) en un máximo de 20 días hábiles.
