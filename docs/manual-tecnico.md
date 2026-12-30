# Manual técnico · Tienda Abierta

**Español** · [English](en/manual-tecnico.md) · [简体中文](zh-CN/manual-tecnico.md) · [日本語](ja/manual-tecnico.md) · [Português](pt-BR/manual-tecnico.md) · [Deutsch](de/manual-tecnico.md)

Para quien instala, despliega o mantiene Tienda Abierta. Trae diagramas de la
arquitectura y de los flujos, y capturas reales de la instalación guiada. Las
secciones 4, 5, 12 a 14 y 19 sirven también sin programar; las demás suponen que
sabes usar una terminal y Git, no que conoces este código. El uso diario (tienda
y panel) está en el [manual de usuario](manual-usuario.md).

**Índice**

1. [Cómo está armado](#1-cómo-está-armado)
2. [Stack gratuito y sus límites](#2-stack-gratuito-y-sus-límites)
3. [Instalación local](#3-instalación-local)
4. [Instalación en producción, paso a paso](#4-instalación-en-producción-paso-a-paso)
5. [Variables de entorno](#5-variables-de-entorno)
6. [Correo: confirmar cuenta y recuperar contraseña](#6-correo-confirmar-cuenta-y-recuperar-contraseña)
7. [Verificación en dos pasos](#7-verificación-en-dos-pasos)
8. [Respaldos y recuperación](#8-respaldos-y-recuperación)
9. [Mapa de dependencias y `npm run impacto`](#9-mapa-de-dependencias-y-npm-run-impacto)
10. [Pruebas y revisión automática](#10-pruebas-y-revisión-automática)
11. [Problemas comunes](#11-problemas-comunes)
12. [Nichos y personalización sin código](#12-nichos-y-personalización-sin-código)
13. [Modos de entrega](#13-modos-de-entrega)
14. [Pago en línea (opcional)](#14-pago-en-línea-opcional)
15. [Capturas de los manuales](#15-capturas-de-los-manuales)
16. [Glosario técnico](#16-glosario-técnico)
17. [Apariencia: temas y tokens de diseño](#17-apariencia-temas-y-tokens-de-diseño)
18. [Cómo pedirle a una IA que te ayude a editarlo o adaptarlo a tu negocio](#18-cómo-pedirle-a-una-ia-que-te-ayude-a-editarlo-o-adaptarlo-a-tu-negocio)
19. [Asistente de IA](#19-asistente-de-ia)
20. [Idiomas](#20-idiomas)
21. [Requisitos y dispositivos compatibles](#requisitos-y-dispositivos-compatibles-resumen)

### Ruta rápida: ¿por dónde empiezo?

```mermaid
flowchart TD
  A[Quiero usar Tienda Abierta] --> B{"¿Sabes usar una terminal y Git?"}
  B -- No --> C["Camino sin programar (README)<br/>Supabase + hosting con botón"]
  C --> D["4.0 Pegar instalacion-completa.sql en Supabase"]
  D --> E["4.3 Desplegar tienda y panel con el botón del hosting"]
  E --> F["4.0 Abrir /instalar y crear la primera cuenta"]
  B -- Sí --> G{"¿Para probar o para producción?"}
  G -- Probar --> H["3. Instalación local con Supabase CLI y Docker"]
  G -- Producción --> I["4.1 a 4.3 Instalación con la CLI"]
  F --> J["Después: 12. Nicho · 13. Entrega · 6. Correo · 14. Pago en línea"]
  I --> J
```

> [!WARNING]
> Nunca corras `supabase/seed.sql` en producción (crea cuentas de ejemplo con una
> contraseña conocida) y nunca pongas la llave `service_role` en el navegador ni en
> un repositorio público.

---

## 1. Cómo está armado

```mermaid
flowchart LR
  C["Clientes<br/>celular o PC"] --> SF
  E["Equipo<br/>celular, tableta o PC"] --> BO
  subgraph SF["storefront/ · Next.js 16 · :3000"]
    SF1["Catálogo, ficha, carrito"]
    SF2["checkout.ts<br/>recalcula precios, stock y cupón"]
    SF3["/api/pagos-en-linea/aviso"]
    SF4["Mi cuenta"]
  end
  subgraph BO["backoffice/ · Next.js 16 · :3001"]
    BO1["proxy.ts<br/>solo staff activo"]
    BO2["Pedidos, inventario, productos,<br/>cupones, contenido, configuración"]
    BO3["/instalar"]
  end
  SH["packages/shared<br/>dinero, cupones, estados,<br/>entrega, nichos, firmas de pago"]
  SF -.-> SH
  BO -.-> SH
  subgraph SB["Supabase (un solo proyecto)"]
    DB[("Postgres + RLS<br/>cambiar_estado_pedido()")]
    AU[Auth: clientes y staff]
    ST[Storage: imágenes]
  end
  SF --> SB
  BO --> SB
  PAY["Stripe o Mercado Pago<br/>(opcional)"]
  SF2 -. "crea el cobro" .-> PAY
  PAY -. "aviso firmado" .-> SF3
  BO2 -. "pedido nuevo" .-> SL["Slack (opcional)"]
```

**Un pedido, de principio a fin:**

```mermaid
sequenceDiagram
  participant N as Navegador
  participant A as checkout.ts (servidor)
  participant D as Postgres
  participant L as Panel
  N->>A: Carrito, datos, entrega, cupón, forma de pago
  A->>D: Lee precios, existencias, cupón y zonas (no confía en el navegador)
  A->>D: Inserta orders + order_items con la llave de servicio
  A-->>N: "Pedido recibido" o la página del proveedor de pago
  L->>D: cambiar_estado_pedido(id, 'confirmed')
  D->>D: Valida la transición y, con el trigger, descuenta inventario
  L->>D: preparing, ready, delivered (o cancelled: el trigger devuelve stock)
```

**Tablas principales:**

```mermaid
erDiagram
  customers ||--o{ orders : "hace"
  customers ||--o{ addresses : "guarda"
  addresses ||--o{ orders : "se entrega en"
  coupons ||--o{ orders : "descuenta"
  orders ||--|{ order_items : "contiene"
  product_variants ||--o{ order_items : "se vende como"
  products ||--|{ product_variants : "tiene"
  product_variants ||--|| inventory : "existencias"
  product_variants ||--o{ inventory_adjustments : "historial"
  products ||--o{ bundle_items : "paquete"
  products ||--o{ reviews : "reseñas"
  staff_profiles }o--|| AUTH_USERS : "es"
  customers }o--|| AUTH_USERS : "es"
```

Además: `delivery_zones` (zonas de entrega), `app_config` (ajustes como el costo
de envío), `cms_content` (textos de la portada), `product_images`,
`notification_log` y las tablas de suscripciones (apagadas).

- **Monorepo con npm workspaces**: un solo `npm install` en la raíz.
- **El checkout no confía en el navegador.** `storefront/app/actions/checkout.ts`
  recalcula precios, inventario y cupón en el servidor y crea el pedido con la
  llave de servicio.
- **Una sola autoridad para los estados de pedido**: la función SQL
  `cambiar_estado_pedido()` (migración 004) valida cada transición. Un trigger
  descuenta el inventario al confirmar y lo devuelve al cancelar.
  `packages/shared/estados-pedido.ts` es la copia para la interfaz, y una prueba
  verifica que coincidan.
- **Staff**: tabla `staff_profiles` (roles `admin` y `staff`). `backoffice/proxy.ts`
  saca del panel a quien no sea staff activo, y cada página y acción vuelve a
  revisar con `requireStaff()` o `requireAdmin()` (`backoffice/lib/auth.ts`).
- **Pago en línea opcional y apagado por defecto** (sección 14). Sin él, el pedido
  queda *Pendiente* y la tienda cobra por fuera. Con él, Stripe o Mercado Pago
  cobran y su aviso marca el pago; el estado del pedido lo sigue avanzando el equipo.
- **Un mismo código para varios negocios**: el nicho (`NEXT_PUBLIC_NICHO`) decide
  categorías, textos de ejemplo y qué datos de producto se muestran (sección 12).
- Las suscripciones tienen tablas pero están apagadas
  (`features.subscriptions` en `packages/shared/site-config.ts`).

---

## 2. Stack gratuito y sus límites

Cifras leídas en las páginas oficiales el 18 de diciembre de 2026. Revísalas antes
de decidir: cambian sin aviso.

| Pieza | Servicio | Qué da gratis | Qué hay que saber |
|---|---|---|---|
| Base, Auth y archivos | Supabase Free | 500 MB de base, 1 GB de archivos, 5 GB de transferencia, 50,000 usuarios activos al mes, 2 proyectos activos | **Sin respaldos automáticos** (sección 8). El proyecto **se pausa tras 1 semana sin actividad**. |
| Correo de cuenta | SMTP propio (Resend, Brevo o Gmail) | Resend: 3,000 al mes y 100 al día con dominio verificado. Brevo: 300 al día. Gmail personal: hasta 500 al día. | El correo de Supabase **no llega a tus clientes** (sección 6). |
| Tienda y panel | Vercel Hobby | Plan gratuito con límites mensuales | Sus términos (sección 4) limitan Hobby a **uso personal o no comercial** ([vercel.com/terms](https://vercel.com/terms)). Una tienda que vende es uso comercial: usa Vercel Pro u otro hosting. |
| Tienda y panel (alternativa) | Render Free | 750 horas al mes por espacio de trabajo | Se duerme tras 15 minutos sin visitas y tarda cerca de un minuto en despertar. Render dice "Do not use them for production applications" ([render.com/docs/free](https://render.com/docs/free)). |
| Tienda y panel (alternativa) | Netlify Free | 300 créditos al mes, límite fijo, sin recarga automática | La página lo describe como ideal para experimentos pequeños; ni la página de precios ni la de planes mencionan uso comercial ([precios](https://netlify.com/pricing), [planes](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/)). |
| Tienda y panel (alternativa) | Cloudflare Workers Free (con OpenNext) | 100,000 peticiones al día | 10 ms de CPU por petición: prueba el checkout completo antes de mudarte. |
| Avisos de pedido | Slack (webhook entrante) | Incluido en Slack gratuito | Opcional. |
| Dominio | Cualquier registrador | — | Tiene costo anual. Lo necesitas para un correo con buena entrega. |

Nota honesta: con el stack 100 % gratuito la tienda funciona para pruebas y para
volumen bajo, pero el hosting de una tienda que vende no cae en el plan gratuito
de Vercel, y Render Free se duerme. Es la pieza que hoy obliga a pagar o a
escoger con cuidado. **Quién decide el hosting**: quien instala la tienda; el
código no depende de ninguno.

El pago en línea (sección 14) no tiene cuota mensual en este proyecto: cada
proveedor cobra su propia comisión por venta, que fija él y cambia con el tiempo.

---

## 3. Instalación local

Requisitos: Node.js 20.9 o más, [Supabase CLI](https://supabase.com/docs/guides/cli) y Docker.

```bash
git clone <este-repo> && cd tienda-abierta-v1
supabase init && supabase start          # imprime URL y llaves locales
supabase db reset                        # migraciones + datos de ejemplo ficticios

npm install                              # UNA vez, en la raíz
cp storefront/.env.example storefront/.env.local
cp backoffice/.env.example backoffice/.env.local   # pega URL y llaves en ambos
npm run dev:tienda                       # http://localhost:3000
npm run dev:panel                        # http://localhost:3001 (otra terminal)
```

Staff de ejemplo: `admin@example.org` / `dev-password-123` (solo local). Los
correos locales se ven en Inbucket/Mailpit, en la dirección que imprime `supabase start`.

Los datos de ejemplo (`seed.sql`) son de una panadería con despensa y bebidas: pon `NEXT_PUBLIC_NICHO=alimentos`
en los dos `.env.local` para que categorías y fichas coincidan.

---

## 4. Instalación en producción, paso a paso

Usa **dos proyectos de Supabase**: pruebas y producción.

### 4.0 Instalación guiada (sin terminal)

El camino corto, sin CLI ni terminal (el mismo del README):

1. Crea el proyecto de Supabase.
2. *SQL Editor*: pega completo `supabase/instalacion-completa.sql` y presiona **Run**,
   una sola vez, en un proyecto nuevo. Ese archivo junta todas las migraciones en
   orden; se regenera con `npm run sql:instalacion` y CI revisa que esté al día.
3. Despliega tienda y panel (botones del README o sección 4.3) con las variables
   de la sección 5. En el panel agrega `CLAVE_INSTALACION`.
4. Abre `https://<tu-panel>/instalar`.

**Lista de verificación de `/instalar`**. Cada renglón sale con ✓ (listo),
✗ (falta) o ! (revisar). Solo muestra sí o no y NOMBRES de variables, nunca valores:

![Revisión de /instalar sobre una base recién creada](img/instalacion/instalar-1-revision.png)

| Renglón | Qué revisa |
|---|---|
| Variables de Supabase | Que el panel tenga `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`. |
| Base de datos | Que existan las tablas y las columnas de la migración 006. |
| Cuenta de administración | Si ya hay una cuenta `admin` activa en `staff_profiles`. |
| Clave de instalación | Que exista `CLAVE_INSTALACION` mientras no haya admin; después, que la borres. |
| Tipo de negocio | El nicho activo (`NEXT_PUBLIC_NICHO`). |
| Modos de entrega | Los modos activos y si faltan zonas de entrega. |
| Pago en línea | Le pregunta a la tienda (`<NEXT_PUBLIC_SITE_URL>/api/pagos-en-linea/estado`) qué proveedor tiene y qué variables le faltan. |
| Correo (SMTP) | Recordatorio: no se puede revisar desde aquí (sección 6). |
| Aviso de privacidad | Si sigue siendo la plantilla. |

**Primera cuenta**: mientras no exista ningún admin, `/instalar` muestra un
formulario (clave de instalación, nombre, correo y contraseña de 12 caracteres o
más). Solo funciona si `CLAVE_INSTALACION` existe en el panel y la clave escrita
coincide; se permiten 5 intentos por IP cada 15 minutos. Crea el usuario ya
confirmado en Supabase Auth y su fila en `staff_profiles` con rol `admin`.
Cuando ya hay un admin, el formulario desaparece: sin sesión, la página solo dice
que el sistema está instalado; con sesión de admin, muestra la lista completa.

| Formulario de la primera cuenta | Resultado |
|---|---|
| ![Formulario de la primera cuenta](img/instalacion/instalar-2-formulario.png) | ![Cuenta de administración creada](img/instalacion/instalar-3-listo.png) |

> [!IMPORTANT]
> Después de crear la cuenta, borra `CLAVE_INSTALACION` del hosting del panel y
> vuelve a desplegar. `/instalar` te lo recuerda con un **!** mientras exista.

### 4.1 Supabase

1. Crea el proyecto en [supabase.com](https://supabase.com) y guarda la contraseña
   de la base en un gestor de contraseñas.
2. Aplica las migraciones, con la CLI:
   ```bash
   supabase login
   supabase link --project-ref <ID-del-proyecto>
   supabase db push
   ```
   o sin terminal, pegando `supabase/instalacion-completa.sql` en *SQL Editor*
   (sección 4.0). **No corras `seed.sql` en producción.**
3. *Authentication → URL Configuration*:
   - **Site URL**: `https://tu-tienda.mx`
   - **Redirect URLs**: `https://tu-tienda.mx/**` y `https://panel.tu-tienda.mx/**`
4. *Authentication*: activa **Confirm email** y **Secure password change** en el
   proveedor Email. Deja permitido el registro (los clientes crean su cuenta).
5. Configura el correo (sección 6) e instala las plantillas de `docs/correos/`.
6. *Project Settings → API*: copia la URL, la llave `anon` y la `service_role`.

### 4.2 Primera cuenta del panel

Lo más fácil es `/instalar` (sección 4.0). A mano, desde Supabase:

1. *Authentication → Users → Add user*: correo y contraseña, con **Auto Confirm User**.
2. Con su `UID`, en *SQL Editor*:
   ```sql
   INSERT INTO public.staff_profiles (id, full_name, role, is_active)
   VALUES ('<UID>', 'Nombre Apellido', 'admin', true);
   ```
3. Para más personas del equipo repite con `role = 'staff'` (o `'admin'` si
   deben ver *Configuración*). Para quitar el acceso: `is_active = false`.

### 4.3 Tienda y panel

Dos proyectos en el hosting, los dos apuntando al mismo Supabase:

| Proyecto | Root Directory | Dominio sugerido |
|---|---|---|
| Tienda | `storefront/` | `tu-tienda.mx` |
| Panel | `backoffice/` | `panel.tu-tienda.mx` |

En Vercel deja activado *Include files outside the root directory* (viene así por
defecto): las dos apps importan `packages/shared`. Configura las variables de la
sección 5 en cada proyecto.

**Render**: `render.yaml` (Blueprint) crea los dos servicios web con
`npm ci && npm run build -w storefront` / `-w backoffice` y
`npm run start -w storefront` / `-w backoffice`. El botón del README lo usa; te
pide cada variable secreta al crearlo.

**Netlify**: `netlify.toml` no sirve de forma simple para dos apps en un mismo
repositorio, así que no se incluye. Crea dos sitios desde el mismo repositorio:
uno con *Base directory* `storefront` y otro con `backoffice`, y las variables de
la sección 5 en cada uno.

Las variables `NEXT_PUBLIC_*` se copian al código al compilar: cada vez que
cambies una, vuelve a desplegar.

### 4.4 Antes de abrir

- Llena `NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO` y
  `NEXT_PUBLIC_CORREO_PRIVACIDAD`, y **pide a un abogado que revise** el aviso de
  privacidad: es una plantilla y lo dice en la propia página mientras no tenga tus datos.
- Si usas el modo `zonas`, da de alta las zonas de entrega en *Configuración*.
- Abre `/instalar` con tu sesión de admin y revisa que no quede ningún ✗.
- Haz una compra de prueba, avánzala hasta *Entregado* y revisa el inventario.
- Crea una cuenta de cliente con un correo real: el correo de confirmación debe
  llegar en español y el enlace debe abrir *Mi cuenta*.

---

## 5. Variables de entorno

Cada `.env.example` (tienda y panel) explica línea por línea de dónde sale cada
valor. Resumen:

| Variable | Tienda | Panel | Para qué | ¿Secreta? |
|---|:-:|:-:|---|---|
| **Obligatorio** | | | | |
| `NEXT_PUBLIC_SUPABASE_URL` | ✓ | ✓ | URL del proyecto | No |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✓ | ✓ | Llave pública; RLS protege los datos | No |
| `SUPABASE_SERVICE_ROLE_KEY` | ✓ | ✓ | Salta RLS. Tienda: crear pedidos y validar cupones. Panel: después de `requireStaff()` y en `/instalar` | **Sí** |
| `CLAVE_INSTALACION` | | ✓ | Crear la primera cuenta admin en `/instalar`. Bórrala después | **Sí** |
| **Marca y nicho** (mismos valores en las dos apps) | | | | |
| `NEXT_PUBLIC_NICHO` | ✓ | ✓ | `generico` (por defecto), `alimentos`, `ropa`, `artesanias`, `abarrotes`, `belleza` | No |
| `NEXT_PUBLIC_NOMBRE_NEGOCIO` | ✓ | ✓ | Nombre de la tienda | No |
| `NEXT_PUBLIC_ESLOGAN` | ✓ | | Frase bajo el nombre (vacío = la del nicho) | No |
| `NEXT_PUBLIC_CIUDAD` | ✓ | | Ciudad del pie de página | No |
| `NEXT_PUBLIC_CORREO_CONTACTO` | ✓ | | Correo público | No |
| `NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO`, `NEXT_PUBLIC_CORREO_PRIVACIDAD` | ✓ | ✓ | Aviso de privacidad (el panel solo revisa si ya se llenó) | No |
| **Entrega** | | | | |
| `NEXT_PUBLIC_ENTREGA` | ✓ | ✓ | Modos activos separados por coma: `zonas,recoger,envio` (vacío = los del nicho) | No |
| `NEXT_PUBLIC_DIRECCION_TIENDA` | ✓ | | Dirección para "Recoger en tienda" | No |
| `NEXT_PUBLIC_COSTO_ENVIO` | ✓ | | Costo del envío nacional en pesos (el panel puede cambiarlo y gana) | No |
| **Pago en línea** (sección 14) | | | | |
| `PAGOS_EN_LINEA` | ✓ | | `desactivado` (por defecto), `stripe` o `mercadopago` | No |
| `NEXT_PUBLIC_SITE_URL` | ✓ | ✓ | URL pública de la TIENDA. En la tienda: páginas de regreso y aviso. En el panel: revisar el pago desde `/instalar` | No |
| `PAGOS_MONEDA` | ✓ | | Moneda del cobro (MXN por defecto) | No |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | ✓ | | Stripe | **Sí** |
| `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET` | ✓ | | Mercado Pago (el secreto del webhook es opcional pero recomendado) | **Sí** |
| **Opcional** | | | | |
| `SLACK_WEBHOOK_URL` | ✓ | ✓ | Aviso de pedidos en Slack. Vacío = no se envía | **Sí** |
| `NEXT_PUBLIC_APP_URL` | | ✓ | URL pública del panel | No |
| **Asistente de IA** (sección 19, opcional) | | | | |
| `ASISTENTE_PROVEEDOR` | | ✓ | `desactivado` (por defecto), `openai`, `anthropic`, `gemini` o `demo` | No |
| `ASISTENTE_MODELO` | | ✓ | Nombre del modelo (obligatorio salvo con `demo`) | No |
| `ASISTENTE_LLAVE` | | ✓ | Llave del proveedor (obligatoria con `anthropic` y `gemini`; los modelos locales no la usan) | **Sí** |
| `ASISTENTE_URL` | | ✓ | Dirección base de la API (vacío = la del proveedor; para APIs compatibles y modelos locales) | No |
| `ASISTENTE_MAX_TOKENS` | | ✓ | Largo máximo de cada respuesta (vacío = 800) | No |

Nunca pongas una llave secreta con prefijo `NEXT_PUBLIC_`: todo lo que lo lleva
termina en el navegador. Y recuerda: las `NEXT_PUBLIC_*` se copian al compilar,
así que después de cambiarlas hay que volver a desplegar.

---

## 6. Correo: confirmar cuenta y recuperar contraseña

**Respuesta corta: las dos funciones están implementadas y funcionan en el plan
gratuito, pero solo después de conectar un servidor de correo (SMTP) propio, que
también puede ser gratuito.**

### Por qué hace falta

El correo que trae Supabase, según su documentación, **no es para producción**:
solo entrega a direcciones que sean miembros del equipo del proyecto en Supabase
y permite 2 correos por hora. Un cliente que se registra nunca recibiría la
confirmación y no podría entrar. Con SMTP propio configurado desde el panel, el
límite sube a 30 correos por hora (ajustable en *Authentication → Rate Limits*).

### Opciones gratuitas

| Opción | Límite gratis | Necesitas |
|---|---|---|
| Resend | 3,000 al mes, 100 al día | Dominio propio verificado (registros DNS) |
| Brevo | 300 al día | Verificar el remitente; con dominio propio la entrega es mejor |
| Gmail | 500 al día (cuenta personal) | Verificación en dos pasos en Google y una contraseña de aplicación. Para empezar; una tienda conviene que use su dominio. |

Para una tienda con muchos registros al día, 100 correos diarios (Resend) puede
quedarse corto en una campaña: Brevo da más margen gratis.

### Configurarlo (ejemplo con Resend)

1. Crea la cuenta, agrega tu dominio y crea los registros DNS que pide.
2. Crea una API key.
3. Supabase → *Authentication → Emails → SMTP Settings*: host `smtp.resend.com`,
   puerto `465`, usuario `resend`, contraseña: la API key. Remitente
   `no-responder@tu-tienda.mx`.
4. Instala las plantillas de `docs/correos/` (ver su README).

### Cómo funciona en el código

| Paso | Archivo |
|---|---|
| Registro con `signUp` (nombre en metadatos, destino `/auth/confirm?next=/account`) | `storefront/components/account/storefront-login-form.tsx` |
| Pedir recuperación (`resetPasswordForEmail`) | `storefront/components/account/recuperar-form.tsx`, `backoffice/components/auth/recuperar-form.tsx` |
| Validar el enlace: `token_hash` con `verifyOtp` (cualquier dispositivo) o `code` (mismo navegador) | `storefront/app/auth/confirm/route.ts`, `backoffice/app/auth/confirm/route.ts` |
| Crear la fila de `customers` al confirmar | `storefront/lib/cliente.ts` |
| Definir la contraseña nueva | `/account/nueva-contrasena` y `/login/nueva-contrasena` |
| Reglas compartidas (destino seguro, largo mínimo) | `packages/shared/rutas.ts` |

`/auth/callback` se conserva como alias de `/auth/confirm` para correos viejos.

---

## 7. Verificación en dos pasos

Supabase incluye TOTP (código de una app autenticadora) gratis en todos los planes.
**Tienda Abierta todavía no la usa.** Para el panel vale la pena: quien entra ahí
ve datos de clientes y cambia pedidos. Consultorio Abierto ya la implementa
(`lib/mfa.ts`, `/seguridad`, `/verificar-2fa` y la migración 047); el mismo
patrón aplica aquí sobre `staff_profiles`. Para clientes no se recomienda: agrega
fricción a la compra.

---

## 8. Respaldos y recuperación

El plan gratuito de Supabase **no incluye respaldos automáticos**. El procedimiento
completo (respaldo, cifrado, prueba de restauración, incidentes y retención de
datos) está en [OPERACION.md](./OPERACION.md).

```bash
pg_dump "$DB_URL" --schema=public --data-only -Fc -f "respaldo_datos_$(date +%F).dump"
```

Las imágenes de Storage van aparte.

---

## 9. Mapa de dependencias y `npm run impacto`

- **`docs/MAPA.md`** se genera solo: para cada módulo central (lista en
  `scripts/mapa/config.json`) muestra cada función exportada, cuántas veces se usa
  y qué archivo y función la llama (Página, API, Acción, Componente, Módulo o Infra).
  Al final lista las funciones SQL, sus triggers y políticas, y qué llama a qué.
- **`npm run impacto -- <función>`** sigue la cadena completa hacia arriba y lista
  las pantallas y APIs que hay que volver a probar.

```bash
npm install                      # el mapa usa el TypeScript del proyecto
npm run impacto -- safeNextPath
```

```
Impacto de cambiar safeNextPath (packages/shared/rutas.ts)

↳ backoffice/app/auth/confirm/route.ts → GET [API] (línea 14)
↳ storefront/app/auth/confirm/route.ts → GET [API] (línea 18)

Puntos de entrada afectados (2): pantallas, APIs y acciones que debes volver a probar:
  - API: backoffice/app/auth/confirm/route.ts
  - API: storefront/app/auth/confirm/route.ts
```

Flujo al cambiar una regla:

1. `npm run impacto -- <función>` y anota qué probar.
2. Haz el cambio y prueba esas pantallas.
3. `npm run mapa` y sube `docs/MAPA.md` en el mismo commit.

CI corre `npm run mapa:check` y falla si el mapa quedó viejo. Un módulo central
nuevo se agrega en `scripts/mapa/config.json`.

---

## 10. Pruebas y revisión automática

| Qué | Cómo |
|---|---|
| Reglas compartidas (dinero, cupones, estados, rutas, nichos, entrega, firmas de pago, asistente de IA) | `npm test` |
| Tipos | `npm run type-check` |
| Lint | `npm run lint` |
| Permisos (RLS) | `psql "$DB_URL" -f supabase/tests/rls_test.sql` |
| La última pieza (100 pedidos a la vez) | `bash supabase/tests/ultima_pieza.sh` en una base de prueba con `max_connections` de 150 o más |
| Mapa al día | `npm run mapa:check` |
| Archivo de instalación al día | `npm run sql:instalacion:check` |
| De punta a punta en navegadores reales (Playwright) | `e2e/README.md` |

CI (`.github/workflows/ci.yml`) corre todo en cada push, más las migraciones y
RLS sobre un Postgres limpio (`supabase/tests/supabase-shim.sql` imita lo mínimo
de Supabase) y la instalación completa en una segunda base, pegada en una sola
petición como lo hace el SQL Editor.

```mermaid
flowchart LR
  P[push o pull request] --> A["apps<br/>type-check, lint, test,<br/>mapa:check, sql:instalacion:check, build"]
  P --> D["db<br/>migraciones + RLS<br/>+ instalación completa"]
  P --> E["e2e<br/>Supabase local, tienda y panel,<br/>6 navegadores y pantallas"]
  A --> V{¿Todo verde?}
  D --> V
  E --> V
  V -- Sí --> M[Se puede unir a main]
  V -- No --> X[Se corrige en la rama]
```

---

## 11. Problemas comunes

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| El cliente se registra y nunca llega la confirmación | Sin SMTP propio | Sección 6 |
| "Email address not authorized" | Sin SMTP propio | Sección 6 |
| El enlace del correo cae en la página de inicio | Falta la dirección en *Redirect URLs* | Sección 4.1 paso 3 |
| "El enlace del correo no es válido o ya expiró" | Ya se usó o venció | Pedir otro |
| "Tu cuenta no tiene acceso al panel" | No está en `staff_profiles` o está inactiva | Sección 4.2 |
| "Lo sentimos, todavía no entregamos en esa zona" | Zona sin dar de alta | *Configuración → Zonas de entrega* |
| Un pedido no avanza de estado | La transición no está permitida o no hay inventario | Revisa el mensaje; la tabla vive en `cambiar_estado_pedido()` |
| CI falla en `mapa:check` | Cambiaste una regla sin regenerar el mapa | `npm run mapa` |
| CI falla en `sql:instalacion:check` | Agregaste una migración sin regenerar el archivo | `npm run sql:instalacion` |
| Cambié una variable `NEXT_PUBLIC_*` y no se ve | Se copian al compilar | Vuelve a desplegar |
| El panel muestra categorías distintas a la tienda | `NEXT_PUBLIC_NICHO` distinto en cada app | Pon el mismo valor en las dos y vuelve a desplegar |
| No aparece "Pagar en línea ahora" | Falta una variable del pago | Log de la tienda (`[pagos] ... faltan: ...`) o `/instalar` |
| El pago se hizo pero el pedido sigue "Pendiente" de pago | El aviso no llegó o la firma no coincide | Sección 14.5 |
| `/instalar` dice "El sistema ya está instalado" | Ya hay un admin | Entra con esa cuenta para ver la lista |

---

## 12. Nichos y personalización sin código

Un solo código sirve para distintos negocios. `NEXT_PUBLIC_NICHO` (en la tienda y en
el panel, con el mismo valor) elige un *preset* de `packages/shared/nichos.ts`:

| Nicho | Para qué negocio | Variante | Secciones de la ficha | Entrega sugerida |
|---|---|---|---|---|
| `generico` (por defecto) | Cualquier comercio | Presentación | Advertencias | recoger, zonas |
| `alimentos` | Panadería, despensa, bebidas, comida hecha en casa (los datos de ejemplo) | Presentación | Ingredientes, tabla nutricional, sellos, contenido neto, advertencias | zonas, recoger |
| `ropa` | Ropa y accesorios | Talla | Advertencias | envio, recoger |
| `artesanias` | Artesanías y regalos | Modelo | Advertencias | envio, recoger |
| `abarrotes` | Tienda de barrio | Presentación | Ingredientes, tabla nutricional, sellos, contenido neto, advertencias | zonas, recoger |
| `belleza` | Belleza y cuidado personal | Presentación | Ingredientes, sellos, contenido neto, advertencias | envio, recoger |

Cada preset define: eslogan y descripción de ejemplo, categorías (nombre y color),
cómo se llama la variante, las etiquetas de los tipos de producto, qué secciones
de la ficha se muestran, el texto de cada sello y los modos de entrega sugeridos.
La descripción y *Modo de uso y cuidados* no dependen del preset: la ficha las muestra
en todos los nichos si el producto las tiene.

**Prioridad** (la documenta `packages/shared/site-config.ts`): gana la variable
`NEXT_PUBLIC_*` si tiene algo escrito; si no, el preset del nicho; si no, el valor
por defecto del archivo.

**Qué se cambia sin código**:

| Quiero cambiar... | Dónde |
|---|---|
| Nombre, eslogan, ciudad, correo, datos legales | Variables `NEXT_PUBLIC_*` (sección 5) y volver a desplegar |
| Tipo de negocio (categorías, fichas) | `NEXT_PUBLIC_NICHO` |
| Textos e imagen de la portada, "Acerca de nosotros" | Panel → *Contenido* |
| Productos, precios, existencias, cupones | Panel |
| Zonas de entrega y costo de envío | Panel → *Configuración* |
| Colores, fuentes, esquinas, productos por fila, orden de la portada | Panel → *Apariencia* (sección [17](#17-apariencia-temas-y-tokens-de-diseño)) |

**Tipos de producto**: la base tiene `simple` (normal, migración 006), `juice`
(bebida), `shot` (se conserva por compatibilidad; ningún nicho lo ofrece) y
`bundle` (paquete). Cada nicho decide cuáles
ofrece y cómo se llaman; un producto viejo con otro tipo se sigue mostrando.

**Datos que un nicho no usa**: se ocultan en la tienda y en el panel, pero no se
borran de la base. Si cambias de nicho, reaparecen.

**Agregar un nicho**: copia un preset en `nichos.ts`, cambia nombre y textos, y
agrégalo a `NOMBRES_NICHO`. Corre `npm test` (revisa que el preset esté completo).

---

## 13. Modos de entrega

`NEXT_PUBLIC_ENTREGA` (por ejemplo `zonas,recoger`) enciende los modos; vacío =
los del nicho. La regla vive en `packages/shared/entrega.ts` y el checkout del
servidor la vuelve a aplicar: el navegador solo propone.

| Modo | Qué pide al cliente | Costo | Qué configura la tienda |
|---|---|---|---|
| `zonas` | Dirección y una zona de la lista | Sin costo | Zonas en Panel → *Configuración* |
| `recoger` | Nada de dirección | Sin costo | `NEXT_PUBLIC_DIRECCION_TIENDA` (la ve el cliente) |
| `envio` | Dirección completa con ciudad y estado; cualquier CP mexicano válido | Costo fijo | Panel → *Configuración* (gana) o `NEXT_PUBLIC_COSTO_ENVIO` en pesos |

El pedido guarda `delivery_mode` y `shipping_cents`; `total_cents` ya incluye el
envío. El cupón descuenta solo los productos, no el envío. Los pedidos anteriores
a la migración 006 quedan como `zonas` con envío 0.

---

## 14. Pago en línea (opcional)

Apagado por defecto. Cuando está apagado o le falta algo, la tienda funciona como
siempre ("Te contactaremos para el pago") y el motivo queda en el log de la tienda
(solo nombres de variables).

### 14.1 Cómo funciona

1. El cliente elige **Pagar en línea ahora**. El servidor crea el pedido
   (`payment_method` = `stripe` o `mercadopago`, `payment_status` = `pending`),
   crea el cobro con referencia = id del pedido y lo manda a la página del proveedor.
2. Si el cobro no se puede crear, el pedido **no se pierde**: queda pendiente y el
   cliente ve que lo contactarán.
3. El proveedor avisa a `/api/pagos-en-linea/aviso`. La tienda verifica la firma
   (400 si no es válida), busca el pedido, compara el monto con `total_cents` (si
   no coincide, no lo marca pagado y deja una ALERTA en el log) y marca
   `payment_status` como `paid` o `failed`. Si el mismo aviso llega dos veces, no
   cambia nada.
4. El aviso **no cambia el estado del pedido**: el equipo lo confirma en el panel,
   donde ve "Pagado" y el proveedor.
5. El cliente regresa a `/pago/gracias` o `/pago/cancelado`. Llegar a esas
   páginas no prueba nada: solo el aviso firmado marca el pago.

```mermaid
sequenceDiagram
  actor C as Cliente
  participant T as Tienda (servidor)
  participant P as Stripe o Mercado Pago
  participant D as Postgres
  C->>T: Enviar pedido con "Pagar en línea ahora"
  T->>D: orders: status pending, payment_status pending
  T->>P: Crear cobro (referencia = id del pedido, monto = total_cents)
  P-->>C: Página de pago del proveedor
  C->>P: Paga
  P->>T: POST /api/pagos-en-linea/aviso (firmado)
  T->>T: Verifica la firma (400 si no es válida)
  T->>D: Compara el monto con total_cents
  alt coincide
    T->>D: payment_status = paid
  else no coincide
    T->>T: ALERTA en el log, no marca pagado
  end
  P-->>C: Regresa a /pago/gracias o /pago/cancelado
```

Código: `storefront/lib/pagos-en-linea/` (interfaz `ProveedorPago` en `tipos.ts`,
un adaptador por proveedor, solo `fetch` y `node:crypto`) y
`packages/shared/firmas-pago.ts` (verificación de firmas, con pruebas).

### 14.2 Stripe

1. Crea tu cuenta en [stripe.com](https://stripe.com). Empieza en **modo de prueba**
   (sandbox): las llaves empiezan con `sk_test_`.
2. *Developers → API keys*: copia la **Secret key** en `STRIPE_SECRET_KEY`.
3. *Workbench → Webhooks → Create an event destination*: elige **Your account**,
   formato de carga **Snapshot** (la tienda lee el objeto completo; no elijas
   "Thin"), y los eventos `checkout.session.completed`,
   `checkout.session.async_payment_succeeded` y `checkout.session.async_payment_failed`.
   Destino: *Webhook endpoint* con la URL `https://<tu-tienda>/api/pagos-en-linea/aviso`.
4. Copia el **Signing secret** (`whsec_...`) en `STRIPE_WEBHOOK_SECRET`.
5. En la tienda: `PAGOS_EN_LINEA=stripe` y `NEXT_PUBLIC_SITE_URL=https://<tu-tienda>`.
   Vuelve a desplegar.

Fuentes: [docs.stripe.com/webhooks](https://docs.stripe.com/webhooks) y
[crear una Checkout Session](https://docs.stripe.com/api/checkout/sessions/create).

### 14.3 Mercado Pago

1. En *Tus integraciones* de Mercado Pago Developers crea una aplicación de
   Checkout Pro.
2. *Credenciales de prueba*: copia el **Access Token** en `MERCADOPAGO_ACCESS_TOKEN`.
3. *Webhooks*: URL `https://<tu-tienda>/api/pagos-en-linea/aviso`, evento **Pagos**.
   Copia la **clave secreta** en `MERCADOPAGO_WEBHOOK_SECRET` (opcional, recomendada:
   sin ella cualquiera puede llamar a la URL, aunque la tienda siempre confirma el
   pago preguntándole a Mercado Pago con tu token).
4. En la tienda: `PAGOS_EN_LINEA=mercadopago` y `NEXT_PUBLIC_SITE_URL`. Vuelve a desplegar.

Mercado Pago solo acepta URLs `https`: en local (`http://localhost`) no habrá
regreso automático ni aviso; prueba en tu hosting. Las notificaciones viejas tipo
IPN (`?topic=...`) se ignoran.

Fuentes: [crear preferencia](https://www.mercadopago.com.br/developers/es/reference/online-payments/checkout-pro-preferences/create-preference/post),
[consultar pago](https://www.mercadopago.com.mx/developers/es/reference/payments/_payments_id/get),
[notificaciones](https://www.mercadopago.com.br/developers/es/docs/checkout-pro/payment-notifications) y
[firma x-signature](https://www.mercadopago.com.mx/developers/en/docs/checkout-api-orders/optional-notifications).

### 14.4 Modo prueba y modo real

- Con llaves de prueba no se mueve dinero: usa las tarjetas de prueba de cada proveedor.
- Para cobrar de verdad cambia **las dos llaves** (la secreta y la del webhook) por
  las de producción y vuelve a desplegar. En Stripe el destino del webhook de
  producción es otro y tiene otro secreto.
- **Comisiones**: las fija cada proveedor y cambian; revísalas en su sitio. Este
  proyecto no cobra nada por venta.
- **Moneda**: `PAGOS_MONEDA` (MXN por defecto) debe ser una que tu cuenta acepte.
- **Hosting**: lo decide quien instala. El aviso necesita que la tienda esté
  publicada con `https` y despierta (en Render Free el primer aviso puede tardar
  mientras el servicio despierta; el proveedor reintenta).

### 14.5 Si algo no cuadra

| Síntoma | Qué revisar |
|---|---|
| No aparece "Pagar en línea ahora" | `/instalar` o el log de la tienda: `[pagos] ... faltan: ...` |
| Cliente pagó y sigue "Pendiente" | En el proveedor, el historial del webhook: URL correcta, respuesta 200. Un 400 = secreto equivocado. |
| ALERTA de monto en el log | El monto cobrado no coincide con el total: revisa el cobro en el proveedor antes de entregar. |
| Pago "Fallido" | El proveedor rechazó el cobro; el pedido sigue pendiente para cobrarlo por fuera. |

---

## 15. Capturas de los manuales

Las imágenes de `docs/img/` son capturas reales tomadas con Playwright sobre una
base local con datos inventados (`supabase/seed.sql` más
`scripts/manuales/datos-demo.sql`, que agrega nombres de ejemplo, pedidos en cada
estado y un costo de envío). Para regenerarlas después de cambiar pantallas:

1. Levanta Supabase local, la tienda y el panel como en `e2e/README.md`, con
   `NEXT_PUBLIC_NICHO=alimentos`, `NEXT_PUBLIC_ENTREGA=zonas,recoger,envio`,
   `PAGOS_EN_LINEA=stripe` (llaves falsas), una `NEXT_PUBLIC_DIRECCION_TIENDA` de ejemplo
   y, en el panel, `ASISTENTE_PROVEEDOR=demo` (la captura del asistente sale en modo demo).
2. `supabase db reset` (base vacía, sin seed).
3. `cd e2e && npx playwright test -c playwright.capturas.config.ts --project=instalacion`
4. Carga los datos: `psql "$DB_URL" -f supabase/seed.sql -f scripts/manuales/datos-demo.sql`
5. `npx playwright test -c playwright.capturas.config.ts --project=escritorio --project=celular`
   (necesita `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` locales).
6. Aligera las imágenes: `python3 scripts/manuales/optimizar-imagenes.py docs/img` (necesita Pillow).

| Carpeta | Contenido |
|---|---|
| `docs/img/escritorio/` | Tienda y panel a 1280×800 (las de página completa, más altas). |
| `docs/img/celular/` | Tienda y panel en iPhone 13 (390×844). |
| `docs/img/instalacion/` | El asistente `/instalar` sobre una base vacía. |

---

## 16. Glosario técnico

| Término | Significado |
|---|---|
| App Router | Forma de organizar rutas de Next.js en `app/` de cada aplicación. |
| CI | Revisión automática en GitHub Actions en cada cambio. |
| Monorepo / workspaces | Un solo repositorio con varias apps (`storefront`, `backoffice`) y un paquete compartido; `npm install` una vez en la raíz. |
| Migración | Archivo SQL numerado que cambia la base; se aplican en orden. |
| `instalacion-completa.sql` | Todas las migraciones juntas, para pegarlas una vez en el SQL Editor. |
| `proxy.ts` | Código del panel que corre antes de cada página y saca a quien no sea staff activo. |
| RLS | *Row Level Security*: reglas de Postgres que deciden qué filas ve cada cuenta. |
| `service_role` | Llave secreta de Supabase que salta RLS; solo en el servidor. |
| Server Action | Función del servidor que llama un formulario (por ejemplo, `checkout.ts`). |
| Trigger | Código de Postgres que corre solo al cambiar una fila (aquí: inventario al cambiar el estado del pedido). |
| Webhook / aviso | Llamada que hace Stripe o Mercado Pago a la tienda cuando cambia un pago. |
| `NEXT_PUBLIC_*` | Variables que se copian al código al compilar; cambiarlas exige volver a desplegar. |
| Token de diseño | Variable CSS con un valor de la marca (`--color-accent`, `--radio`…). Todas las pantallas la usan en vez de un color fijo. |
| Proveedor de IA | Servicio que responde las preguntas del asistente del panel (OpenAI, Claude, Gemini o un modelo propio). Se elige con `ASISTENTE_PROVEEDOR`. |
| *Prompt injection* | Texto escrito para que un modelo de IA ignore sus reglas. Ver 19.6. |

---

## 17. Apariencia: temas y tokens de diseño

La apariencia tiene dos puertas que usan lo mismo por dentro: el editor del panel
(sin programar) y unos pocos archivos (programando). La tienda y el panel leen la
misma configuración.

```mermaid
flowchart LR
  E["Panel → Apariencia<br/>(admin)"] -->|guardarApariencia| N[normalizarApariencia<br/>valida colores y opciones]
  N --> DB[("app_config<br/>llave 'apariencia'")]
  DB -->|"lectura pública (anon),<br/>copia de 10 s"| L["lib/apariencia.ts<br/>(tienda y panel)"]
  L --> R["app/layout.tsx<br/>&lt;style&gt; :root{--color-*}"]
  R --> T["Clases de Tailwind<br/>bg-brand-accent · text-brand-ink · font-display · rounded-tema"]
  C["packages/shared/apariencia.ts<br/>TEMAS · FUENTES · SECCIONES_PORTADA"] --> N
  C --> E
  G["globals.css<br/>valores por defecto (Lino)"] --> T
```

| Archivo | Qué hay | Cuándo tocarlo |
|---|---|---|
| `packages/shared/apariencia.ts` | Temas, fuentes, secciones de la portada, validación (`normalizarApariencia`), contraste y `variablesApariencia` | Agregar o cambiar un tema, una fuente o una sección |
| `storefront/app/globals.css`, `backoffice/app/globals.css` | Tokens con los valores del tema por defecto | Cambiar el tema por defecto sin el panel |
| `storefront/tailwind.config.ts`, `backoffice/tailwind.config.ts` | Conectan los tokens con las clases (`brand.accent`, `font-display`, `rounded-tema`) | Agregar un token |
| `storefront/lib/fuentes.ts`, `backoffice/lib/fuentes.ts` | Fuentes de Google con `next/font` (`preload: false`) | Agregar una fuente |
| `storefront/lib/apariencia.ts`, `backoffice/lib/apariencia.ts` | `leerApariencia()`: lee la llave con la llave pública y la guarda 10 s | Rara vez |
| `backoffice/app/actions/apariencia.ts` | Guarda (solo admin) y refresca las páginas | Rara vez |
| `backoffice/components/apariencia/editor-apariencia.tsx` | La pantalla del editor y su vista previa | Cambiar el editor |
| `supabase/migrations/007_apariencia.sql` | Suma `apariencia` a las llaves de `app_config` que el público puede leer | No hace falta |

**Tokens.** Las pantallas usan clases que leen variables CSS, nunca colores fijos:

| Token | Clase de Tailwind | Uso |
|---|---|---|
| `--color-accent` | `bg-brand-accent`, `text-brand-accent` (en el panel también `bg-primary`) | Botones, enlaces, detalles |
| `--color-ink`, `--color-subtle` | `text-brand-ink`, `text-brand-subtle` | Texto principal y secundario |
| `--color-fondo`, `--color-muted` | `bg-brand-fondo`, `border-brand-muted` | Fondo de página, bordes y fondos suaves |
| `--fuente-titulos`, `--fuente-texto` | `font-display`, `font-sans` | Tipografía |
| `--titulos-transform`, `--titulos-espaciado` | (en `.font-display`) | Títulos en mayúsculas |
| `--radio` | `rounded-tema` | Esquinas de botones, tarjetas y fotos |

Los colores se guardan como `"R G B"` (por ejemplo `180 83 42`) para que Tailwind
pueda aplicar opacidad: `bg-brand-accent/10`.

### Agregar un tema

1. En `packages/shared/apariencia.ts`, copia un objeto de `TEMAS` y cambia `id`,
   `nombre`, `descripcion`, colores, fuentes, esquinas y columnas.
2. Corre `npm test`: la prueba de contraste revisa el texto sobre el fondo y el
   texto blanco de los botones sobre el acento (4.5:1).
3. El tema aparece solo en el editor.

```ts
{
  id: 'olivo', nombre: 'Olivo', descripcion: 'Verde olivo y arena, para productos naturales.',
  apariencia: {
    tema: 'olivo',
    colores: { acento: '#556B2F', texto: '#1F2418', fondo: '#F7F5EE', suave: '#E3E0D3', secundario: '#5E6354' },
    fuentes: { titulos: 'fraunces', texto: 'manrope' },
    titulosMayusculas: false, esquinas: 'suaves', columnas: 3, portada: PORTADA_COMPLETA,
  },
},
```

### Agregar una fuente

1. En `storefront/lib/fuentes.ts` **y** `backoffice/lib/fuentes.ts`, impórtala de
   `next/font/google` con `preload: false` y una `variable` nueva. `next/font`
   pide las opciones escritas tal cual en cada llamada.
2. Súmala a `clasesFuentes` en los dos archivos.
3. Regístrala en `FUENTES` de `packages/shared/apariencia.ts` con la misma variable.

### Agregar una sección a la portada

1. Súmala a `SECCIONES_PORTADA` en `packages/shared/apariencia.ts`.
2. En `storefront/app/page.tsx`, crea su bloque y agrégalo al objeto de secciones.
3. Agrega su miniatura en `VistaPrevia` del editor.
4. Las apariencias guardadas antes la reciben al final (`normalizarApariencia`
   completa las que falten).

### Logotipo en imagen

La marca (`components/marca/marca.tsx` en cada app) es un cuadro con la inicial
en el color de acento. Para un logotipo, pon el archivo en `public/` de cada app y
cambia el cuadro por un `<Image>` de `next/image`.

### Seguridad

- El editor exige rol `admin` (`requireAdmin` en la página y en la acción).
- `anon` puede leer `apariencia` porque está en la política
  `config_public_read_safe_keys` (007); nadie la cambia sin sesión de admin. Lo
  cubre `supabase/tests/rls_test.sql` (prueba 1c).
- El CSS que llega a la página sale de `normalizarApariencia`: solo colores
  `#RRGGBB` y opciones de listas fijas, así que no se puede inyectar CSS.
- Pruebas: `packages/shared/apariencia.test.ts` (validación y contraste) y
  `e2e/pruebas/25-apariencia.spec.ts` (vista previa, aviso de contraste, guardar y
  ver la tienda cambiar, colores inválidos).

---

## 18. Cómo pedirle a una IA que te ayude a editarlo o adaptarlo a tu negocio

Sirve con cualquier asistente: ChatGPT, Claude, Gemini, Copilot, Cursor u otro. La
IA trabaja mejor cuando sabe **qué es el proyecto, qué quieres y qué no debe tocar**.

```mermaid
flowchart TD
  A[Describe tu negocio y el cambio] --> B[Comparte el contexto mínimo<br/>README · MAPA · archivos del cambio]
  B --> C[Pide un plan antes del código]
  C --> D[Pide cambios pequeños y comentados]
  D --> E[Revisa el diff]
  E --> F[npm test · type-check · lint · e2e]
  F --> G{¿Todo en verde?}
  G -- No --> D
  G -- Sí --> H[Pruébalo en una rama o un despliegue de prueba]
  H --> I[Publica]
```

### Contexto que conviene dar siempre

1. Qué es: "Tienda Abierta, monorepo con Next.js 16 (tienda en `storefront/`, panel
   en `backoffice/`), código compartido en `packages/shared/`, Supabase (Postgres
   con RLS) y Tailwind. Código en español y comentado."
2. Tu negocio: qué vendes, cómo entregas y cobras, qué debe cambiar.
3. Las reglas del proyecto: `docs/DECISIONES.md` y `docs/MAPA.md` (qué depende de qué).
4. Qué no debe cambiar: "no toques el cálculo de totales", "no cambies permisos".

### Qué archivos compartir según el cambio

| Cambio | Archivos | Qué pedirle que respete |
|---|---|---|
| Colores, fuentes, temas | `packages/shared/apariencia.ts`, `globals.css` y `lib/fuentes.ts` de cada app | Contraste 4.5:1 (corre `npm test`), usar tokens y no colores fijos |
| Textos, categorías, palabras | `packages/shared/nichos.ts`, `packages/shared/site-config.ts` | Que el preset quede completo (lo revisa `npm test`) |
| Nuevo tipo de negocio (nicho) | `packages/shared/nichos.ts` y la sección [12](#12-nichos-y-personalización-sin-código) | Agregarlo a `NOMBRES_NICHO` |
| Un campo nuevo en productos o pedidos | El formulario (`backoffice/components/...`), la acción (`backoffice/app/actions/products.ts` u `orders.ts`), `storefront/app/actions/checkout.ts` si aplica, una migración nueva en `supabase/migrations/` y `packages/shared/database.types.ts` | Migración nueva numerada (no editar las viejas), RLS, `npm run sql:instalacion` |
| Un flujo (checkout, estados, cupones, pagos) | `docs/MAPA.md`, `packages/shared/estados-pedido.ts`, `cupones.ts`, `dinero.ts` o `pagos-config.ts` con sus pruebas | Que la regla viva en `packages/shared` con prueba; el total lo calcula el servidor |
| Lo que sabe el asistente de IA o un proveedor nuevo | `packages/shared/asistente.ts` con `asistente.test.ts` y la sección [19](#19-asistente-de-ia) | Sin herramientas ni acceso a la base; la guía de cada rol igual que el menú |

> [!WARNING]
> Nunca pegues `.env`, `SUPABASE_SERVICE_ROLE_KEY`, llaves de Stripe o Mercado Pago,
> respaldos de la base ni datos de clientes. La IA no los necesita.

### Instrucciones de ejemplo

**Colores**

```text
Uso Tienda Abierta (Next.js + Tailwind). Te paso packages/shared/apariencia.ts.
Agrega un tema "Olivo" para una tienda de productos naturales: acento verde olivo,
fondo arena claro, títulos con Fraunces y texto con Manrope, 3 productos por fila.
Respeta el formato de TEMAS y un contraste de 4.5:1 o más. Solo cambia ese archivo
y comenta lo que agregues.
```

**Textos**

```text
Te paso packages/shared/nichos.ts. Reescribe tagline, descripción y categorías del
preset `artesanias` para un taller de cerámica en Puebla. Tono cálido y claro.
Mantén la estructura del preset para que pase `npm test`.
```

**Nuevo nicho**

```text
Quiero usar Tienda Abierta para una florería. Te paso nichos.ts y la sección 12 del
manual técnico. Crea el preset `floreria` (categorías, variante "Tamaño", secciones
de la ficha y entrega sugerida), agrégalo a NOMBRES_NICHO y dime qué pruebas correr.
```

**Campo nuevo**

```text
Necesito guardar "mensaje para la tarjeta" en cada pedido. Te paso
storefront/app/actions/checkout.ts, el formulario del checkout y el detalle del
pedido en el panel. Propón primero un plan (migración nueva, validación, checkout,
panel). Después escribe el código con comentarios, la migración y una prueba.
```

**Flujo**

```text
Te paso docs/MAPA.md y packages/shared/cupones.ts con sus pruebas. Quiero cupones
que solo apliquen a una categoría. Explica qué archivos afecta según el mapa antes
de cambiar nada.
```

### Cómo verificar lo que cambió la IA

| Revisión | Cómo |
|---|---|
| Que solo cambió lo pedido | `git diff` o la vista de cambios del pull request |
| Que compila | `npm run type-check`, `npm run lint` y `npm run build` |
| Reglas de negocio | `npm test` |
| Qué más se ve afectado | `npm run impacto -- <archivo>` ([9](#9-mapa-de-dependencias-y-npm-run-impacto)) y `npm run mapa:check` |
| Permisos de la base | Si tocó migraciones: `npm run sql:instalacion:check` y las pruebas de RLS |
| Pantallas | Pruebas e2e ([10](#10-pruebas-y-revisión-automática)) y revisarlo tú en celular y computadora |
| Secretos | Que no haya llaves ni contraseñas en el diff |

> [!TIP]
> Trabaja en una rama y abre un pull request: el CI corre todas las revisiones antes
> de que el cambio llegue a `main`. Si algo falla, pásale a la IA el mensaje de
> error completo.

---

## 19. Asistente de IA

Chat interno del panel para el equipo: explica cómo usar cada pantalla y ayuda a
redactar textos (descripciones de producto, avisos, respuestas a clientes). Viene
**apagado**. Se activa con variables de entorno del panel y funciona con OpenAI,
cualquier API compatible, Claude (Anthropic), Gemini o un modelo propio.

| Pieza | Archivo |
|---|---|
| Reglas: configuración, peticiones por proveedor, guía por rol, defensas | `packages/shared/asistente.ts` (pruebas en `asistente.test.ts`) |
| API que llama al proveedor | `backoffice/app/api/asistente/route.ts` |
| Lectura de las variables | `backoffice/lib/asistente.ts` |
| Límite de uso por persona | `backoffice/lib/limite-uso.ts` |
| Botón y panel lateral | `backoffice/components/asistente/asistente.tsx` (se monta en `app/(dashboard)/layout.tsx`) |
| Prueba de punta a punta | `e2e/pruebas/27-asistente.spec.ts` |

### 19.1 Qué hace y qué no

Lo dice `CAPACIDADES_ASISTENTE` en `packages/shared/asistente.ts`, y una prueba
revisa que siga así:

| Hace | No hace |
|---|---|
| Responde con texto | No ejecuta acciones: al modelo no se le declara ninguna herramienta (*tools*, *functions*) |
| Explica las pantallas que puede usar el rol de la cuenta | No crea, cambia ni borra nada del sistema |
| Ayuda a redactar textos | No lee la base de datos: no ve pedidos, productos ni clientes reales |
| Recuerda la conversación mientras la pestaña está abierta | No guarda conversaciones en el servidor ni comparte memoria entre personas |

Al proveedor solo le llega: lo que escribe la persona (los últimos 12 mensajes de
la conversación), el nombre de la tienda, las palabras del nicho (tipos de
producto, nombre de la variante, categorías de ejemplo), si la cuenta es de
administración o de personal, la pantalla en la que está y la guía de las
pantallas de su rol. Nunca el correo de la persona, la llave ni datos de la base.

Ejemplo de uso (la respuesta real depende del modelo):

```text
Persona: ¿Cómo cancelo un pedido que ya confirmé?
Asistente: 1. Abre Pedidos y entra al pedido.
           2. En "Estado del pedido" elige "Cancelar pedido" (se puede antes de Entregado).
           3. Las existencias regresan solas al inventario.
```

Si alguien pregunta "¿cuántos pedidos tuve hoy?", el asistente responde que no ve
los datos y le dice en qué pantalla encontrarlos (Panel de control).

### 19.2 Variables

Solo en el **panel**. Ninguna empieza con `NEXT_PUBLIC_`, así que ninguna llega al
navegador. Están comentadas en `backoffice/.env.example`. Como cualquier variable,
el hosting la aplica al reiniciar o volver a desplegar el panel.

| Variable | Para qué | Por defecto | ¿Secreta? |
|---|---|---|---|
| `ASISTENTE_PROVEEDOR` | `desactivado`, `openai`, `anthropic`, `gemini` o `demo`. Un valor que no se reconoce cuenta como `desactivado` | `desactivado` | No |
| `ASISTENTE_MODELO` | Nombre del modelo tal como lo pide el proveedor. Obligatorio salvo con `demo` | (vacío) | No |
| `ASISTENTE_LLAVE` | Llave de la API. Obligatoria con `anthropic` y `gemini`; opcional con `openai` (los modelos locales no la usan) | (vacío) | **Sí** |
| `ASISTENTE_URL` | Dirección base de la API, sin `/` al final. Debe empezar con `http://` o `https://` | La del proveedor: `https://api.openai.com/v1`, `https://api.anthropic.com/v1` o `https://generativelanguage.googleapis.com/v1beta` | No |
| `ASISTENTE_MAX_TOKENS` | Largo máximo de cada respuesta, en tokens (entero positivo, tope 8000). Un valor raro se ignora | `800` | No |

Si falta algo, el panel no se cae: el asistente queda apagado y administración ve
qué falta al abrirlo (por ejemplo, "Falta el nombre del modelo en la variable
ASISTENTE_MODELO.").

### 19.3 Activarlo con cada proveedor

Los nombres de modelo de los ejemplos son genéricos: revisa los vigentes en la
documentación de cada proveedor y escríbelo tal cual. Pon siempre tu llave real
solo en el hosting, nunca en el repositorio.

**OpenAI**

```bash
ASISTENTE_PROVEEDOR=openai
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

**Cualquier API compatible con OpenAI** (OpenRouter, Groq, Together, Mistral,
DeepSeek…). Se usa `openai` y se cambia `ASISTENTE_URL`:

```bash
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=https://openrouter.ai/api/v1
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

| Proveedor | `ASISTENTE_URL` de ejemplo |
|---|---|
| OpenRouter | `https://openrouter.ai/api/v1` |
| Groq | `https://api.groq.com/openai/v1` |
| Together | `https://api.together.xyz/v1` |
| Mistral | `https://api.mistral.ai/v1` |
| DeepSeek | `https://api.deepseek.com/v1` |

Confirma la URL en la documentación del proveedor. El panel le agrega
`/chat/completions`. Con la API oficial de OpenAI el tope de tokens se manda como
`max_completion_tokens`; con las compatibles, como `max_tokens`.

**Anthropic (Claude)**

```bash
ASISTENTE_PROVEEDOR=anthropic
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

**Gemini (Google)**

```bash
ASISTENTE_PROVEEDOR=gemini
ASISTENTE_MODELO=nombre-del-modelo     # se acepta también "models/nombre-del-modelo"
ASISTENTE_LLAVE=tu-llave-aqui
```

**Modelo propio o local.** Ollama, LM Studio, vLLM y llama.cpp hablan el mismo
idioma que OpenAI, así que se usa `openai` con su URL y sin llave:

```bash
# Ollama: primero descarga el modelo en el servidor
#   ollama pull <modelo>
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:11434/v1
ASISTENTE_MODELO=<modelo>
```

```bash
# LM Studio: carga un modelo y enciende su servidor local
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:1234/v1
ASISTENTE_MODELO=identificador-que-muestra-lm-studio
```

```bash
# vLLM (vllm serve <modelo>, puerto 8000) o llama.cpp (llama-server, puerto 8080)
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:8000/v1      # llama.cpp: http://localhost:8080/v1
ASISTENTE_MODELO=<modelo>
# ASISTENTE_LLAVE=tu-llave-aqui             # solo si arrancaste el servidor con una llave
```

> [!IMPORTANT]
> "Local" quiere decir **el servidor donde corre el panel**, no tu computadora. Si
> el panel está en un hosting en la nube (Vercel, Render…), `localhost` es ese
> hosting y ahí no hay ningún Ollama: la URL tiene que ser alcanzable desde el
> hosting. Si el panel y el modelo corren en el mismo servidor o en la misma red
> de Docker, usa `localhost` o el nombre del servicio (`http://ollama:11434/v1`).
> Ollama no pide llave: si lo expones a internet, ponlo detrás de algo que sí la
> pida y escríbela en `ASISTENTE_LLAVE` (se manda como `Authorization: Bearer`).

Con un modelo en `localhost`, una red interna (10.x, 172.16 a 31.x, 192.168.x),
un nombre sin punto o `.local`, el aviso del panel dice que lo escrito "se procesa
en el servidor de tu organización" (`esProveedorLocal`). Con un proveedor en la
nube dice que "se envía al proveedor de IA que configuró tu organización".

### 19.4 Modo demo y modo desactivado

| Modo | Cómo | Qué pasa |
|---|---|---|
| `desactivado` | `ASISTENTE_PROVEEDOR` vacío, `desactivado` o un valor que no se reconoce. También si falta el modelo o la llave | El personal no ve el botón. Administración sí lo ve, con lo que falta y cómo activarlo. `/api/asistente` responde 503 |
| `demo` | `ASISTENTE_PROVEEDOR=demo` (sin modelo ni llave) | Responde un texto fijo que repite la pregunta, sin red ni modelo. Sirve para probar la pantalla, para CI (`.github/workflows/ci.yml`) y para las capturas de los manuales. Las defensas de la API aplican igual |

Respuesta del modo demo:

```text
Respuesta de prueba (modo demo): el asistente está funcionando, pero no se consultó
ningún modelo de IA. Tu pregunta fue: «¿Qué significa Pendiente?». Para respuestas
reales, configura un proveedor en ASISTENTE_PROVEEDOR.
```

### 19.5 El recorrido de una pregunta

```mermaid
flowchart TD
  N["Navegador: panel del asistente"] -->|"POST /api/asistente"| O{"¿Origin del panel?"}
  O -- No --> X1["403"]
  O -- Sí --> S{"¿Sesión activa del equipo?"}
  S -- No --> X2["401 o 403"]
  S -- Sí --> C{"¿Configurado?"}
  C -- No --> X3["503"]
  C -- Sí --> V{"¿JSON, hasta 64 KB, mensajes válidos y dentro del límite por minuto?"}
  V -- No --> X4["415, 413, 400 o 429"]
  V -- Sí --> M{"¿Modo demo?"}
  M -- Sí --> DM["Texto fijo, sin red"]
  M -- No --> I["Instrucciones con la guía del rol de la sesión"]
  I --> P["Proveedor de IA, hasta 30 s"]
  P --> T["Solo se toma el texto"]
  T --> R["Respuesta JSON con no-store"]
  DM --> R
  R --> N
```

### 19.6 Seguridad y privacidad

La defensa principal es que **no hay nada que sacar**: el asistente no tiene
herramientas, no lee la base y la llave nunca entra en lo que ve el modelo. Aunque
alguien "convenciera" al modelo, no puede hacer ni ver más de lo que ya ve la
persona. Las demás capas, cada una con su prueba (`npm test` corre
`packages/shared/asistente.test.ts`; la e2e es `e2e/pruebas/27-asistente.spec.ts`):

| Defensa | Cómo funciona | Prueba |
|---|---|---|
| Permisos por rol en el servidor | Hace falta sesión activa del equipo (`leerSesionStaff`): sin sesión 401, cuenta que no es del equipo 403. El rol sale de la sesión (`rolDelPanel`), nunca del navegador; un valor desconocido cuenta como `staff`. Al personal no se le manda la guía de Apariencia ni Configuración, y si pide una ruta de administración recibe la del Panel de control | "un rol desconocido se trata como staff", "el personal (staff) no recibe Apariencia ni Configuración", "si el personal manda una ruta de administración…", "solo administración: /apariencia y /settings…"; e2e "sin sesión la API del asistente responde 401" y "mandar proveedor, url o rol en el cuerpo no cambia nada" |
| Sin herramientas ni acciones | Ninguna petición lleva `tools`, `functions`, `tool_choice` ni sus equivalentes de Claude y Gemini. Si el proveedor pidiera usar una herramienta, `leerRespuesta` la ignora y solo toma texto | "capacidades: solo responde texto…", "ninguna petición declara herramientas…", "si el proveedor pide usar una herramienta, se ignora" |
| *Prompt injection* | Del cuerpo solo se leen `mensajes` y `ruta`; cada mensaje solo puede ser de `usuario` o `asistente` (nadie cuela un mensaje de sistema). La ruta del navegador no entra en las instrucciones (se escribe la de la guía). Las instrucciones traen reglas de seguridad (`REGLAS_SEGURIDAD`) como capa extra | "validarMensajes ignora campos extra del cuerpo…", "los mensajes solo pueden ser de usuario o asistente…", "la ruta que manda el navegador no entra en las instrucciones", "las instrucciones traen la sección de Seguridad" |
| CSRF por `Origin` | Si el navegador manda `Origin`, su host debe ser el del panel (`Host` o `X-Forwarded-Host`); si no, 403 | "CSRF: un Origin de otro sitio se rechaza…"; e2e "la API rechaza lo que no es JSON (415), cuerpos enormes (413) y otros sitios (403)" |
| 415 | Solo `Content-Type: application/json` | "solo se acepta Content-Type: application/json"; la misma e2e |
| 413 | Cuerpo de más de 64 KB, contando los bytes reales aunque `Content-Length` mienta | "cuerpo: se lee si cabe; null si pasa de 64 KB…"; la misma e2e |
| 400 | JSON roto, sin mensajes, más de 20 mensajes, mensajes vacíos o de más de 2000 caracteres, o el último no es de la persona | "rechaza cuerpos y mensajes inválidos", "máximo 20 mensajes"; e2e "la API rechaza mensajes inválidos" |
| 429 | Más de 20 mensajes por minuto por persona (cuenta por `user_id`; una persona no afecta a otra) | "el límite de uso cuenta por persona y se reinicia con la ventana" |
| `no-store` | Toda respuesta lleva `Cache-Control: no-store` y `X-Content-Type-Options: nosniff` | e2e de 415/413/403 y "mandar proveedor, url o rol…" |
| XSS | Los mensajes se pintan como texto con React; nada se convierte en HTML (ni Markdown) | e2e "XSS: el código que se escribe se muestra como texto y no se ejecuta" |
| SSRF | Proveedor, URL y modelo salen solo de las variables del servidor; un campo `url` en el cuerpo se ignora | "SSRF: un campo url en el cuerpo no cambia a dónde se llama"; e2e "mandar proveedor, url o rol…" |
| Llaves fuera de registros | La llave solo va en encabezados (nunca en la URL, el cuerpo ni las instrucciones). En la consola se anota el código y hasta 500 caracteres del error del proveedor sin la llave (`detalleParaConsola`); si falla la red, solo el host. Nunca los mensajes | "la llave nunca va en la URL", "la llave solo va en los encabezados…", "detalleParaConsola quita la llave y recorta…" |

Otros topes: al proveedor van solo los últimos 12 mensajes, cada respuesta tiene
el tope de `ASISTENTE_MAX_TOKENS` y la espera máxima es de 30 s (después, 504).

> [!NOTE]
> El límite de 20 mensajes por minuto se cuenta **en la memoria de cada proceso**
> (`backoffice/lib/limite-uso.ts`). En un hosting serverless cada instancia lleva
> su propia cuenta, así que el límite real puede ser algo mayor. Para un panel
> interno basta; si necesitas un límite exacto, guarda la cuenta en Redis o en la base.

Privacidad: el panel le pide al equipo no escribir datos personales de clientes, y
las instrucciones le piden al modelo no repetirlos. Con un proveedor en la nube, lo
que se escribe sale a ese proveedor y se rige por sus condiciones; si eso no
conviene, usa un modelo propio.

### 19.7 Si algo no cuadra

| Lo que ves | Qué revisar |
|---|---|
| El personal no ve el botón **Asistente** | Está desactivado. Entra con una cuenta de administración y abre el botón: dice qué falta |
| "El asistente no pudo responder. Revisa la configuración del proveedor." (502) | La consola del panel muestra `[asistente] <proveedor> respondió <código>: …`. Un 401 o 403 suele ser la llave; un 404, el nombre del modelo o la URL |
| La respuesta tarda y sale el mismo error (504) | El proveedor no respondió en 30 s: modelo local muy lento o URL que no se alcanza desde el hosting |
| "Enviaste muchos mensajes seguidos. Espera un minuto." (429) | El límite por persona; se libera solo |

### 19.8 Cambiar lo que sabe el asistente y agregar un proveedor

**El texto de la guía.** Todo lo que el modelo "sabe" del panel está en
`packages/shared/asistente.ts`:

- `GUIA_PANEL`: una entrada por pantalla (`ruta`, `titulo`, `ayuda`). Si agregas o
  cambias una pantalla, actualiza su texto aquí. Marca `soloAdmin: true` en las
  mismas secciones que el menú marca como solo administración
  (`components/layout/sidebar.tsx` y `requireAdmin()`) y actualiza la prueba
  "solo administración: /apariencia y /settings…".
- `instruccionesSistema()`: presentación, tipo de negocio y reglas generales.
- `REGLAS_SEGURIDAD`: no las quites; una prueba revisa que sigan en las instrucciones.
- Las preguntas de ejemplo de la conversación vacía están en `SUGERENCIAS`, en
  `backoffice/components/asistente/asistente.tsx`.

Después corre `npm test` y `npm run mapa:check`.

**Otro proveedor.** Si habla el formato de OpenAI (Chat Completions), no hay que
programar: usa `openai` con su `ASISTENTE_URL`. Si no:

1. Súmalo a `PROVEEDORES_ASISTENTE` y su dirección a `URL_POR_DEFECTO`.
2. En `leerConfigAsistente`, decide si exige llave.
3. Agrega su rama en `armarPeticion` (sin herramientas, llave solo en encabezados)
   y en `leerRespuesta` (solo texto).
4. En `asistente.test.ts`, prueba la forma de su petición y su lectura, y súmalo a
   `configs` para que lo cubran las pruebas de herramientas y de llaves.
5. Documéntalo en `backoffice/.env.example` y en esta sección.
6. `npm test`, `npm run type-check` y `npm run mapa:check` (si falla, `npm run mapa`).

---

## 20. Idiomas

Las dos apps, los manuales y el README están en español (el original), inglés,
chino simplificado, japonés, portugués de Brasil y alemán, más variantes cortas
`es-419`, `en-GB` y `pt-PT`. La guía completa está en
[scripts/idiomas/README.md](../scripts/idiomas/README.md).

**Qué idioma se usa**, en este orden:

1. El que la persona guardó en su cuenta. Con sesión (cliente de la tienda o
   personal del panel), el selector lo guarda en la tabla `idioma_usuario`
   (migración 008) y lo ve igual en cualquier dispositivo donde entre.
2. El que eligió en el selector (pie de página de la tienda; menú, entrada y
   `/instalar` del panel), aunque no tenga sesión. Se guarda un año en la cookie
   `idioma` del navegador, para el dominio de cada app.
3. El idioma general de la plataforma, que administración fija en
   **Panel → Configuración** (`app_config`, llave `idioma_general`).
4. `IDIOMA_POR_DEFECTO`, el respaldo de la instalación: `es-MX`, `es-419`, `en`,
   `en-GB`, `zh-CN`, `ja`, `pt-BR`, `pt-PT` o `de`. Un valor que no se reconoce se ignora.
5. Si tampoco hay, `es-MX`.

Cómo viaja el idioma de la cuenta: el `proxy.ts` de cada app lee `idioma_usuario`
cuando la cookie `idioma_sync` no es de ese usuario y copia el idioma a la cookie
`idioma`; `idioma_sync` dura 10 minutos. Así no se consulta la base en cada página,
un inicio de sesión en otro dispositivo toma el idioma al instante y un cambio hecho
en otro dispositivo llega en 10 minutos o menos. El idioma general se lee con la llave
pública y se guarda 10 segundos, igual que la apariencia.

No se deduce del navegador. Pon el mismo `IDIOMA_POR_DEFECTO` en la tienda y en el
panel y vuelve a desplegar después de cambiarlo. El aviso de Slack va en el idioma
general (o en `IDIOMA_POR_DEFECTO` si no hay). Los correos de cuenta salen de la
plantilla de Supabase, que es una por instalación: no siguen el idioma de cada
persona ni el idioma general ([docs/correos/README.md](correos/README.md)). La moneda
y la zona horaria no cambian con el idioma.

Administración no cambia el idioma de otra persona, a propósito: es una preferencia
de cada quien, y en la tienda el idioma del cliente es decisión del cliente. Las
políticas de `idioma_usuario` solo dejan leer y escribir la fila propia.

**Corregir una traducción.**

- Pantallas: busca el texto en `packages/shared/idiomas/<LANG>.json`. La clave es
  el texto en español (lo que va después de `||` es contexto); cambia solo el
  valor, sin tocar `{variables}` ni marcas `<1>…</1>`. `es-419`, `en-GB` y `pt-PT`
  solo traen lo distinto y lo demás lo heredan. Después corre `npm run idiomas:revisa`.
- Manuales y README: corrige `docs/<idioma>/…` o `README.<idioma>.md` y séllalo con
  `node scripts/idiomas/revisa-idiomas.mjs <archivo> --sellar`.
- Si no lo vas a cambiar tú, abre un issue con el idioma, la pantalla, el texto
  actual y tu propuesta.

---

## Requisitos y dispositivos compatibles (resumen)

**Para usarlo (clientes y equipo).** Funciona en el
navegador; no hay que instalar nada. Sirve en cualquier sistema operativo
(Windows, macOS, Linux, ChromeOS, Android, iOS y iPadOS) siempre que el navegador
sea de estas versiones o más nuevo:

| Navegador | Versión mínima | En la práctica |
|---|---|---|
| Chrome / Edge (y los basados en Chromium: Brave, Opera, Samsung Internet reciente) | 111 (marzo 2023) | Celulares Android con Chrome al día |
| Firefox | 111 (marzo 2023) | |
| Safari | 16.4 (marzo 2023) | iPhone y iPad con iOS/iPadOS 16.4 o más nuevo; en iPhone todos los navegadores usan el motor de Safari |

Las versiones salen de lo que exige Next.js 16 ([navegadores soportados](https://nextjs.org/docs/architecture/supported-browsers)); están
fijadas en `browserslist` de `storefront/package.json` y `backoffice/package.json`. Internet Explorer y navegadores más
viejos no funcionan.

**Pantallas.** El diseño se adapta desde celulares de 360 px de ancho hasta
monitores grandes: en celular el menú del panel se abre con el botón ☰, el checkout y los
formularios pasan a una columna y las tablas se deslizan de lado. Para el panel
(pedidos, inventario, productos) es cómodo en tableta o computadora y usable en celular; una tableta
horizontal basta. No es una app de tienda (no es PWA): se usa desde el
navegador y se puede agregar un acceso directo a la pantalla de inicio.

**Para instalarlo y hospedarlo.**

- Servidor: cualquier hosting que corra **Node.js 20.9 o más nuevo** (recomendado 22 LTS),
  en Linux, macOS o Windows y en procesadores x64 o ARM64. No hay una arquitectura
  mínima propia: la pone Node.js ([plataformas soportadas](https://github.com/nodejs/node/blob/main/BUILDING.md#platform-list)).
- Base de datos: un proyecto de Supabase (plan gratuito o de pago).
- Para desarrollar: Node.js 20.9+, npm, Git, y para la base local la CLI de Supabase con Docker.

