# Decisiones por defecto

**Español** · [English](en/DECISIONES.md) · [简体中文](zh-CN/DECISIONES.md) · [日本語](ja/DECISIONES.md) · [Português](pt-BR/DECISIONES.md) · [Deutsch](de/DECISIONES.md)

Cómo viene configurada Tienda Abierta al instalarla y por qué. Cada decisión se
puede cambiar; aquí se dice dónde.

| # | Decisión | Valor por defecto | Dónde se cambia |
|---|---|---|---|
| 1 | Pago en línea | Apagado | `PAGOS_EN_LINEA` en la tienda |
| 2 | Tipo de negocio | `generico` | `NEXT_PUBLIC_NICHO` en las dos apps |
| 3 | Entrega | La que sugiere el nicho | `NEXT_PUBLIC_ENTREGA` |
| 4 | Costo del envío nacional | 0 (gratis) si no se define | Panel → Configuración, o `NEXT_PUBLIC_COSTO_ENVIO` |
| 5 | Primera cuenta admin | Solo con `CLAVE_INSTALACION` | Variable del panel |
| 6 | Marca sin código | Variables `NEXT_PUBLIC_*` | Hosting de cada app |
| 7 | Instalación de la base | Un solo archivo SQL | `supabase/instalacion-completa.sql` |
| 8 | Hosting | Lo elige quien instala | README, "Dónde publicarla" |
| 9 | Aviso de privacidad | Plantilla con nota visible | Variables de datos legales y revisión de un abogado |
| 10 | Respaldos automáticos | Apagados | Secretos `RESPALDO_DB_URL` y `RESPALDO_CLAVE` en GitHub ([OPERACION.md](./OPERACION.md)) |
| 11 | Identidad visual | Neutra, con el tema Lino | Panel → Apariencia |

---

## 1. El pago en línea viene apagado

**Por qué**: cobrar en línea implica abrir cuenta con un proveedor, aceptar sus
comisiones y sus términos, y manejar devoluciones. Esa decisión es del dueño de
la tienda, no del software. Apagado, la tienda funciona completa: recibe el
pedido y avisa para cobrar por fuera, que es como empiezan muchos comercios.

**Cómo se diseñó para que encenderlo sea seguro**:
- Si falta una llave, la tienda no se cae: sigue sin pago en línea y lo anota en
  el log (solo nombres de variables).
- Stripe pide el secreto del webhook como obligatorio: sin él no hay forma segura
  de saber que un pago es real. En Mercado Pago es recomendado, porque la tienda
  siempre confirma el pago consultando su API con el token.
- El aviso solo marca "Pagado" si la firma es válida y el monto es exactamente el
  total del pedido.
- El aviso no cambia el estado del pedido ni el inventario: eso sigue pasando por
  `cambiar_estado_pedido()` desde el panel, como cualquier otro pedido.
- Si el cobro no se puede crear, el pedido no se borra: queda pendiente.
- Solo `fetch` y `node:crypto`, sin SDKs: menos dependencias que mantener y el
  mismo patrón para agregar otro proveedor.

## 2. Nicho genérico por defecto

**Por qué**: el proyecto nació como una tienda de un giro muy concreto, pero la
mayoría de quien lo instale vende otra cosa. Con `generico` la tienda no habla de
ingredientes ni sellos hasta que el dueño elija un nicho que los use.

- El ejemplo de comida se conserva como nicho `alimentos`, y `seed.sql` trae una
  panadería y despensa de ejemplo para quien quiera ver la tienda llena en local.
- No se borró ninguna columna: los datos que un nicho no usa se ocultan, no se
  pierden. Cambiar de nicho no rompe nada.
- Se agregó el tipo de producto `simple` sin quitar `shot`, `juice` ni `bundle`
  (migración 006), para no romper datos existentes.

## 3. Entrega según el nicho

**Por qué**: una tienda de barrio entrega en su colonia; una de ropa o artesanías
manda paquetería a todo el país. Cada nicho sugiere lo más común y
`NEXT_PUBLIC_ENTREGA` lo sobreescribe.

- `generico` sugiere `recoger` y `zonas`: lo más simple de operar sin contratar
  paquetería.
- El servidor valida el modo, la dirección y el costo; el navegador solo propone.
- El envío nacional es un costo fijo, no una cotización con paqueterías: es lo
  que un comercio pequeño puede operar sin integraciones. Una cotización por peso
  o destino sería una extensión.
- El cupón descuenta productos, no el envío: así el costo de paquetería no
  depende de promociones.

