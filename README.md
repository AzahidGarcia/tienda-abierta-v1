# Tienda Abierta

**Español** · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Português](README.pt-BR.md) · [Deutsch](README.de.md)

> La app y los manuales también están en inglés, chino, japonés, portugués y alemán.
> Cada persona elige su idioma en la app y, si tiene cuenta, queda guardado en ella;
> administración fija el idioma general en **Configuración**. Las capturas están en español.

![Una tienda de barrio con su catálogo en un celular, junto al panel de pedidos con datos de ejemplo](./docs/img/portada.png)

**Tu tienda en línea y su panel de administración, listos para vender.** Catálogo,
carrito, checkout con cupones, cuentas de cliente y un panel para pedidos,
inventario y productos. Se instala sin programar, se adapta a tu tipo de negocio
y el pago en línea es opcional.

> **En 30 segundos**
> - **Qué es:** una tienda en línea con su panel de administración (pedidos, inventario, productos, cupones), de código abierto.
> - **Para quién:** comercios pequeños que venden por WhatsApp o redes y quieren su propia tienda, y quien se la instala.
> - **Cómo se instala:** pegas un archivo SQL en Supabase y publicas las dos apps con un botón ([sin programar](#sin-programar-emprendedor)).
> - **Si programas o eres un agente de IA:** empieza por [AGENTS.md](./AGENTS.md) (y [llms.txt](./llms.txt)).

| La tienda que ven tus clientes | El panel donde atiendes los pedidos |
|---|---|
| ![Portada de la tienda](./docs/img/escritorio/tienda-inicio.png) | ![Panel de control](./docs/img/escritorio/panel-inicio.png) |

> Un proyecto de código abierto de [Strivark](https://strivark.com), hecho por
> [Azahid García](https://github.com/AzahidGarcia) (licencia MIT). Las capturas son reales y usan datos
> de ejemplo con nombres inventados.

**Índice:** [Para quién es](#para-quién-es) · [Qué incluye](#qué-incluye-funciones) ·
[Galería](#galería) · [Apariencia](#tu-propia-apariencia) · [Asistente de IA](#asistente-de-ia-opcional) · [Con ayuda de una IA](#adaptarla-con-ayuda-de-una-ia) ·
[Cómo funciona](#cómo-funciona-en-un-minuto) ·
[Instalar sin programar](#sin-programar-emprendedor) · [Para programadores](#para-programadores) ·
[Requisitos](#requisitos-y-dispositivos-compatibles) · [Manuales](#manuales) · [Licencia](#licencia)

---

## Para quién es

| Si eres… | Te sirve para… |
|---|---|
| Comercio pequeño que vende por WhatsApp o redes | Tener catálogo, carrito y pedidos ordenados en un solo lugar. |
| Negocio con entregas en su zona | Recibir pedidos a domicilio solo en las colonias que atiendes. |
| Marca que envía a todo el país | Cobrar un costo fijo de envío y, si quieres, cobrar en línea. |
| Programador o agencia | Partir de una base probada y agregar lo que le falte a tu cliente. |

**Tipos de negocio incluidos** (se elige con una variable, sin tocar código):

| Tipo | Categorías de ejemplo | La variante se llama |
|---|---|---|
| Genérico | Novedades, Más vendidos, Ofertas, Paquetes | Presentación |
| Alimentos y bebidas | Panadería, Despensa, Bebidas, Paquetes | Presentación |
| Ropa y accesorios | Mujer, Hombre, Infantil, Accesorios | Talla |
| Artesanías y regalos | Textiles, Cerámica, Madera, Regalos | Modelo |
| Abarrotes | Despensa, Bebidas, Limpieza, Botanas | Presentación |
| Belleza | Piel, Cabello, Maquillaje, Kits | Presentación |

---

## Qué incluye (funciones)

| Para tus clientes | Para tu equipo |
|---|---|
| Catálogo con categorías y fichas de producto | Panel de control: pedidos e ingresos del día, alertas de existencias |
| Carrito que se guarda en el navegador | Pedidos con filtros por estado y detalle completo |
| Checkout con tres formas de entrega: a domicilio por zonas, recoger en tienda o envío a todo el país | Cambio de estado paso a paso; el inventario se descuenta y se devuelve solo |
| Cupones de porcentaje o monto fijo | Productos con campos que se adaptan a tu tipo de negocio |
| Pago en línea con Stripe o Mercado Pago (opcional) o "te contactaremos para el pago" | Inventario con ajustes registrados y ocultar al agotarse |
| Cuenta opcional: historial, detalle y cancelar un pedido pendiente | Cupones, clientes, textos de la portada y zonas de entrega |
| Aviso de privacidad con tus datos | `/instalar`: revisa la instalación y crea la primera cuenta |
| Tu propia apariencia: colores, fuentes y portada | Editor de apariencia con vista previa y 5 temas |
| | Asistente de IA opcional: explica el panel y ayuda a redactar (OpenAI, Claude, Gemini o un modelo propio) |

Funciona en celular, tableta y computadora con cualquier sistema operativo y un
navegador actual ([requisitos](#requisitos-y-dispositivos-compatibles)). Está
probado de punta a punta en Chromium, Firefox y Safari, en celular, tableta y
escritorio ([pruebas](./e2e/README.md)).

---

## Galería

**Comprar**

| Catálogo | Ficha y carrito | Checkout: entrega y pago |
|---|---|---|
| ![Catálogo](./docs/img/escritorio/tienda-catalogo.png) | ![Carrito](./docs/img/escritorio/tienda-carrito.png) | ![Checkout](./docs/img/escritorio/checkout-6-pago-en-linea.png) |

**Atender**

| Pedidos | Detalle de un pedido | Inventario |
|---|---|---|
| ![Pedidos](./docs/img/escritorio/panel-pedidos.png) | ![Detalle de pedido](./docs/img/escritorio/panel-pedido-detalle.png) | ![Ajustar inventario](./docs/img/escritorio/panel-inventario-ajustar.png) |

**En el celular**

| Tienda | Checkout | Mis pedidos | Panel |
|---|---|---|---|
| <img src="./docs/img/celular/tienda-catalogo.png" width="180" alt="Catálogo en celular"> | <img src="./docs/img/celular/checkout-4-recoger.png" width="180" alt="Checkout en celular"> | <img src="./docs/img/celular/cuenta-pedidos.png" width="180" alt="Mis pedidos en celular"> | <img src="./docs/img/celular/panel-pedido-detalle.png" width="180" alt="Panel en celular"> |

Todas las pantallas, explicadas paso a paso, están en el [manual de usuario](./docs/manual-usuario.md).

---

## Tu propia apariencia

La tienda no trae la marca de nadie: elige un tema y ajústalo a la tuya desde
**Panel → Apariencia**, sin programar. Ves el resultado antes de guardar y la
tienda se actualiza en unos segundos.

| Lino (por defecto) | Grafito | Bosque | Coral |
|---|---|---|---|
| ![Tema Lino](./docs/img/escritorio/tienda-inicio.png) | ![Tema Grafito](./docs/img/escritorio/tema-grafito.png) | ![Tema Bosque](./docs/img/escritorio/tema-bosque.png) | ![Tema Coral](./docs/img/escritorio/tema-coral.png) |

![Editor de apariencia con vista previa](./docs/img/escritorio/apariencia-1-tema.png)

| Quién | Qué puede cambiar | Dónde |
|---|---|---|
| Sin programar | Tema, 5 colores, fuente de títulos y de texto, mayúsculas, esquinas, productos por fila, orden y visibilidad de las secciones de la portada | Panel → Apariencia ([manual](./docs/manual-usuario.md#apariencia-solo-administración)) |
| Programando | Temas nuevos, fuentes nuevas, secciones nuevas de portada, tokens de diseño | `packages/shared/apariencia.ts`, `globals.css` y `lib/fuentes.ts` de cada app ([manual técnico](./docs/manual-tecnico.md#17-apariencia-temas-y-tokens-de-diseño)) |

El editor avisa cuando un color se lee mal (contraste menor a 4.5:1) y rechaza
colores mal escritos. Solo administración puede guardar cambios.

---

## Asistente de IA (opcional)

Un chat dentro del panel que le explica al equipo cómo usar cada pantalla y le
ayuda a redactar descripciones, avisos y respuestas. Viene apagado y se activa con
variables del panel: OpenAI o cualquier API compatible, Claude, Gemini o un modelo
propio (Ollama, LM Studio). Solo responde con texto: no lee la base de datos, no
hace cambios y solo conoce las pantallas que el rol de cada cuenta puede usar.

![Asistente de IA en el panel (modo de prueba)](./docs/img/escritorio/asistente.png)

Variables, proveedores y defensas: [manual técnico, sección 19](./docs/manual-tecnico.md#19-asistente-de-ia).

---

## Adaptarla con ayuda de una IA

Cualquier asistente de IA (ChatGPT, Claude, Gemini, Copilot u otro) puede ayudarte
a cambiar textos, colores, el tipo de negocio, campos o flujos. Funciona mejor si
le das contexto: qué vendes, qué quieres cambiar y los archivos indicados.

| Quiero cambiar… | Archivos para compartir con la IA |
|---|---|
| Colores y fuentes | `packages/shared/apariencia.ts`, `storefront/app/globals.css` |
| Textos, categorías o el tipo de negocio | `packages/shared/nichos.ts`, `packages/shared/site-config.ts` |
| Un campo de productos o pedidos | El formulario, su acción en `backoffice/app/actions/` y una migración nueva |
| Un flujo (checkout, estados, cupones) | `docs/MAPA.md` y la regla en `packages/shared/` con sus pruebas |

Antes de publicar lo que la IA cambió: revisa el diff, corre `npm test`,
`npm run type-check` y las pruebas e2e, y pruébalo en una rama. La guía completa,
con ejemplos de instrucciones para copiar, está en el
[manual de usuario](./docs/manual-usuario.md#cómo-pedirle-a-una-ia-que-te-ayude-a-editarlo-o-adaptarlo-a-tu-negocio)
(sin programar) y en el [manual técnico](./docs/manual-tecnico.md#18-cómo-pedirle-a-una-ia-que-te-ayude-a-editarlo-o-adaptarlo-a-tu-negocio) (programando).

---

## Cómo funciona en un minuto

```mermaid
flowchart LR
  A[Cliente elige productos] --> B[Checkout: entrega y pago]
  B -- "Te contactamos" --> C[Pedido Pendiente en el panel]
  B -- "Pagar en línea" --> P[Stripe o Mercado Pago]
  P -- "aviso firmado: Pagado" --> C
  C --> D[Equipo confirma: se descuenta inventario]
  D --> E[Preparando] --> F[Listo] --> G[Entregado]
```

---

## Manuales

| Manual | Para quién | Qué trae |
|---|---|---|
| [Manual de usuario](./docs/manual-usuario.md) | Clientes, equipo y dueño | Cada pantalla con capturas, diagramas de flujo, roles y permisos, ejemplos por tipo de negocio, solución de problemas, preguntas frecuentes y glosario. |
| [Manual técnico](./docs/manual-tecnico.md) | Quien instala o mantiene | Arquitectura en diagramas, instalación con capturas, variables, correo, respaldos, pago en línea, asistente de IA, pruebas y glosario técnico. |
| [Decisiones por defecto](./docs/DECISIONES.md) | Quien la adapta | Por qué viene configurada así. |
| [Operación](./docs/OPERACION.md) | Quien la mantiene | Respaldos, monitoreo y recuperación. |

---

## Instalar

Hay dos caminos. Elige el tuyo:

| Camino | Para quién | Qué necesitas |
|---|---|---|
| [Sin programar](#sin-programar-emprendedor) | Dueños de negocio: todo desde el navegador, con botones | Cuentas de GitHub, Supabase y un hosting |
| [Para programadores](#para-programadores) | Quien usa terminal y Git | Node.js 20.9+, Supabase CLI y Docker |

---

## Sin programar (emprendedor)

Necesitas una cuenta de GitHub, una de Supabase y una del hosting (Vercel o
Render). Todas tienen plan gratuito para empezar; lee la nota de
[hosting](#dónde-publicarla-hosting) antes de vender.

1. **Haz tu copia del proyecto.** En GitHub, botón **Fork** de este repositorio.
   Los botones de despliegue de abajo funcionan cuando este repositorio es
   público. Si prefieres desplegar desde tu copia, cambia `AzahidGarcia` en la
   dirección de los botones por tu usuario de GitHub.
2. **Crea un proyecto en Supabase** (gratis) en [supabase.com](https://supabase.com).
   Guarda la contraseña de la base en un lugar seguro.
3. **Crea la base de datos.** Abre el archivo
   [`supabase/instalacion-completa.sql`](./supabase/instalacion-completa.sql),
   copia todo, pégalo en Supabase > **SQL Editor** y presiona **Run**, una sola vez.
   Debe decir "Success".
4. **Copia tus llaves de Supabase** de *Project Settings > API*: la URL del
   proyecto, la llave `anon` y la llave `service_role` (esta es secreta).
5. **Publica la tienda y el panel** con los botones y llena las variables que te
   pide el formulario (qué es cada una: [variables](./docs/manual-tecnico.md#5-variables-de-entorno)).

   | Vercel (un botón por app) | Render (las dos apps juntas) |
   |---|---|
   | [![Desplegar la tienda en Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1&root-directory=storefront&project-name=tienda&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_NICHO,NEXT_PUBLIC_NOMBRE_NEGOCIO&envDefaults=%7B%22NEXT_PUBLIC_NICHO%22%3A%22generico%22%7D&envDescription=Llaves%20de%20tu%20proyecto%20de%20Supabase%2C%20el%20tipo%20de%20negocio%20y%20su%20nombre.&envLink=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1%2Fblob%2Fmain%2Fdocs%2Fmanual-tecnico.md%235-variables-de-entorno) Tienda<br><br>[![Desplegar el panel en Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1&root-directory=backoffice&project-name=panel&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_NICHO,NEXT_PUBLIC_NOMBRE_NEGOCIO,CLAVE_INSTALACION&envDefaults=%7B%22NEXT_PUBLIC_NICHO%22%3A%22generico%22%7D&envDescription=Las%20mismas%20llaves%20de%20Supabase%20que%20la%20tienda%20y%20una%20clave%20para%20crear%20la%20primera%20cuenta%20en%20%2Finstalar.&envLink=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1%2Fblob%2Fmain%2Fdocs%2Fmanual-tecnico.md%235-variables-de-entorno) Panel | [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/AzahidGarcia/tienda-abierta-v1) |

   En el panel inventa una **clave de instalación** (`CLAVE_INSTALACION`), por
   ejemplo cuatro palabras al azar. La usarás más abajo, al crear tu cuenta.
6. **Abre `/instalar` en tu panel** (por ejemplo `https://tu-panel.vercel.app/instalar`).
   Verás una lista con ✓ y ✗: variables, base de datos, cuenta de
   administración, tipo de negocio, entrega, pago en línea y correo. Corrige lo
   que tenga ✗.
7. **Crea tu cuenta de administración** en la misma página: escribe la clave de
   instalación, tu nombre, tu correo y una contraseña de 12 caracteres o más.
   Luego borra `CLAVE_INSTALACION` de tu hosting.

   | 6. Revisión de `/instalar` | 7. Primera cuenta |
   |---|---|
   | ![Revisión de la instalación](./docs/img/instalacion/instalar-1-revision.png) | ![Crear la primera cuenta](./docs/img/instalacion/instalar-2-formulario.png) |
8. **Carga tus productos** desde el panel (*Productos > Agregar producto*) y
   ajusta *Inventario*, *Contenido* (textos de la portada) y *Configuración*
   (zonas de entrega y costo de envío).
9. **Configura el correo** para que a tus clientes les llegue la confirmación de
   cuenta ([manual técnico, sección 6](./docs/manual-tecnico.md#6-correo-confirmar-cuenta-y-recuperar-contraseña)).
10. **(Opcional) Activa el pago en línea** con Stripe o Mercado Pago:
    [Pago en línea](#pago-en-línea-opcional).

Antes de vender, llena los datos del aviso de privacidad
(`NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO`, `NEXT_PUBLIC_CORREO_PRIVACIDAD`)
y **pide a un abogado que lo revise**: `/aviso-de-privacidad` es una plantilla.

### Dónde publicarla (hosting)

Tú decides dónde se publica; el proyecto funciona en cualquier hosting de
Node.js. Lo que dicen hoy los planes gratuitos (consultado el 18 de diciembre de 2026):

| Hosting | Lo que dice su página | Fuente |
|---|---|---|
| Vercel Hobby (gratis) | Sus términos dicen que el plan Hobby es solo para uso personal o no comercial. Una tienda que vende necesita Vercel Pro u otro hosting. | [Términos de Vercel, sección 4](https://vercel.com/terms) |
| Render Free | Se duerme tras 15 minutos sin visitas y tarda cerca de un minuto en despertar; 750 horas gratis al mes. Render dice: "Do not use them for production applications". | [render.com/docs/free](https://render.com/docs/free) |
| Netlify Free | 300 créditos al mes con límite fijo, sin recarga automática; lo describe como ideal para experimentos pequeños. Su página de precios no menciona uso comercial. | [Precios](https://netlify.com/pricing) y [planes por créditos](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) |

En Netlify no hay botón: crea dos sitios desde el mismo repositorio, uno con
*Base directory* `storefront` y otro con `backoffice` ([manual técnico, 4.3](./docs/manual-tecnico.md#43-tienda-y-panel)).

---

## Requisitos y dispositivos compatibles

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
formularios pasan a una columna y las tablas se deslizan de lado. El panel
(pedidos, inventario, productos) es más cómodo en tableta o computadora, y también se puede usar en celular; una tableta
horizontal basta. No es una app de tienda (no es PWA): se usa desde el
navegador y se puede agregar un acceso directo a la pantalla de inicio.

**Para instalarlo y hospedarlo.**

- Servidor: cualquier hosting que corra **Node.js 20.9 o más nuevo** (recomendado 22 LTS),
  en Linux, macOS o Windows y en procesadores x64 o ARM64. No hay una arquitectura
  mínima propia: la pone Node.js ([plataformas soportadas](https://github.com/nodejs/node/blob/main/BUILDING.md#platform-list)).
- Base de datos: un proyecto de Supabase (plan gratuito o de pago).
- Para desarrollar: Node.js 20.9+, npm, Git, y para la base local la CLI de Supabase con Docker.

---

## Para programadores

### Qué incluye

| Carpeta | Qué es |
|---|---|
| `storefront/` | Next.js 16: tienda pública, carrito, checkout y cuenta del cliente (puerto 3000). |
| `backoffice/` | Next.js 16: panel del equipo: pedidos, inventario, productos, cupones, ajustes, asistente de IA y `/instalar` (puerto 3001). |
| `packages/shared/` | Reglas de negocio compartidas por las dos apps (ver *Estructura*). |
| `supabase/migrations/` | Esquema, RLS, funciones y buckets compartidos por las dos apps. |
| `supabase/instalacion-completa.sql` | Todas las migraciones en un archivo (generado) para instalar sin CLI. |
| `supabase/seed.sql` | Datos de ejemplo ficticios (nicho `alimentos`) para desarrollo local. |
| `render.yaml` | Blueprint de Render con los dos servicios. |

### Cómo funciona un pedido

1. El carrito vive en el navegador (`localStorage`).
2. El checkout es una *server action*: recalcula precios, stock, cupón y **modo de
   entrega con su costo** en el servidor y crea el pedido con la llave de servicio.
   El navegador nunca escribe pedidos directo.
3. El pedido queda en `pending`. Si el cliente eligió **Pagar en línea ahora** y hay
   proveedor activo, el servidor crea el cobro y lo manda a la página de Stripe o
   Mercado Pago. El aviso del proveedor (`/api/pagos-en-linea/aviso`) marca
   `payment_status = paid` solo si la firma es válida y el monto coincide.
4. El equipo confirma y avanza el pedido desde el panel. Todo cambio de estado
   (también la cancelación del cliente) pasa por una sola función de la base,
   `cambiar_estado_pedido()` (migración 004), que valida la tabla de transiciones;
   el inventario se descuenta y se devuelve solo.

### Estructura: packages/shared es la fuente única de reglas

Cada regla de negocio vive en **un solo archivo** que las dos apps importan, como los
comandos guardados de un WMS: si cambias la regla, cambia en la tienda y en el panel a la vez.

| Módulo (`@tienda/shared/...`) | Regla que vive ahí |
|---|---|
| `site-config` | Marca, textos, contacto, entrega activa. Prioridad: variable `NEXT_PUBLIC_*` > preset del nicho > valor por defecto. |
| `nichos` | Presets por tipo de negocio: categorías, variante, tipos, secciones de producto, sellos y entrega sugerida. |
| `entrega` | Modos `zonas` / `recoger` / `envio`, costo de envío y validación de dirección. |
| `pagos-config` | Qué proveedor de pago está activo y qué variables le faltan (solo nombres). |
| `firmas-pago` | Verificación de firmas de Stripe y Mercado Pago (solo servidor, `node:crypto`). |
| `database.types` | Tipos de tablas, enums y funciones de la base de datos. |
| `dinero` | Centavos ↔ pesos, `formatCurrency`, descuentos. |
| `cupones` | Vigencia, usos y cálculo del descuento de un cupón. |
| `estados-pedido` | Estados del pedido y qué opciones mostrar en el panel. |
| `rutas` | Destino seguro de enlaces de correo y largo mínimo de contraseña. |

El pago en línea vive en `storefront/lib/pagos-en-linea/` (interfaz común en
`tipos.ts` y un adaptador por proveedor, solo con `fetch`). La **autoridad** de las
transiciones de pedido es la función SQL `cambiar_estado_pedido()`.

### Nichos

`NEXT_PUBLIC_NICHO` (en las dos apps) elige el preset. Todo se puede sobreescribir
con variables (`NEXT_PUBLIC_NOMBRE_NEGOCIO`, `NEXT_PUBLIC_ESLOGAN`, `NEXT_PUBLIC_ENTREGA`...).

| Nicho | Categorías de ejemplo | Variante | Ficha de producto | Entrega sugerida |
|---|---|---|---|---|
| `generico` (por defecto) | Novedades, Más vendidos, Ofertas, Paquetes | Presentación | Descripción, modo de uso, advertencias | recoger, zonas |
| `alimentos` | Panadería, Despensa, Bebidas, Paquetes | Presentación | Lo anterior más ingredientes, tabla nutricional, sellos (hecho en casa, sin azúcar añadida, sin conservadores) y contenido neto | zonas, recoger |
| `ropa` | Mujer, Hombre, Infantil, Accesorios | Talla | Descripción, cuidados, advertencias | envio, recoger |
| `artesanias` | Textiles, Cerámica, Madera, Regalos | Modelo | Descripción, cuidados, advertencias | envio, recoger |
| `abarrotes` | Despensa, Bebidas, Limpieza, Botanas | Presentación | Lo anterior más ingredientes, tabla nutricional, sellos (sin azúcar, sin conservadores) y contenido neto | zonas, recoger |
| `belleza` | Piel, Cabello, Maquillaje, Kits | Presentación | Lo anterior más ingredientes, sello "sin conservadores" y contenido neto | envio, recoger |

Agregar un nicho: copia un preset en `packages/shared/nichos.ts`. No hace falta
tocar la base de datos ([manual técnico, sección 12](./docs/manual-tecnico.md#12-nichos-y-personalización-sin-código)).

### Comandos

Desde la raíz (npm workspaces, un solo `package-lock.json`):

```bash
npm install                # instala todo y enlaza @tienda/shared
npm run dev:tienda         # storefront :3000
npm run dev:panel          # backoffice :3001
npm run build              # compila las dos apps
npm run lint               # ESLint en las dos apps
npm run type-check         # TypeScript en las dos apps y en packages/shared
npm test                   # pruebas puras de packages/shared (node --test)
npm run mapa               # regenera docs/MAPA.md
npm run impacto -- <fn>    # quién se ve afectado si cambias una función
npm run sql:instalacion    # regenera supabase/instalacion-completa.sql
psql "$DB_URL" -f supabase/tests/rls_test.sql   # permisos (RLS) sobre la base local
```

### Puesta en marcha local

Requisitos: Node.js ≥ 20.9, [Supabase CLI](https://supabase.com/docs/guides/cli) y Docker.

```bash
git clone <este-repo> && cd tienda-abierta-v1
supabase init && supabase start
supabase db reset                        # migraciones + seed de ejemplo

npm install                              # UNA vez, en la raíz
cp storefront/.env.example storefront/.env.local
cp backoffice/.env.example backoffice/.env.local
# Los datos de ejemplo son de una panadería: pon NEXT_PUBLIC_NICHO=alimentos en los dos .env.local
npm run dev:tienda                       # storefront en :3000
npm run dev:panel                        # backoffice en :3001 (en otra terminal)
```

Usuario de staff de ejemplo: `admin@example.org` / `dev-password-123` (**solo desarrollo local**).

### Reglas de negocio y trazabilidad

Antes de cambiar una regla:

```bash
npm run impacto -- <nombreDeLaFuncion>   # cadena completa de quién la llama y qué pantallas/APIs volver a probar
npm run mapa                              # regenera docs/MAPA.md (también lista funciones SQL, triggers, políticas y .rpc())
```

[docs/MAPA.md](./docs/MAPA.md) se genera solo y CI falla si quedó desactualizado,
igual que `supabase/instalacion-completa.sql`.

---

## Pago en línea (opcional)

Apagado por defecto. Para encenderlo, en la **tienda**:

```
PAGOS_EN_LINEA=stripe          # o mercadopago
NEXT_PUBLIC_SITE_URL=https://tu-tienda.mx
STRIPE_SECRET_KEY=...           # o MERCADOPAGO_ACCESS_TOKEN=...
STRIPE_WEBHOOK_SECRET=...       # o MERCADOPAGO_WEBHOOK_SECRET=... (recomendado)
```

y registra en el proveedor la URL del aviso: `<url-de-tu-tienda>/api/pagos-en-linea/aviso`.
Si falta algo, la tienda no se cae: sigue funcionando sin pago en línea y lo
anota en el log. Llaves de prueba, modo real y comisiones:
[manual técnico, sección 14](./docs/manual-tecnico.md#14-pago-en-línea-opcional).

## Operación

Respaldos, monitoreo, recuperación y retención de datos: [docs/OPERACION.md](./docs/OPERACION.md).

## Seguridad

Ver la migración `003_oss_security_hardening.sql` (endurecimientos de RLS, funciones y
Storage) y [SECURITY.md](./SECURITY.md).

## Licencia

[MIT](./LICENSE)

### Apoyar el proyecto

Si te sirve, puedes apoyarlo con el botón **Sponsor** de este repositorio
([GitHub Sponsors](https://github.com/sponsors/AzahidGarcia)). Para
implementaciones a la medida o soporte, visita [strivark.com](https://strivark.com).
