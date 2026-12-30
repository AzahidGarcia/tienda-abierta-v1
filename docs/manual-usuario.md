# Manual de usuario · Tienda Abierta

**Español** · [English](en/manual-usuario.md) · [简体中文](zh-CN/manual-usuario.md) · [日本語](ja/manual-usuario.md) · [Português](pt-BR/manual-usuario.md) · [Deutsch](de/manual-usuario.md)

Guía para usar la tienda en el día a día, explicada para quien **no programa**.
Cada tarea viene paso a paso, con capturas reales del sistema funcionando en
computadora y en celular.

> [!NOTE]
> Las capturas usan datos de ejemplo con nombres inventados (Ana, Luis, Carmen…)
> y el tipo de negocio **alimentos y bebidas** (una panadería y despensa de
> ejemplo). En tu tienda cambian el nombre, las categorías, algunas palabras
> (talla, tamaño, modelo…) y la apariencia, que eliges en el panel
> ([Apariencia](#apariencia-solo-administración)). Las funciones son las mismas.
> Ver [Adaptar a tu negocio](#10-adaptar-a-tu-negocio-ejemplos-por-tipo).

---

## Índice

1. [Antes de empezar: cómo leer este manual](#1-antes-de-empezar-cómo-leer-este-manual)
2. [La tienda en una imagen](#2-la-tienda-en-una-imagen)
3. [Roles y permisos](#3-roles-y-permisos)
4. [Clientes: comprar en la tienda](#4-clientes-comprar-en-la-tienda)
5. [Clientes: tu cuenta](#5-clientes-tu-cuenta)
6. [Equipo: entrar al panel](#6-equipo-entrar-al-panel)
7. [Equipo: atender pedidos](#7-equipo-atender-pedidos)
8. [Equipo: productos, inventario y cupones](#8-equipo-productos-inventario-y-cupones)
9. [Equipo: clientes, contenido, apariencia y configuración](#9-equipo-clientes-contenido-apariencia-y-configuración) (incluye el [Asistente de IA](#asistente-de-ia))
10. [Adaptar a tu negocio: ejemplos por tipo](#10-adaptar-a-tu-negocio-ejemplos-por-tipo) (incluye [cómo pedirle ayuda a una IA](#cómo-pedirle-a-una-ia-que-te-ayude-a-editarlo-o-adaptarlo-a-tu-negocio))
11. [Recorridos completos (ejemplos de uso)](#11-recorridos-completos-ejemplos-de-uso)
12. [Dueño de la tienda: instalar y personalizar sin código](#12-dueño-de-la-tienda-instalar-y-personalizar-sin-código)
13. [Usarla en el celular](#13-usarla-en-el-celular)
14. [Solución de problemas](#14-solución-de-problemas)
15. [Preguntas frecuentes](#15-preguntas-frecuentes)
16. [Glosario](#16-glosario)
17. [Idiomas](#17-idiomas)

---

## 1. Antes de empezar: cómo leer este manual

| Si eres… | Lee primero | Después |
|---|---|---|
| Cliente | [4. Comprar](#4-clientes-comprar-en-la-tienda) | [5. Tu cuenta](#5-clientes-tu-cuenta) y [15. Preguntas](#15-preguntas-frecuentes) |
| Equipo que atiende pedidos | [6. Entrar al panel](#6-equipo-entrar-al-panel) y [7. Pedidos](#7-equipo-atender-pedidos) | [11. Recorridos](#11-recorridos-completos-ejemplos-de-uso) |
| Administración | [3. Roles](#3-roles-y-permisos) y [9. Configuración](#9-equipo-clientes-contenido-apariencia-y-configuración) | Todo lo demás |
| Dueño que la instala | [12. Instalar sin código](#12-dueño-de-la-tienda-instalar-y-personalizar-sin-código) | [10. Adaptar a tu negocio](#10-adaptar-a-tu-negocio-ejemplos-por-tipo) |

Los avisos destacados significan:

> [!TIP]
> Un atajo o una buena práctica.

> [!IMPORTANT]
> Algo que conviene no pasar por alto.

> [!WARNING]
> Algo que puede causar un problema (dinero, inventario o privacidad) si se hace mal.

---

## 2. La tienda en una imagen

Tienda Abierta tiene dos partes con direcciones distintas: la **tienda** (la ve
cualquiera) y el **panel** (solo el equipo). El cliente compra en la tienda; el
pedido aparece en el panel, donde el equipo lo cobra, lo prepara y lo entrega.

```mermaid
flowchart LR
  subgraph Tienda["Tienda (clientes)"]
    T1[Inicio] --> T2[Productos]
    T2 --> T3[Ficha del producto]
    T3 --> T4[Carrito]
    T4 --> T5[Checkout]
    T6["Mi cuenta: pedidos y perfil"]
  end
  subgraph Pago["Pago en línea (opcional)"]
    S[Stripe o Mercado Pago]
  end
  subgraph Panel["Panel (equipo)"]
    P1[Panel de control]
    P2[Pedidos]
    P3[Productos e inventario]
    P4[Cupones y clientes]
    P5[Contenido y configuración]
  end
  T5 -- "pedido nuevo" --> P2
  T5 -. "si eligió pagar en línea" .-> S
  S -. "aviso: pagado" .-> P2
  P2 -- "confirmar descuenta inventario" --> P3
  P3 -- "existencias y precios" --> T2
  P5 -- "textos, zonas y envío" --> T5
```

### Mapa de pantallas

| Tienda | Mi cuenta (clientes) | Panel (equipo) |
|---|---|---|
| Inicio | Entrar o crear cuenta | Panel de control |
| Productos y categorías | Recuperar contraseña | Pedidos y detalle |
| Ficha del producto | Inicio de la cuenta | Productos (nuevo y editar) |
| Carrito | Mis pedidos y detalle | Inventario |
| Checkout | Mi perfil | Cupones |
| Pago: gracias / no se completó | Mis suscripciones (reservado) | Clientes |
| Aviso de privacidad | | Contenido · Apariencia · Configuración · Instalación |

---

## 3. Roles y permisos

| Rol | Dónde entra | Para qué |
|---|---|---|
| Cliente invitado | Tienda | Comprar sin crear cuenta. |
| Cliente con cuenta | Tienda → **Mi cuenta** | Comprar, ver su historial, cancelar un pedido pendiente, editar su perfil. |
| Personal (staff) | Panel | Atender pedidos y mantener el catálogo. |
| Administración | Panel | Todo lo del personal, más **Apariencia** y **Configuración**. |

### Matriz de permisos

| Acción | Invitado | Cliente con cuenta | Personal | Administración |
|---|:-:|:-:|:-:|:-:|
| Ver catálogo y comprar | ✓ | ✓ | | |
| Usar un cupón | ✓ | ✓ | | |
| Ver historial de pedidos | | ✓ | | |
| Cancelar su pedido pendiente | | ✓ | | |
| Ver y avanzar pedidos | | | ✓ | ✓ |
| Crear y editar productos | | | ✓ | ✓ |
| Ajustar inventario | | | ✓ | ✓ |
| Crear y editar cupones | | | ✓ | ✓ |
| Ver clientes | | | ✓ | ✓ |
| Editar textos de la portada | | | ✓ | ✓ |
| Apariencia: colores, fuentes y portada | | | | ✓ |
| Configuración: zonas, envío y ajustes | | | | ✓ |
| Usar el asistente de IA (si está activado) | | | ✓ | ✓ |
| Marcar un pedido como **Pagado** | | | | |

> [!IMPORTANT]
> Nadie marca un pago como **Pagado** a mano. Solo lo hace el aviso del
> proveedor de pago en línea (Stripe o Mercado Pago), y solo si el monto cobrado
> coincide con el total. Si cobras por fuera (transferencia, efectivo), confirma
> el pedido y listo.

Las cuentas del equipo las da de alta administración. La primera se crea en
`/instalar` (sección 12); las demás, como dice el manual técnico en *Primera
cuenta del panel*.

---

## 4. Clientes: comprar en la tienda

### El recorrido de compra

```mermaid
flowchart TD
  A[Entra a la tienda] --> B[Elige productos]
  B --> C[Agregar al carrito]
  C --> D{"¿Algo más?"}
  D -- Sí --> B
  D -- No --> E[Ir al checkout]
  E --> F[Datos de contacto]
  F --> G{"¿Cómo lo recibe?"}
  G -- A domicilio --> G1[Dirección en una zona de entrega]
  G -- Recoger --> G2[Ve la dirección de la tienda]
  G -- Envío nacional --> G3["Dirección completa; se suma el envío"]
  G1 --> H[Cupón opcional]
  G2 --> H
  G3 --> H
  H --> I{"¿Cómo paga?"}
  I -- Pagar en línea ahora --> J[Página de pago de Stripe o Mercado Pago]
  I -- Te contactamos --> K["Pedido recibido; la tienda le escribe"]
  J --> L["Regresa a la tienda; el pago se confirma en segundos"]
```

### 4.1 Explorar el catálogo

La portada presenta la tienda y lleva a **Ver productos** o **Ver categorías**.

![Portada de la tienda en computadora](img/escritorio/tienda-inicio.png)

En **Productos** filtras por tipo (en el ejemplo: alimentos, bebidas y paquetes) y
desde **Categorías** ves cada grupo. Las tarjetas avisan **Pocas uds.** cuando
quedan pocas existencias.

![Catálogo de productos](img/escritorio/tienda-catalogo.png)

### 4.2 La ficha del producto

Muestra precio, presentación, descripción y, según el tipo de negocio,
ingredientes, sellos o tabla nutricional. Eliges la cantidad con **−** y **+** y
tocas **Agregar al carrito**.

![Ficha de un producto](img/escritorio/tienda-ficha.png)

### 4.3 El carrito

Al agregar, el carrito se abre solo a la derecha. Ahí cambias cantidades, quitas
productos y ves el subtotal. **Ir al checkout** te lleva a pagar; **Seguir
comprando** lo cierra. El ícono del carrito, arriba a la derecha, lo vuelve a abrir.

![Carrito abierto](img/escritorio/tienda-carrito.png)

> [!TIP]
> El carrito se guarda en tu navegador. Si cierras la pestaña y vuelves más
> tarde desde el mismo dispositivo, tus productos siguen ahí.

### 4.4 Checkout paso a paso

**Paso 1. Datos de contacto.** Nombre completo, correo y teléfono a 10 dígitos.
A la derecha ves el resumen de tu pedido.

![Checkout vacío](img/escritorio/checkout-1-vacio.png)

**Paso 2. Cómo quieres recibir tu pedido.** La tienda decide cuáles de estas
tres opciones ofrece:

| Opción | Qué te pide | Costo | Cuándo conviene |
|---|---|---|---|
| **Entrega a domicilio** | Calle, número, **zona de entrega** y código postal | Sin costo | Vives en una de las zonas que la tienda atiende |
| **Recoger en tienda** | Nada más; te muestra la dirección | Sin costo | Prefieres pasar por tu pedido |
| **Envío a todo el país** | Dirección completa con ciudad y estado | El que fije la tienda (en el ejemplo, $150) | Estás en otra ciudad |

| Entrega a domicilio | Envío a todo el país | Recoger en tienda |
|---|---|---|
| ![Entrega a domicilio](img/escritorio/checkout-2-domicilio.png) | ![Envío a todo el país](img/escritorio/checkout-3-envio.png) | ![Recoger en tienda](img/escritorio/checkout-4-recoger.png) |

> [!NOTE]
> Si tu colonia no aparece en **Zona de entrega**, la tienda no entrega a
> domicilio ahí todavía. Elige recoger o envío, o escríbele a la tienda.

**Paso 3. Cupón (opcional).** Escribe el código y toca **Aplicar**. Verás el
descuento antes de pagar. El cupón descuenta los productos, no el envío.

![Cupón aplicado](img/escritorio/checkout-5-cupon.png)

**Paso 4. Cómo prefieres pagar.**

| Pagar en línea ahora | Te contactaremos para el pago |
|---|---|
| ![Pagar en línea](img/escritorio/checkout-6-pago-en-linea.png) | ![Elegir SPEI](img/escritorio/checkout-7-te-contactamos.png) |
| Solo aparece si la tienda lo activó. El botón dice **Ir a pagar** y te lleva a la página segura de Stripe o Mercado Pago. Tus datos de tarjeta nunca pasan por la tienda. | Eliges PayPal, SPEI (transferencia) u OXXO (efectivo). El botón dice **Enviar pedido**: no se cobra nada en ese momento y la tienda te contacta. |

También puedes dejar **Notas adicionales** (por ejemplo, "tocar el timbre dos veces").

**Paso 5. Pedido recibido.** Verás tu número de pedido. Guárdalo: es lo que la
tienda te pedirá si preguntas por él.

![Pedido recibido](img/escritorio/checkout-8-recibido.png)

Si elegiste pagar en línea, al terminar regresas a una de estas dos páginas:

| Pago completado | Pago no completado |
|---|---|
| ![Gracias por tu compra](img/escritorio/pago-gracias.png) | ![No se completó el pago](img/escritorio/pago-cancelado.png) |
| El pago se confirma en unos segundos y se ve en **Mis pedidos**. | Tu pedido **sí** quedó registrado, sin cobro. La tienda te contacta para completarlo. |

> [!IMPORTANT]
> Precios, existencias y cupón se vuelven a calcular al enviar el pedido. Si algo
> cambió mientras comprabas (se agotó un producto, venció el cupón), la tienda te
> avisa y no registra nada a medias.

---

## 5. Clientes: tu cuenta

Tener cuenta es opcional. Sirve para ver tus pedidos y no volver a escribir tus
datos. Entra desde **Mi cuenta**, al pie de cualquier página.

| Entrar | Crear cuenta | Olvidé mi contraseña |
|---|---|---|
| ![Iniciar sesión](img/escritorio/cuenta-login.png) | ![Crear cuenta](img/escritorio/cuenta-crear.png) | ![Recuperar contraseña](img/escritorio/cuenta-recuperar.png) |

### Crear cuenta

1. **Crear cuenta**: nombre, correo y una contraseña de 8 caracteres o más.
2. Te llega un correo para **confirmar tu cuenta**. Abre el enlace (funciona
   aunque lo abras en otro dispositivo). Sin confirmar no puedes entrar.

### Olvidé mi contraseña

1. En **Iniciar sesión**, toca **¿Olvidaste tu contraseña?**
2. Escribe tu correo y toca **Enviar enlace**. Si hay una cuenta, te llega un correo.
3. Ábrelo y define tu contraseña nueva. El enlace sirve una vez y vence pronto.

### Lo que ves en Mi cuenta

![Inicio de Mi cuenta](img/escritorio/cuenta-inicio.png)

- **Pedidos recientes** con su estado.
- **Ver todos mis pedidos**: historial completo, con productos, total y forma de pago.
- **Editar perfil**: nombre y teléfono (el correo no se cambia).

| Mis pedidos | Detalle de un pedido | Mi perfil |
|---|---|---|
| ![Historial de pedidos](img/escritorio/cuenta-pedidos.png) | ![Detalle de un pedido](img/escritorio/cuenta-pedido-detalle.png) | ![Mi perfil](img/escritorio/cuenta-perfil.png) |

El detalle muestra una barra de avance (Recibido → Confirmado → En prep. →
Listo → Entregado), los productos, el descuento, el envío, la dirección y el
estado del pago.

### Estados de un pedido

```mermaid
stateDiagram-v2
  [*] --> Pendiente: el cliente envía el pedido
  Pendiente --> Confirmado: la tienda acepta y descuenta inventario
  Pendiente --> Cancelado: el cliente o la tienda cancelan
  Confirmado --> Preparando
  Preparando --> Listo
  Listo --> Entregado
  Confirmado --> Cancelado: se devuelve inventario
  Preparando --> Cancelado: se devuelve inventario
  Listo --> Cancelado: se devuelve inventario
  Entregado --> [*]
  Cancelado --> [*]
```

| Estado | Qué significa para el cliente |
|---|---|
| Pendiente | La tienda lo recibió. Si no pagaste en línea, te contactará para el pago. Aún puedes cancelarlo tú. |
| Confirmado | El pago está recibido o acordado. Ya no puedes cancelarlo desde tu cuenta: escríbele a la tienda. |
| Preparando | Lo están preparando. |
| Listo para entregar | Listo para salir o para que pases por él. |
| Entregado | Lo recibiste. |
| Cancelado | Se canceló y no se cobra. |

El **aviso de privacidad** (enlace al pie de la tienda) dice qué datos se guardan
y cómo pedir que se corrijan o borren.

---

## 6. Equipo: entrar al panel

1. Abre la dirección del **panel** (es distinta de la tienda).
2. Escribe tu correo y contraseña y toca **Entrar al panel**.
3. Solo entran cuentas dadas de alta como equipo; cualquier otra ve "Tu cuenta
   no tiene acceso al panel".

| Entrar al panel | Recuperar contraseña |
|---|---|
| ![Entrar al panel](img/escritorio/panel-login.png) | ![Recuperar contraseña del panel](img/escritorio/panel-recuperar.png) |

El enlace **¿Primera vez? Revisar la instalación** lleva a `/instalar`, la lista
que revisa que todo esté listo (sección 12).

### El panel de control

Lo primero que ves al entrar: pedidos de hoy, ingresos de hoy, pedidos pendientes
y alertas de pocas existencias, con los pedidos recientes y los productos por
agotarse. El menú de la izquierda lleva a cada sección.

![Panel de control](img/escritorio/panel-inicio.png)

---

## 7. Equipo: atender pedidos

### 7.1 La lista de pedidos

**Pedidos** muestra todo lo recibido. Arriba filtras por estado (Pendientes,
Confirmados, Preparando…). Cada fila tiene número, cliente, fecha, estado, pago,
total y **Ver** para abrir el detalle. En pantallas angostas algunas columnas se ocultan.

![Lista de pedidos](img/escritorio/panel-pedidos.png)

### 7.2 El detalle de un pedido

![Detalle de un pedido en el panel](img/escritorio/panel-pedido-detalle.png)

| Bloque | Qué te dice |
|---|---|
| **Cliente** | Nombre, correo y teléfono para contactarlo. |
| **Pago** | Estado del pago (Pendiente, Pagado o Fallido), forma de pago y, si fue en línea, el número del cobro en el proveedor. |
| **Entrega** | A domicilio, recoger o envío, y su costo. |
| **Dirección de entrega** | Calle, colonia, ciudad, código postal y referencias. |
| **Productos** | Lo que pidió, subtotal, cupón usado, envío y total. |
| **Estado** (arriba a la derecha) | La lista para avanzar el pedido. |

### 7.3 Estado del pago

| Estado del pago | Qué significa | Qué haces |
|---|---|---|
| Pendiente | No hay pago en línea confirmado. | Contacta al cliente para cobrar (transferencia, efectivo, liga). |
| **Pagado** | El proveedor confirmó el cobro por el total exacto. | Confirma el pedido y prepáralo. |
| Fallido | El proveedor rechazó el cobro. | Contacta al cliente; puedes cobrar por fuera. |

### 7.4 Avanzar un pedido

Abre el pedido y cambia la lista **Estado**. El panel solo ofrece los pasos
permitidos, y la base de datos revisa cada cambio, así que no se puede saltar un
paso ni reabrir un pedido entregado.

| Desde | Puedes pasar a | Qué pasa con el inventario |
|---|---|---|
| Pendiente | Confirmado o Cancelado | Al confirmar, se descuenta. |
| Confirmado | Preparando o Cancelado | Si cancelas, se devuelve solo. |
| Preparando | Listo para entregar o Cancelado | Si cancelas, se devuelve solo. |
| Listo para entregar | Entregado o Cancelado | Si cancelas, se devuelve solo. |
| Entregado o Cancelado | (fin) | |

> [!WARNING]
> Confirma un pedido solo cuando el pago esté recibido o acordado: confirmar
> descuenta existencias. Si no alcanza el inventario, la base de datos no deja
> confirmar y te lo avisa.

Si la tienda configuró Slack, cada pedido nuevo también llega como aviso a un canal.

---

## 8. Equipo: productos, inventario y cupones

### 8.1 Productos

**Productos** lista el catálogo con tipo, precio base, existencias y si está
activo, con un enlace para editar cada uno.

![Lista de productos](img/escritorio/panel-productos.png)

**Agregar producto** abre el formulario. Los campos se adaptan al tipo de
negocio: una tienda de comida ve ingredientes, tabla nutricional y sellos; una de
ropa ve talla y no ve ingredientes.

| Nuevo producto | Editar producto |
|---|---|
| ![Formulario de producto nuevo](img/escritorio/panel-producto-nuevo.png) | ![Editar un producto](img/escritorio/panel-producto-editar.png) |

| Campo | Para qué sirve | Ejemplo |
|---|---|---|
| Nombre | Lo que ve el cliente | Pan de masa madre |
| Categoría | Agrupa en la tienda | Panadería |
| Tipo | Producto, bebida, paquete… según tu negocio | Alimento |
| Tagline | Frase corta bajo el nombre | Hogaza de fermentación lenta |
| Descripción larga | Texto de la ficha | Corteza crujiente y miga suave… |
| Color | Color de acento en tarjetas y ficha | Ámbar |
| Variante y precio | Talla, tamaño, presentación o modelo, con su precio | Hogaza 800 g · $85 |
| *Slug* | La parte de la dirección web del producto | `pan-masa-madre` |

> [!TIP]
> Para ocultar un producto sin borrarlo, desactívalo. Sus pedidos anteriores
> siguen intactos.

### 8.2 Inventario

Existencias por producto, con su umbral de alerta. En naranja, lo que está por
agotarse.

![Inventario](img/escritorio/panel-inventario.png)

**Ajustar** abre una ventana para sumar o restar unidades:

![Ajustar inventario](img/escritorio/panel-inventario-ajustar.png)

1. Usa **−** y **+** (o escribe la cantidad): positivo suma, negativo resta.
2. **Avisar cuando queden menos de**: el umbral de "pocas existencias".
3. **Ocultar automáticamente cuando se agote**: el producto desaparece de la
   tienda al llegar a cero.
4. **Nota interna**: por qué cambió (merma, producción nueva). Queda registrada.
5. **Guardar cambios**.

### 8.3 Cupones

| Lista de cupones | Nuevo cupón |
|---|---|
| ![Cupones](img/escritorio/panel-cupones.png) | ![Nuevo cupón](img/escritorio/panel-cupon-nuevo.png) |

| Campo | Ejemplo | Nota |
|---|---|---|
| Código | `VERANO25` | Se guarda en mayúsculas. |
| Tipo y valor | Porcentaje 10 % o monto fijo $50 | |
| Pedido mínimo | $200 | Vacío = sin mínimo. |
| Máximo de usos | 100 | Vacío = ilimitado. |
| Fecha de expiración | 31/12 | Vacío = no vence. |
| Cupón activo | ✓ | Desactívalo para pausarlo sin borrarlo. |

La tienda valida vigencia, usos y mínimo con la misma regla en la vista previa
del checkout y al cobrar.

---

## 9. Equipo: clientes, contenido, apariencia y configuración

### Clientes

Lista de clientes con cuenta: correo, teléfono, número de pedidos y desde cuándo
son clientes. Los invitados no aparecen aquí; sus datos están en cada pedido.

![Clientes](img/escritorio/panel-clientes.png)

### Contenido

Textos e imágenes de la portada y de "Acerca de nosotros", sin tocar código. Cada
campo tiene su propio botón **Guardar**.

![Contenido de la tienda](img/escritorio/panel-contenido.png)

### Apariencia (solo administración)

Aquí decides cómo se ve la tienda, sin programar: colores, fuentes, esquinas,
productos por fila y el orden de las secciones de la portada. El panel usa el
mismo color de acento y las mismas fuentes.

![Editor de apariencia con un tema elegido y su vista previa](img/escritorio/apariencia-1-tema.png)

A la izquierda eliges; a la derecha ves una **vista previa** de la tienda. Nada
cambia para tus clientes hasta que guardas.

```mermaid
flowchart LR
  A[Elige un tema] --> B[Ajusta colores y fuentes]
  B --> C[Forma y productos por fila]
  C --> D[Ordena la portada]
  D --> E{¿Te gusta la vista previa?}
  E -- No --> F[Deshacer cambios]
  F --> A
  E -- Sí --> G[Guardar cambios]
  G --> H[La tienda se actualiza en unos segundos]
```

**Paso a paso**

1. En el menú del panel entra a **Apariencia**.
2. **Tema**: toca uno como punto de partida (colores, fuentes y esquinas).
3. **Colores**: toca el cuadro para elegir, o escribe el código (por ejemplo
   `#B4532A`). Son cinco: acento (botones y enlaces), texto, fondo, bordes y texto
   secundario.
4. **Tipografía**: fuente de títulos y fuente del texto, con muestra. Opcional:
   títulos en mayúsculas.
5. **Forma y catálogo**: esquinas rectas, suaves o redondas, y cuántos productos
   por fila en computadora (en celular siempre son 2).
6. **Secciones de la portada**: sube o baja con las flechas y quita la palomita a
   las que no uses.
7. Toca **Guardar cambios** y luego **Ver tienda** para comprobarlo.

![Secciones de la portada: Productos subió y Categorías quedó oculta](img/escritorio/apariencia-2-portada.png)

**Los temas incluidos**

| Tema | Cómo se ve | Para qué negocio |
|---|---|---|
| **Lino** (por defecto) | Terracota sobre crema, títulos con serif | Panaderías, cafés, productos hechos a mano |
| **Grafito** | Azul intenso y gris, letra moderna, 4 por fila | Tecnología, papelería, catálogos grandes |
| **Bosque** | Verde profundo, serif elegante, esquinas redondas | Productos naturales, plantas, cosmética |
| **Coral** | Rojo coral, títulos en mayúsculas, 4 por fila | Ropa, accesorios, marcas juveniles |
| **Arena** | Ocre y arena, serif clásica, esquinas rectas | Artesanías, decoración, regalos |

| Grafito | Bosque | Coral | Arena |
|---|---|---|---|
| ![Tienda con el tema Grafito](img/escritorio/tema-grafito.png) | ![Tienda con el tema Bosque](img/escritorio/tema-bosque.png) | ![Tienda con el tema Coral](img/escritorio/tema-coral.png) | ![Tienda con el tema Arena](img/escritorio/tema-arena.png) |

**Ejemplos de uso**

- *Los colores de tu logotipo*: elige el tema más parecido y cambia solo el
  **acento** por el color de tu marca.
- *Catálogo grande*: 4 productos por fila y la sección **Productos** arriba.
- *Tienda de un solo producto estrella*: oculta **Categorías** y deja la portada,
  productos y "Acerca de nosotros".

> [!TIP]
> Si aparece un aviso amarillo ("se lee poco"), ese color tiene poco contraste y a
> algunas personas les costará leer. Ajústalo antes de guardar.

> [!NOTE]
> **Deshacer cambios** regresa a lo último guardado. **Volver al tema original**
> pone el tema Lino. Un color mal escrito no se guarda: el panel te avisa.

### Configuración (solo administración)

![Configuración](img/escritorio/panel-configuracion.png)

| Ajuste | Qué hace |
|---|---|
| Umbral global de pocas existencias | Cuántas unidades marcan "Pocas existencias" si el producto no tiene el suyo. |
| Costo del envío a todo el país | Se suma al total cuando el cliente elige envío. Vacío = el valor de la variable del hosting. |
| Descuento para suscriptores | Reservado para cuando se activen las suscripciones. |
| Idioma general de la plataforma | El idioma de quien todavía no elige uno y el del aviso de Slack. "El de la instalación" = el de la variable del hosting. Cada persona puede cambiar el suyo con el selector de idioma (sección 17). |
| **Zonas de entrega** | Colonias o zonas a las que entregas a domicilio. Agrega o elimina. Si una zona no está, el checkout no acepta pedidos a domicilio ahí. |

### Asistente de IA

Un chat dentro del panel que te explica cómo usar cada pantalla y te ayuda a
redactar textos. Solo aparece si quien instaló la tienda lo activó (ver
[Si no está activado](#si-no-está-activado)).

**Cómo abrirlo**

1. En cualquier pantalla del panel, toca el botón **Asistente** (abajo a la derecha).
2. Se abre un panel a la derecha; en el celular ocupa toda la pantalla.
3. Escribe tu pregunta y toca **Enviar**, o toca una de las preguntas de ejemplo.
   Enter también envía; Shift + Enter hace un salto de línea.
4. Para cerrarlo, toca la **X** o la tecla Esc. Para empezar de cero, toca el bote
   de basura (**Borrar conversación**).

| En la computadora | En el celular |
|---|---|
| ![Asistente abierto con una pregunta y su respuesta](img/escritorio/asistente.png) | <img src="img/celular/asistente.png" width="200" alt="Asistente en celular"> |

*Capturas en modo de prueba (demo): la respuesta es un texto fijo que repite la
pregunta. Con un proveedor de IA configurado, el asistente responde de verdad.*

**Qué puedes preguntarle** (ejemplos de la panadería de las capturas):

- "¿Cómo marco un pedido como entregado?"
- "Un cliente quiere cancelar su pedido, ¿qué pasa con el inventario?"
- "Llegaron 30 conchas, ¿cómo las sumo al inventario?"
- "¿Cómo hago un cupón de 10 % para clientes nuevos que venza a fin de mes?"
- "Escribe la descripción de un pan de muerto de 500 g, en tono cálido y en tres líneas."
- "Ayúdame a responderle a un cliente que su pedido llega mañana en la tarde."

En otros negocios: "Escribe la descripción de una playera de algodón con tallas
CH a G" (ropa), "Redacta un aviso de que cerramos el lunes por inventario"
(cualquiera) o "¿Qué significa Listo para entregar?".

**Qué no hace**

- **No ve tus datos.** No conoce tus pedidos, productos ni clientes. Si le preguntas
  "¿cuántos pedidos tengo hoy?", te dice en qué pantalla verlo.
- **No hace cambios.** No confirma pedidos, no cambia precios ni crea cupones: te
  dice los pasos y tú los haces.
- **No guarda la conversación.** Se borra al recargar la página o cerrar la pestaña.
- **Puede equivocarse.** Revisa lo que te diga, sobre todo si tiene que ver con
  dinero o inventario.

> [!WARNING]
> No escribas datos personales de clientes (nombre completo, teléfono, dirección,
> correo). No hacen falta: escribe "el cliente" o "la clienta". El aviso arriba del
> chat te dice a dónde va lo que escribes: al proveedor de IA que eligió tu
> organización, o a su propio servidor si usa un modelo propio.

**Qué ve cada rol**

| | Personal | Administración |
|---|:-:|:-:|
| Botón **Asistente** cuando está activado | ✓ | ✓ |
| Ayuda con pedidos, productos, inventario, clientes, cupones y contenido | ✓ | ✓ |
| Ayuda con **Apariencia** y **Configuración** | | ✓ |
| Botón **Asistente** cuando falta activarlo, con lo que falta | | ✓ |

Si alguien del personal pregunta por Apariencia o Configuración, el asistente
responde que esa sección no está disponible para su cuenta y que lo pida a
administración.

#### Si no está activado

El personal no ve el botón. Administración sí lo ve: al abrirlo dice "El
asistente aún no está activado" y qué falta. Para activarlo, quien instaló la
tienda agrega unas variables en el hosting del panel; los pasos, con OpenAI,
Claude, Gemini o un modelo propio, están en el
[manual técnico, sección 19](manual-tecnico.md#19-asistente-de-ia).

---

## 10. Adaptar a tu negocio: ejemplos por tipo

El tipo de negocio se elige con una variable (`NEXT_PUBLIC_NICHO`, sección 12) y
cambia categorías, palabras del formulario y secciones de la ficha.

| Tipo | Categorías de ejemplo | La variante se llama | La ficha muestra | Entrega sugerida |
|---|---|---|---|---|
| `generico` | Novedades, Más vendidos, Ofertas, Paquetes | Presentación | Advertencias | Recoger, zonas |
| `alimentos` | Panadería, Despensa, Bebidas, Paquetes | Presentación | Ingredientes, tabla nutricional, sellos, contenido neto, advertencias | Zonas, recoger |
| `ropa` | Mujer, Hombre, Infantil, Accesorios | Talla | Advertencias | Envío, recoger |
| `artesanias` | Textiles, Cerámica, Madera, Regalos | Modelo | Advertencias | Envío, recoger |
| `abarrotes` | Despensa, Bebidas, Limpieza, Botanas | Presentación | Ingredientes, tabla nutricional, sellos, contenido neto, advertencias | Zonas, recoger |
| `belleza` | Piel, Cabello, Maquillaje, Kits | Presentación | Ingredientes, sellos, contenido neto, advertencias | Envío, recoger |

En todos los tipos, la ficha muestra además la descripción y **Modo de uso y cuidados**
si los llenas. La entrega sugerida se usa solo si no defines `NEXT_PUBLIC_ENTREGA`.

### Ejemplos de uso

- **Panadería de barrio (alimentos).** Entrega a domicilio en 5 colonias cercanas y
  recoger en el local. Sin pago en línea: cobra por transferencia al confirmar.
  Usa un cupón de 10 % para clientes nuevos.
- **Marca de ropa (ropa).** Envío a todo el país a $150 y pago en línea con
  Mercado Pago. Activa *Ocultar automáticamente cuando se agote* para no vender
  prendas sin existencias.
- **Taller de cerámica (artesanias).** Piezas únicas con 1 unidad de inventario y
  *Ocultar automáticamente cuando se agote*. Envío nacional y recoger en el taller.
- **Tiendita (abarrotes).** Recoger y entrega en la colonia; los clientes compran
  como invitados. El equipo revisa **Pedidos → Pendientes** cada mañana.
- **Productos de belleza (belleza).** Kits como paquetes, pago con Stripe y un
  cupón de monto fijo con pedido mínimo ($50 de descuento desde $200).

### Cómo pedirle a una IA que te ayude a editarlo o adaptarlo a tu negocio

Un asistente de IA (ChatGPT, Claude, Gemini, Copilot o el que uses) puede ayudarte
a elegir colores, escribir descripciones de productos o preparar cambios para
quien programa. No necesitas saber programar: necesitas darle **buen contexto**.

```mermaid
flowchart LR
  A[1. Explica tu negocio] --> B[2. Di qué quieres cambiar]
  B --> C[3. Comparte capturas o archivos]
  C --> D[4. Pide el resultado en un formato claro]
  D --> E[5. Revisa y prueba antes de publicar]
```

**1. Qué contarle**

- Qué vendes, a quién y en qué ciudad; cómo entregas y cobras.
- Que usas **Tienda Abierta**, una tienda en línea de código abierto.
- Qué quieres lograr ("que se vea más elegante", "que la variante diga *talla*").
- Qué no debe cambiar (por ejemplo, los precios o el pago en línea).

**2. Qué compartirle**

| Para… | Comparte |
|---|---|
| Colores y fuentes | Una captura de tu tienda y de tu logotipo |
| Descripciones de productos | Nombre, precio, presentación y lo que lo hace especial |
| Ajustes que hará quien programa | Los archivos que indica el [manual técnico](manual-tecnico.md#18-cómo-pedirle-a-una-ia-que-te-ayude-a-editarlo-o-adaptarlo-a-tu-negocio) |

> [!WARNING]
> Nunca compartas contraseñas, llaves (`SUPABASE_SERVICE_ROLE_KEY`, llaves de
> Stripe o Mercado Pago), el archivo `.env` ni datos de tus clientes.

**3. Instrucciones de ejemplo para copiar**

- *Colores*: "Vendo velas artesanales en Oaxaca. Mi logotipo es vino (#7A2E3B). Uso
  Tienda Abierta, que tiene un editor con 5 colores: acento, texto, fondo, bordes y
  texto secundario. Propón los 5 códigos #RRGGBB para que el texto se lea bien
  (contraste de 4.5 a 1 o más) y explica cada uno."
- *Productos*: "Escribe nombre, frase corta (máximo 8 palabras) y descripción de 2
  frases para estos 6 productos de mi tienda de café de especialidad: …"
- *Tipo de negocio*: "Quiero usar Tienda Abierta para una florería. ¿Qué
  categorías, nombre de variante (tamaño, arreglo…) y formas de entrega me
  recomiendas?"

**4. Antes de publicar**

1. Pega los colores en **Apariencia** y revisa la vista previa: si sale un aviso de
   contraste, pide a la IA otra opción.
2. Revisa precios, nombres y descripciones: la IA puede inventar datos.
3. Los cambios de código pásalos a quien programa con la lista de revisión del
   manual técnico: no se publican sin probarlos.

---

## 11. Recorridos completos (ejemplos de uso)

### Recorrido A: pedido con pago en línea

```mermaid
sequenceDiagram
  actor C as Cliente
  participant T as Tienda
  participant P as Stripe o Mercado Pago
  participant B as Base de datos
  actor E as Equipo en el panel
  C->>T: Checkout con "Pagar en línea ahora"
  T->>B: Registra el pedido Pendiente, pago pendiente
  T->>P: Abre la página de pago con el total
  C->>P: Paga
  P->>T: Aviso firmado de cobro aprobado
  T->>B: Revisa el monto y marca el pago como Pagado
  P-->>C: Regresa a "Gracias por tu compra"
  E->>B: Ve el pago Pagado y confirma el pedido
  B->>B: Descuenta inventario
  E->>B: Preparando, Listo, Entregado
```

1. Sofía compra una **Canasta de regalo** y elige **Recoger en tienda** y
   **Pagar en línea ahora**.
2. Paga en la página de Stripe y vuelve a "¡Gracias por tu compra!".
3. En el panel, Mariana ve el pedido con pago **Pagado**, lo pasa a
   **Confirmado** y luego a **Preparando**.
4. Cuando está listo lo marca **Listo para entregar**; Sofía pasa por él y queda
   **Entregado**.

### Recorrido B: pedido con transferencia (sin pago en línea)

1. Carmen pide un pan y una mermelada con **Entrega a domicilio** en Zona Centro y elige **SPEI**.
2. El pedido llega **Pendiente**. Mariana le escribe con los datos de la cuenta.
3. Carmen transfiere; Mariana lo revisa en su banco y confirma el pedido.
4. Preparando → Listo para entregar → Entregado.

### Recorrido C: un cliente cancela

1. Luis hizo un pedido y cambió de opinión. Entra a **Mi cuenta → Mis pedidos**.
2. Como sigue **Pendiente**, lo cancela desde el detalle. Queda **Cancelado**.
3. Si ya estuviera **Confirmado**, tendría que escribirle a la tienda; el equipo
   lo cancela desde el panel y el inventario regresa solo.

### Recorrido D: llegó producción nueva

1. Quedan 3 bolsas de **Granola de la casa** y el panel de control muestra la alerta.
2. En **Inventario**, Mariana toca **Ajustar** en la granola, suma 30 y escribe
   "Producción del lunes".
3. La alerta desaparece y el producto deja de mostrar **Pocas uds.** en la tienda.

---

## 12. Dueño de la tienda: instalar y personalizar sin código

La instalación paso a paso está en el README (camino "Sin programar"). Lo esencial:

```mermaid
flowchart LR
  A["1. Base de datos<br/>pegar un archivo en Supabase y Run"] --> B["2. Publicar<br/>botón de Vercel o Render y variables"]
  B --> C["3. /instalar en el panel<br/>revisar la lista y crear tu cuenta"]
  C --> D["4. Personalizar<br/>productos, zonas, textos"]
  D --> E["5. Compra de prueba<br/>antes de abrir"]
```

### La revisión de `/instalar`

Abre `https://tu-panel/instalar`. La lista marca **✓** lo que está listo, **✗** lo
que falta y **!** lo que conviene revisar: variables, base de datos, cuenta de
administración, tipo de negocio, entrega, pago en línea, correo y aviso de
privacidad. Cada punto dice qué hacer.

![Revisión de la instalación](img/instalacion/instalar-1-revision.png)

Mientras no exista una cuenta de administración, abajo aparece el formulario para
crearla. Te pide la **clave de instalación** (la variable `CLAVE_INSTALACION` que
pusiste en tu hosting), tu nombre, correo y una contraseña de 12 caracteres o más.

| Formulario | Cuenta creada |
|---|---|
| ![Crear la primera cuenta](img/instalacion/instalar-2-formulario.png) | ![Cuenta creada](img/instalacion/instalar-3-listo.png) |

> [!WARNING]
> Después de crear tu cuenta, borra la variable `CLAVE_INSTALACION` de tu hosting
> y vuelve a desplegar. El formulario ya no aparece cuando existe una cuenta de
> administración, pero así no queda una clave de más.

### Qué puedes cambiar sin programar

| Qué | Dónde |
|---|---|
| Tipo de negocio | Variable `NEXT_PUBLIC_NICHO` (`generico`, `alimentos`, `ropa`, `artesanias`, `abarrotes`, `belleza`) |
| Nombre, eslogan, ciudad, correo | `NEXT_PUBLIC_NOMBRE_NEGOCIO`, `NEXT_PUBLIC_ESLOGAN`, `NEXT_PUBLIC_CIUDAD`, `NEXT_PUBLIC_CORREO_CONTACTO` |
| Formas de entrega | `NEXT_PUBLIC_ENTREGA` (`zonas`, `recoger`, `envio`, separadas por coma) |
| Dirección para recoger | `NEXT_PUBLIC_DIRECCION_TIENDA` |
| Costo del envío y zonas | Panel → **Configuración** |
| Pago en línea | Variables del manual técnico, sección 14 |
| Textos e imágenes de la portada | Panel → **Contenido** |
| Colores, fuentes, esquinas, orden de la portada | Panel → **Apariencia** |
| Datos del aviso de privacidad | `NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO`, `NEXT_PUBLIC_CORREO_PRIVACIDAD` |

Después de cambiar una variable en tu hosting, **vuelve a desplegar** (botón
*Redeploy*) para que se vea. Pon los mismos valores en la tienda y en el panel.

> [!IMPORTANT]
> El aviso de privacidad trae un texto de ejemplo y muestra un recuadro amarillo
> mientras falten tus datos. Llena las variables y pide a un abogado que lo revise
> antes de vender.

![Aviso de privacidad con el recuadro de datos pendientes](img/escritorio/aviso-privacidad.png)

### Pago en línea: lo que decides tú

| Decisión | Opciones | Recomendación |
|---|---|---|
| ¿Lo usas? | Apagado (por defecto) o encendido | Empieza apagado si ya cobras por transferencia. |
| ¿Con quién? | Stripe o Mercado Pago | Cada uno cobra comisión por venta y la cambia con el tiempo: revísala en su sitio. |
| ¿Dónde publicas la tienda? | Vercel, Render u otro | El plan gratuito de Vercel es para uso no comercial; Render gratis se duerme sin visitas. Detalle en el README. |
| ¿Modo prueba o real? | Llaves de prueba primero | Haz una compra de prueba completa antes de usar las llaves reales. |

---

## 13. Usarla en el celular

La tienda y el panel se adaptan a la pantalla. En celular el menú se abre con
el botón **☰** de arriba a la derecha.

| Portada | Menú de la tienda | Catálogo | Ficha |
|---|---|---|---|
| <img src="img/celular/tienda-inicio.png" width="200" alt="Portada en celular"> | <img src="img/celular/tienda-menu.png" width="200" alt="Menú en celular"> | <img src="img/celular/tienda-catalogo.png" width="200" alt="Catálogo en celular"> | <img src="img/celular/tienda-ficha.png" width="200" alt="Ficha en celular"> |

| Carrito | Entrega | Pago | Pedido recibido |
|---|---|---|---|
| <img src="img/celular/tienda-carrito.png" width="200" alt="Carrito en celular"> | <img src="img/celular/checkout-4-recoger.png" width="200" alt="Elegir entrega en celular"> | <img src="img/celular/checkout-7-te-contactamos.png" width="200" alt="Elegir pago en celular"> | <img src="img/celular/checkout-8-recibido.png" width="200" alt="Pedido recibido en celular"> |

| Mi cuenta | Mis pedidos | Detalle | Perfil |
|---|---|---|---|
| <img src="img/celular/cuenta-inicio.png" width="200" alt="Mi cuenta en celular"> | <img src="img/celular/cuenta-pedidos.png" width="200" alt="Mis pedidos en celular"> | <img src="img/celular/cuenta-pedido-detalle.png" width="200" alt="Detalle de pedido en celular"> | <img src="img/celular/cuenta-perfil.png" width="200" alt="Perfil en celular"> |

En el panel, las tablas anchas (pedidos, inventario) se deslizan de lado con el dedo.

| Entrar | Menú del panel | Panel de control | Pedidos |
|---|---|---|---|
| <img src="img/celular/panel-login.png" width="200" alt="Entrar al panel en celular"> | <img src="img/celular/panel-menu.png" width="200" alt="Menú del panel en celular"> | <img src="img/celular/panel-inicio.png" width="200" alt="Panel de control en celular"> | <img src="img/celular/panel-pedidos.png" width="200" alt="Pedidos en celular"> |

| Detalle del pedido | Productos | Inventario | Cupones |
|---|---|---|---|
| <img src="img/celular/panel-pedido-detalle.png" width="200" alt="Detalle de pedido del panel en celular"> | <img src="img/celular/panel-productos.png" width="200" alt="Productos en celular"> | <img src="img/celular/panel-inventario.png" width="200" alt="Inventario en celular"> | <img src="img/celular/panel-cupones.png" width="200" alt="Cupones en celular"> |

> [!TIP]
> Para atender pedidos desde el celular todo el día, agrega el panel a la
> pantalla de inicio desde el navegador ("Agregar a pantalla de inicio").

---

## 14. Solución de problemas

| Lo que pasa | Por qué suele pasar | Qué hacer |
|---|---|---|
| No llega el correo de confirmación o de recuperación | Está en spam, o la tienda aún no configura su servidor de correo | Revisa spam. Mientras tanto se puede comprar como invitado. Equipo: manual técnico, *Correo*. |
| "El enlace del correo no es válido o ya expiró" | Ya se usó o venció | Pide uno nuevo. |
| "Tu cuenta no tiene acceso al panel" | La cuenta no está dada de alta como equipo o está inactiva | Administración la da de alta (manual técnico, 4.2). |
| No aparece **Configuración** o te regresa al inicio | Tu cuenta es de personal, no de administración | Pide a administración el cambio de rol. |
| Un producto no aparece en la tienda | Está desactivado, o se agotó con *Ocultar automáticamente cuando se agote* | Revisa **Productos** e **Inventario**. |
| El checkout dice que tu zona no tiene entrega | La colonia no está en **Zonas de entrega** | Agrégala en **Configuración** o elige otra forma de entrega. |
| No sale "Pagar en línea ahora" | La tienda no lo activó o faltan sus llaves | Manual técnico, sección 14. |
| Pagué en línea y el pedido dice "Pendiente" | El **estado del pedido** lo avanza la tienda; el **pago** se ve en el detalle | En el detalle, el pago debe decir **Pagado**. Si después de unos minutos sigue pendiente, la tienda revisa el aviso del proveedor (manual técnico, 14.5). |
| No deja confirmar un pedido | No alcanza el inventario | Ajusta existencias y vuelve a confirmar. |
| El envío sale "gratis" | No hay costo de envío configurado | **Configuración → Costo del envío a todo el país**. |
| No veo el botón **Asistente** | No está activado (mientras falta configurarlo, solo administración lo ve) | Administración lo abre para ver qué falta (manual técnico, sección 19). |
| El asistente dice que no pudo responder | Falla la conexión con el proveedor de IA o su configuración | Intenta en un momento. Si sigue, avisa a administración. |
| Cambié una variable y no se ve | Falta volver a desplegar | *Redeploy* en tu hosting, en la tienda y en el panel. |

---

## 15. Preguntas frecuentes

**¿Necesito cuenta para comprar?** No. Puedes comprar como invitado; la cuenta
solo sirve para ver tu historial.

**¿Puedo pagar en línea?** Si la tienda lo activó, verás "Pagar en línea ahora".
Si no, la tienda te contacta para el pago.

**¿La tienda ve mi tarjeta?** No. El pago en línea ocurre en la página de Stripe o
Mercado Pago; la tienda solo recibe el aviso de que se cobró.

**¿El cupón descuenta el envío?** No, solo los productos.

**¿Puedo cambiar mi pedido?** Mientras está **Pendiente** puedes cancelarlo y
hacer otro. Después, escríbele a la tienda.

**Equipo: ¿puedo borrar un pedido?** No. Se cancela, para que quede el historial y
el inventario regrese.

**Equipo: ¿el asistente ve mis pedidos o mis clientes?** No. Solo sabe cómo se
usa el panel y lo que tú le escribes; no puede hacer cambios
([Asistente de IA](#asistente-de-ia)).

**Equipo: ¿cómo doy de alta a alguien más?** Administración lo hace como dice el
manual técnico (4.2), con rol `staff` o `admin`.

**Dueño: ¿puedo cambiar los colores y las fuentes sin programar?** Sí, en
**Apariencia** ([sección 9](#apariencia-solo-administración)).

**Dueño: ¿puedo poner mi logotipo?** La tienda muestra la inicial del nombre en el
color de acento. Para un logotipo en imagen, quien programa cambia un archivo
(manual técnico, *Apariencia*).

**Dueño: ¿una IA puede ayudarme a adaptarla?** Sí, con buen contexto y revisando
antes de publicar ([guía](#cómo-pedirle-a-una-ia-que-te-ayude-a-editarlo-o-adaptarlo-a-tu-negocio)).

**Dueño: ¿cuánto cuesta?** El código es gratis. Pagas, si aplica, el hosting, el
dominio y la comisión del proveedor de pago en línea. Detalle en el README.

---

## 16. Glosario

| Palabra | Qué significa aquí |
|---|---|
| Tienda | Las páginas públicas donde compran los clientes. |
| Panel | La parte privada donde el equipo atiende pedidos. |
| Checkout | La pantalla donde el cliente da sus datos, elige entrega y pago, y envía el pedido. |
| Invitado | Cliente que compra sin crear cuenta. |
| Variante | Una versión de un producto con su propio precio: talla, tamaño, presentación o modelo. |
| Paquete | Producto que agrupa otros (por ejemplo, una canasta con pan, mermelada y granola). |
| Tema | Conjunto de colores, fuentes y esquinas que se elige en **Apariencia**. |
| Acento | Color principal de botones, enlaces y detalles. |
| Contraste | Qué tanto se distingue un color de otro. Con poco contraste el texto se lee mal. |
| Zona de entrega | Colonia o área a la que la tienda entrega a domicilio. |
| Umbral | Número de unidades que marca "pocas existencias". |
| Cupón | Código de descuento, por porcentaje o monto fijo. |
| Estado del pedido | En qué paso va: pendiente, confirmado, preparando, listo, entregado o cancelado. |
| Estado del pago | Si el pago en línea se confirmó: pendiente, pagado o fallido. |
| Pago en línea | Cobro con tarjeta en la página de Stripe o Mercado Pago. |
| SPEI | Transferencia bancaria en México. |
| Slug | La parte de la dirección web que identifica un producto, como `pan-masa-madre`. |
| Tipo de negocio (nicho) | La configuración que adapta palabras, categorías y campos a tu giro. |
| Variable de entorno | Un ajuste que se escribe en el hosting (Vercel, Render) y que cambia la tienda sin tocar código. |
| Redeploy | Volver a publicar la tienda para que tome los cambios de variables. |
| Asistente de IA | El chat del panel que explica cómo usar cada pantalla y ayuda a redactar textos. |
| `/instalar` | La página del panel que revisa la instalación y crea la primera cuenta. |

---

## 17. Idiomas

La tienda y el panel están en español, inglés, chino, japonés, portugués y
alemán, con variantes para Latinoamérica, Reino Unido y Portugal.

**Cambiar de idioma.** Elige el tuyo en el selector de idioma:

| Dónde | Dónde está el selector |
|---|---|
| Tienda | En el pie de página, abajo de todo. |
| Panel | Al final del menú, arriba de **Cerrar sesión** (en celular, dentro del menú ☰). También debajo del formulario para entrar al panel y en `/instalar`. |

La página cambia al momento. Si entraste con tu cuenta (en la tienda o en el
panel), el idioma se guarda en ella y te sigue: lo ves igual en otro navegador o en
otro celular en cuanto entras. Un cambio hecho en otro dispositivo donde ya tenías
la sesión abierta llega en unos minutos (10 como máximo). Sin cuenta, tu navegador
recuerda la elección por un año (cookie `idioma`); en otro navegador hay que
elegirlo otra vez.

Quien todavía no elige ve el **idioma general de la plataforma**, que administración
cambia en **Panel → Configuración**. Si no hay uno, ve el idioma de la instalación
(`IDIOMA_POR_DEFECTO`) o, si no está puesto, español de México.

> [!NOTE]
> Solo cambian los textos del sistema: botones, menús y avisos. Lo que escribe
> la gente (productos, textos de **Contenido**, notas de pedidos) se queda como
> se escribió, y los precios siguen en la moneda de la tienda. El aviso de Slack
> va en el idioma general. Los correos de cuenta van en el idioma de la
> instalación: su plantilla es una sola para toda la tienda.

Administración no puede cambiar el idioma de otra persona: cada quien elige el suyo.

**Corregir una traducción.** Las traducciones se hicieron con ayuda de IA y
todavía no las revisa una persona nativa. Si un texto suena raro o está mal:

1. Abre un issue en GitHub con el idioma, la pantalla, el texto que ves y cómo
   debería decir.
2. Si sabes editar archivos, los textos de las pantallas están en
   `packages/shared/idiomas/<idioma>.json` y los de este manual en `docs/<idioma>/`.
   Los pasos están en el [manual técnico](manual-tecnico.md#20-idiomas).