## 4. El costo del envío vive en el panel y en una variable

**Por qué**: el dueño quiere cambiar el costo sin volver a desplegar (panel), pero
quien instala quiere dejarlo listo desde el primer día (variable). El panel gana
porque es el cambio más reciente y consciente. Vacío en los dos = envío gratis.

## 5. La primera cuenta admin necesita `CLAVE_INSTALACION`

**Por qué**: `/instalar` se abre sin sesión (todavía no hay cuentas). Sin una
clave, cualquiera que encuentre la URL antes que el dueño podría quedarse con el
panel. Con la clave:

- Solo quien tiene acceso al hosting (donde se escribe la variable) puede crear
  la primera cuenta.
- La comparación es en tiempo constante y hay un límite de intentos.
- En cuanto existe un admin el formulario desaparece para siempre y la página
  deja de mostrar detalles sin sesión de admin.
- Se recomienda borrar la variable después.

Las demás cuentas del equipo se siguen creando desde Supabase (manual técnico,
4.2): agregar gestión de usuarios al panel queda como siguiente paso.

## 6. La marca se cambia con variables `NEXT_PUBLIC_*`

**Por qué**: un emprendedor puede escribir variables en el formulario de su
hosting, pero no editar un archivo TypeScript. Prioridad: variable > preset del
nicho > valor por defecto (documentada en `packages/shared/site-config.ts`).

- Costo: Next.js copia estas variables al compilar, así que cada cambio pide un
  nuevo despliegue. Se eligió así porque no agrega consultas a la base en cada
  página. Los textos que cambian seguido (portada) ya viven en el panel
  (*Contenido*).
- Los colores y fuentes ya no van aquí: se eligen en el panel (*Apariencia*, ver
  la decisión 11).

## 7. La base se instala con un solo archivo SQL

**Por qué**: la CLI de Supabase pide terminal, Docker o `supabase link`. Pegar un
archivo en el SQL Editor lo puede hacer cualquiera. El archivo se genera de las
migraciones (no se edita a mano) y CI revisa que esté al día y que corra completo
en una base nueva, en una sola petición como el SQL Editor.

- Las migraciones siguen siendo la fuente de verdad para programadores
  (`supabase db push`).
- Ninguna migración usa el valor nuevo de un enum en el mismo archivo donde se
  crea: Postgres no lo permite dentro de una misma transacción, y el SQL Editor
  corre todo junto.

## 8. El hosting lo elige quien instala

**Por qué**: las condiciones de los planes gratuitos cambian y ninguno es
perfecto para una tienda que vende (ver el README). El proyecto incluye botón de
Vercel, `render.yaml` para Render e instrucciones para Netlify, y documenta lo
que cada uno dice hoy con su fuente, sin recomendar uno por encima de otro.
`netlify.toml` no se incluye porque no sirve de forma simple para dos apps en el
mismo repositorio.

## 9. El aviso de privacidad es una plantilla

**Por qué**: el texto legal depende de qué hace cada negocio con los datos y de
la ley que le aplica. El proyecto da una base (LFPDPPP, México) con los datos del
negocio en variables, muestra una nota visible mientras no se llenen y menciona
al proveedor de pago cuando el pago en línea está activo. Siempre debe revisarlo
un abogado antes de vender.

## 10. Respaldos automáticos apagados

**Por qué:** el respaldo lleva datos personales de tus clientes. El flujo
`.github/workflows/respaldo.yml` no hace nada hasta que agregas sus dos secretos;
cuando se activa, cifra cada respaldo con una contraseña que solo tú conoces y lo
conserva 7 días. Úsalo solo en un repositorio privado. Supabase Free no hace
respaldos.


## 11. Identidad visual propia y editor de apariencia

El proyecto nació de una tienda real con marca propia. Para que la versión
abierta no copie esa identidad, se cambió por una neutra: tema claro "Lino",
fuentes libres de Google, marca con la inicial del nombre y un catálogo de
ejemplo nuevo (panadería y despensa). Cada instalación cambia su apariencia sin
programar en **Panel → Apariencia** (5 temas, 5 colores, 2 fuentes, esquinas,
productos por fila y orden de la portada).

- Se guarda en `app_config` (llave `apariencia`), que ya tenía una lista de
  llaves públicas; la migración 007 suma esta.
- Los valores pasan siempre por `normalizarApariencia`: solo colores `#RRGGBB` y
  opciones fijas llegan al CSS.
- La tienda lee la apariencia con una copia de 10 segundos para no consultar la
  base en cada visita.
