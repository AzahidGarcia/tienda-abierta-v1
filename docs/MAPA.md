# Mapa de reglas de negocio

> Archivo GENERADO por `npm run mapa` (scripts/mapa/mapa.mjs). No lo edites a mano.
> Antes de cambiar una función de esta lista, mira quién la llama aquí, o corre
> `npm run impacto -- <función>` para ver también a quién afecta de forma indirecta.

## Comandos centrales (TypeScript)

### `packages/shared/dinero.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `MONEDA` | 2 | `packages/shared/dinero.ts` → formatCurrency [Módulo] |
| `formatCurrency` | 37 | `backoffice/app/(dashboard)/coupons/page.tsx` → CouponsPage [Página]<br>`backoffice/app/(dashboard)/orders/[id]/page.tsx` → OrderDetailPage [Página]<br>`backoffice/app/(dashboard)/orders/page.tsx` → OrdersPage [Página]<br>`backoffice/app/(dashboard)/page.tsx` → DashboardPage [Página]<br>`backoffice/app/(dashboard)/products/page.tsx` → ProductsPage [Página]<br>`backoffice/app/actions/coupons.ts` → saveCoupon [Acción]<br>`backoffice/components/apariencia/editor-apariencia.tsx` → VistaPrevia [Componente]<br>`packages/shared/cupones.ts` → couponProblem [Módulo]<br>`storefront/app/account/orders/[id]/page.tsx` → OrderDetailPage [Página]<br>`storefront/app/account/orders/page.tsx` → OrdersPage [Página]<br>`storefront/app/account/page.tsx` → AccountPage [Página]<br>`storefront/app/account/subscriptions/page.tsx` → SubscriptionsPage [Página]<br>`storefront/components/cart/cart-drawer.tsx` → CartDrawer [Componente]<br>`storefront/components/checkout/checkout-form.tsx` → CheckoutForm [Componente]<br>`storefront/components/products/add-to-cart-section.tsx` → AddToCartSection [Componente]<br>`storefront/components/products/product-grid.tsx` → ProductGrid [Componente]<br>`storefront/lib/notifications/slack.ts` → notifySlack [Módulo] |
| `centsToPesos` | 6 | `backoffice/components/coupons/coupon-form.tsx` → CouponForm [Componente]<br>`backoffice/components/products/product-form.tsx` → ProductForm [Componente]<br>`backoffice/components/settings/settings-form.tsx` → SettingsForm [Componente]<br>`packages/shared/dinero.ts` → formatCurrency [Módulo] |
| `pesosToCents` | 4 | `backoffice/app/actions/coupons.ts` → saveCoupon [Acción]<br>`backoffice/app/actions/settings.ts` → saveSettings [Acción]<br>`backoffice/components/coupons/coupon-form.tsx` → CouponForm [Componente]<br>`backoffice/components/products/product-form.tsx` → ProductForm [Componente] |
| `porcentajeDeCents` | 1 | `packages/shared/cupones.ts` → couponDiscountCents [Módulo] |
| `precioConSuscripcion` | 3 | `storefront/app/account/subscriptions/page.tsx` → SubscriptionsPage [Página]<br>`storefront/components/products/add-to-cart-section.tsx` → AddToCartSection [Componente]<br>`storefront/components/providers/cart-provider.tsx` → displayUnitPrice [Componente] |

### `packages/shared/cupones.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `couponProblem` | 2 | `storefront/app/actions/checkout.ts` → placeOrder [Acción]<br>`storefront/app/api/coupons/validate/route.ts` → GET [API] |
| `couponDiscountCents` | 2 | `storefront/app/actions/checkout.ts` → placeOrder [Acción]<br>`storefront/app/api/coupons/validate/route.ts` → GET [API] |

### `packages/shared/estados-pedido.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `ORDER_STATUSES` | 2 | `backoffice/app/(dashboard)/orders/page.tsx` → OrdersPage [Página]<br>`backoffice/app/actions/orders.ts` → inputSchema [Acción] |
| `ORDER_STATUS_LABEL` | 3 | `backoffice/app/(dashboard)/orders/[id]/page.tsx` → OrderDetailPage [Página]<br>`backoffice/app/actions/orders.ts` → updateOrderStatus [Acción] |
| `ALLOWED_TRANSITIONS` | 3 | `backoffice/app/(dashboard)/orders/[id]/page.tsx` → OrderDetailPage [Página]<br>`packages/shared/estados-pedido.ts` → canTransition [Módulo] |
| `canTransition` | 2 | `packages/shared/estados-pedido.ts` → clientePuedeCancelar [Módulo] |
| `clientePuedeCancelar` | 1 | `storefront/app/account/orders/[id]/page.tsx` → OrderDetailPage [Página] |

### `packages/shared/site-config.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `VALORES_POR_DEFECTO` | 16 | `packages/shared/site-config.ts` → construirSiteConfig [Módulo]<br>`packages/shared/site-config.ts` → textosMarca [Módulo] |
| `construirSiteConfig` | 2 | `packages/shared/site-config.ts` → siteConfig [Módulo] |
| `siteConfig` | 80 | `backoffice/app/(dashboard)/inventory/page.tsx` → InventoryPage [Página]<br>`backoffice/app/(dashboard)/orders/[id]/page.tsx` → OrderDetailPage [Página]<br>`backoffice/app/(dashboard)/page.tsx` → startOfTodayIso [Página]<br>`backoffice/app/(dashboard)/page.tsx` → DashboardPage [Página]<br>`backoffice/app/(dashboard)/products/page.tsx` → ProductsPage [Página]<br>`backoffice/app/actions/coupons.ts` → saveCoupon [Acción]<br>`backoffice/app/api/asistente/route.ts` → POST [API]<br>`backoffice/app/instalar/page.tsx` → InstalarPage [Página]<br>`backoffice/app/layout.tsx` → generateMetadata [Infra]<br>`backoffice/components/apariencia/editor-apariencia.tsx` → VistaPrevia [Componente]<br>`backoffice/components/marca/marca.tsx` → Marca [Componente]<br>`backoffice/components/products/product-form.tsx` → NICHO [Componente]<br>`backoffice/components/products/product-form.tsx` → PRODUCT_OBJECTIVES [Componente]<br>`backoffice/components/products/product-form.tsx` → ACCENT_COLORS [Componente]<br>`backoffice/components/products/product-form.tsx` → ProductForm [Componente]<br>`backoffice/components/settings/settings-form.tsx` → SettingsForm [Componente]<br>`backoffice/lib/instalacion.ts` → revisarInstalacion [Módulo]<br>`backoffice/lib/utils.ts` → formatDate [Módulo]<br>`packages/shared/site-config.ts` → (nivel de módulo) [Módulo]<br>`packages/shared/site-config.ts` → textosMarca [Módulo]<br>`storefront/app/account/orders/[id]/page.tsx` → OrderDetailPage [Página]<br>`storefront/app/account/orders/page.tsx` → OrdersPage [Página]<br>`storefront/app/account/subscriptions/page.tsx` → SubscriptionsPage [Página]<br>`storefront/app/actions/checkout.ts` → placeOrder [Acción]<br>`storefront/app/aviso-de-privacidad/page.tsx` → AvisoDePrivacidadPage [Página]<br>`storefront/app/checkout/page.tsx` → CheckoutPage [Página]<br>`storefront/app/layout.tsx` → generateMetadata [Infra]<br>`storefront/app/page.tsx` → HomePage [Página]<br>`storefront/app/pago/cancelado/page.tsx` → PagoCanceladoPage [Página]<br>`storefront/app/pago/gracias/page.tsx` → PagoGraciasPage [Página]<br>`storefront/app/products/[slug]/page.tsx` → generateMetadata [Página]<br>`storefront/app/products/[slug]/page.tsx` → ProductPage [Página]<br>`storefront/app/products/page.tsx` → ProductsPage [Página]<br>`storefront/components/checkout/checkout-form.tsx` → CheckoutForm [Componente]<br>`storefront/components/home/hero-section.tsx` → HeroSection [Componente]<br>`storefront/components/home/objectives-section.tsx` → ObjectivesSection [Componente]<br>`storefront/components/layout/footer.tsx` → paquetes [Componente]<br>`storefront/components/layout/footer.tsx` → Footer [Componente]<br>`storefront/components/layout/header.tsx` → paquetes [Componente]<br>`storefront/components/layout/header.tsx` → Header [Componente]<br>`storefront/components/marca/marca.tsx` → Marca [Componente]<br>`storefront/components/products/add-to-cart-section.tsx` → AddToCartSection [Componente]<br>`storefront/components/products/product-grid.tsx` → { secciones, sellos } [Componente]<br>`storefront/components/providers/cart-provider.tsx` → displayUnitPrice [Componente]<br>`storefront/components/providers/cart-provider.tsx` → CartProvider [Componente] |
| `textosMarca` | 7 | `backoffice/components/apariencia/editor-apariencia.tsx` → VistaPrevia [Componente]<br>`storefront/app/account/orders/[id]/page.tsx` → OrderDetailPage [Página]<br>`storefront/app/aviso-de-privacidad/page.tsx` → AvisoDePrivacidadPage [Página]<br>`storefront/app/checkout/page.tsx` → CheckoutPage [Página]<br>`storefront/app/layout.tsx` → generateMetadata [Infra]<br>`storefront/app/page.tsx` → HomePage [Página]<br>`storefront/components/layout/footer.tsx` → Footer [Componente] |

### `backoffice/lib/auth.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `requireStaff` | 19 | `backoffice/app/(dashboard)/content/page.tsx` → ContentPage [Página]<br>`backoffice/app/(dashboard)/coupons/[id]/page.tsx` → EditCouponPage [Página]<br>`backoffice/app/(dashboard)/coupons/page.tsx` → CouponsPage [Página]<br>`backoffice/app/(dashboard)/customers/page.tsx` → CustomersPage [Página]<br>`backoffice/app/(dashboard)/inventory/page.tsx` → InventoryPage [Página]<br>`backoffice/app/(dashboard)/layout.tsx` → DashboardLayout [Infra]<br>`backoffice/app/(dashboard)/orders/[id]/page.tsx` → OrderDetailPage [Página]<br>`backoffice/app/(dashboard)/orders/page.tsx` → OrdersPage [Página]<br>`backoffice/app/(dashboard)/page.tsx` → DashboardPage [Página]<br>`backoffice/app/(dashboard)/products/[id]/page.tsx` → EditProductPage [Página]<br>`backoffice/app/(dashboard)/products/page.tsx` → ProductsPage [Página]<br>`backoffice/app/(dashboard)/settings/page.tsx` → SettingsPage [Página]<br>`backoffice/app/actions/cms.ts` → updateCmsContent [Acción]<br>`backoffice/app/actions/coupons.ts` → saveCoupon [Acción]<br>`backoffice/app/actions/coupons.ts` → toggleCoupon [Acción]<br>`backoffice/app/actions/inventory.ts` → adjustInventory [Acción]<br>`backoffice/app/actions/orders.ts` → updateOrderStatus [Acción]<br>`backoffice/app/actions/products.ts` → saveProduct [Acción]<br>`backoffice/lib/auth.ts` → requireAdmin [Módulo] |
| `leerSesionStaff` | 2 | `backoffice/app/api/asistente/route.ts` → POST [API]<br>`backoffice/lib/auth.ts` → requireStaff [Módulo] |
| `requireAdmin` | 5 | `backoffice/app/(dashboard)/apariencia/page.tsx` → AparienciaPage [Página]<br>`backoffice/app/actions/apariencia.ts` → guardarApariencia [Acción]<br>`backoffice/app/actions/settings.ts` → saveSettings [Acción]<br>`backoffice/app/actions/settings.ts` → addDeliveryZone [Acción]<br>`backoffice/app/actions/settings.ts` → removeDeliveryZone [Acción] |

### `packages/shared/rutas.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `safeNextPath` | 2 | `backoffice/app/auth/confirm/route.ts` → GET [API]<br>`storefront/app/auth/confirm/route.ts` → GET [API] |
| `TIPOS_ENLACE_CORREO` | 4 | `packages/shared/rutas.ts` → (nivel de módulo) [Módulo]<br>`packages/shared/rutas.ts` → esTipoEnlaceCorreo [Módulo] |
| `esTipoEnlaceCorreo` | 2 | `backoffice/app/auth/confirm/route.ts` → GET [API]<br>`storefront/app/auth/confirm/route.ts` → GET [API] |
| `LARGO_MINIMO_CONTRASENA` | 9 | `backoffice/components/auth/nueva-contrasena-form.tsx` → NuevaContrasenaForm [Componente]<br>`storefront/components/account/nueva-contrasena-form.tsx` → NuevaContrasenaForm [Componente]<br>`storefront/components/account/storefront-login-form.tsx` → StorefrontLoginForm [Componente] |

### `packages/shared/nichos.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `NOMBRES_NICHO` | 4 | `packages/shared/nichos.ts` → (nivel de módulo) [Módulo]<br>`packages/shared/nichos.ts` → esNombreNicho [Módulo] |
| `ETIQUETA_TIPO_GENERICA` | 2 | `packages/shared/nichos.ts` → etiquetaTipoProducto [Módulo] |
| `PRESETS_NICHO` | 6 | `packages/shared/nichos.ts` → presetNicho [Módulo]<br>`packages/shared/nichos.ts` → CATEGORIAS_DE_FABRICA [Módulo] |
| `esNombreNicho` | 2 | `packages/shared/nichos.ts` → presetNicho [Módulo] |
| `presetNicho` | 2 | `packages/shared/site-config.ts` → construirSiteConfig [Módulo] |
| `CATEGORIA_OTRO` | 3 | `backoffice/components/products/product-form.tsx` → PRODUCT_OBJECTIVES [Componente]<br>`packages/shared/nichos.ts` → CATEGORIAS_DE_FABRICA [Módulo] |
| `etiquetaCategoria` | 7 | `backoffice/app/(dashboard)/products/page.tsx` → ProductsPage [Página]<br>`backoffice/components/apariencia/editor-apariencia.tsx` → VistaPrevia [Componente]<br>`backoffice/components/products/product-form.tsx` → ProductForm [Componente]<br>`storefront/components/home/hero-section.tsx` → HeroSection [Componente]<br>`storefront/components/home/objectives-section.tsx` → ObjectivesSection [Componente]<br>`storefront/components/layout/footer.tsx` → Footer [Componente]<br>`storefront/components/products/product-grid.tsx` → ProductGrid [Componente] |
| `etiquetaTipoProducto` | 3 | `backoffice/app/(dashboard)/products/page.tsx` → ProductsPage [Página]<br>`backoffice/components/products/product-form.tsx` → ProductForm [Componente]<br>`storefront/app/products/[slug]/page.tsx` → ProductPage [Página] |

### `packages/shared/entrega.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `MODOS_ENTREGA` | 5 | `packages/shared/entrega.ts` → (nivel de módulo) [Módulo]<br>`packages/shared/entrega.ts` → esModoEntrega [Módulo]<br>`storefront/components/checkout/checkout-form.tsx` → schema [Componente] |
| `ETIQUETA_MODO_ENTREGA` | 5 | `backoffice/app/(dashboard)/orders/[id]/page.tsx` → OrderDetailPage [Página]<br>`backoffice/lib/instalacion.ts` → revisarInstalacion [Módulo]<br>`storefront/app/account/orders/[id]/page.tsx` → OrderDetailPage [Página]<br>`storefront/components/checkout/checkout-form.tsx` → CheckoutForm [Componente] |
| `esModoEntrega` | 4 | `packages/shared/entrega.ts` → parsearModosEntrega [Módulo]<br>`packages/shared/entrega.ts` → resolverEntrega [Módulo] |
| `parsearModosEntrega` | 2 | `packages/shared/site-config.ts` → construirSiteConfig [Módulo] |
| `costoEnvioCents` | 2 | `storefront/app/actions/checkout.ts` → placeOrder [Acción]<br>`storefront/app/checkout/page.tsx` → CheckoutPage [Página] |
| `cpValido` | 2 | `packages/shared/entrega.ts` → problemaDireccion [Módulo] |
| `resolverEntrega` | 1 | `storefront/app/actions/checkout.ts` → placeOrder [Acción] |
| `problemaDireccion` | 1 | `storefront/app/actions/checkout.ts` → placeOrder [Acción] |
| `totalConEnvio` | 2 | `storefront/app/actions/checkout.ts` → placeOrder [Acción]<br>`storefront/components/checkout/checkout-form.tsx` → CheckoutForm [Componente] |

### `packages/shared/pagos-config.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `PROVEEDORES_PAGO` | 2 | `packages/shared/pagos-config.ts` → (nivel de módulo) [Módulo] |
| `NOMBRE_VISIBLE_PROVEEDOR` | 2 | `storefront/app/aviso-de-privacidad/page.tsx` → AvisoDePrivacidadPage [Página]<br>`storefront/app/checkout/page.tsx` → CheckoutPage [Página] |
| `revisarConfigPagos` | 4 | `storefront/app/api/pagos-en-linea/estado/route.ts` → GET [API]<br>`storefront/app/aviso-de-privacidad/page.tsx` → AvisoDePrivacidadPage [Página]<br>`storefront/lib/pagos-en-linea/tipos.ts` → proveedorActivo [Módulo]<br>`storefront/lib/pagos-en-linea/tipos.ts` → monedaPagos [Módulo] |
| `urlBaseSitio` | 3 | `backoffice/app/(dashboard)/apariencia/page.tsx` → AparienciaPage [Página]<br>`backoffice/lib/instalacion.ts` → revisarPagoEnLinea [Módulo]<br>`storefront/lib/pagos-en-linea/tipos.ts` → urlSitio [Módulo] |

### `packages/shared/firmas-pago.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `hmacSha256Hex` | 4 | `packages/shared/firmas-pago.ts` → verificarFirmaStripe [Módulo]<br>`packages/shared/firmas-pago.ts` → firmarComoStripe [Módulo]<br>`packages/shared/firmas-pago.ts` → verificarFirmaMercadoPago [Módulo]<br>`packages/shared/firmas-pago.ts` → firmarComoMercadoPago [Módulo] |
| `igualesSeguro` | 2 | `packages/shared/firmas-pago.ts` → verificarFirmaStripe [Módulo]<br>`packages/shared/firmas-pago.ts` → verificarFirmaMercadoPago [Módulo] |
| `TOLERANCIA_STRIPE_SEGUNDOS` | 1 | `packages/shared/firmas-pago.ts` → verificarFirmaStripe [Módulo] |
| `verificarFirmaStripe` | 1 | `storefront/lib/pagos-en-linea/stripe.ts` → crearProveedorStripe [Módulo] |
| `firmarComoStripe` | 0 | _(sin uso: candidata a borrarse)_ |
| `manifiestoMercadoPago` | 2 | `packages/shared/firmas-pago.ts` → verificarFirmaMercadoPago [Módulo]<br>`packages/shared/firmas-pago.ts` → firmarComoMercadoPago [Módulo] |
| `verificarFirmaMercadoPago` | 1 | `storefront/lib/pagos-en-linea/mercadopago.ts` → crearProveedorMercadoPago [Módulo] |
| `firmarComoMercadoPago` | 0 | _(sin uso: candidata a borrarse)_ |

### `storefront/lib/pagos-en-linea/tipos.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `proveedorActivo` | 3 | `storefront/app/actions/checkout.ts` → placeOrder [Acción]<br>`storefront/app/api/pagos-en-linea/aviso/route.ts` → POST [API]<br>`storefront/app/checkout/page.tsx` → CheckoutPage [Página] |
| `monedaPagos` | 3 | `storefront/app/actions/checkout.ts` → placeOrder [Acción]<br>`storefront/app/api/pagos-en-linea/aviso/route.ts` → POST [API] |
| `urlSitio` | 3 | `storefront/app/actions/checkout.ts` → placeOrder [Acción]<br>`storefront/lib/pagos-en-linea/tipos.ts` → proveedorActivo [Módulo] |

### `backoffice/lib/instalacion.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `supabaseConfigurado` | 2 | `backoffice/app/instalar/page.tsx` → esAdminConSesion [Página]<br>`backoffice/lib/instalacion.ts` → existeAdmin [Módulo] |
| `existeAdmin` | 2 | `backoffice/app/actions/instalacion.ts` → crearPrimerAdmin [Acción]<br>`backoffice/app/instalar/page.tsx` → InstalarPage [Página] |
| `revisarInstalacion` | 1 | `backoffice/app/instalar/page.tsx` → ListaVerificacion [Página] |

### `packages/shared/asistente.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `CAPACIDADES_ASISTENTE` | 1 | `backoffice/components/asistente/asistente.tsx` → Asistente [Componente] |
| `rolDelPanel` | 2 | `backoffice/app/api/asistente/route.ts` → (nivel de módulo) [API]<br>`backoffice/app/api/asistente/route.ts` → POST [API] |
| `PROVEEDORES_ASISTENTE` | 2 | `packages/shared/asistente.ts` → (nivel de módulo) [Módulo]<br>`packages/shared/asistente.ts` → leerConfigAsistente [Módulo] |
| `URL_POR_DEFECTO` | 1 | `packages/shared/asistente.ts` → leerConfigAsistente [Módulo] |
| `MAX_TOKENS_POR_DEFECTO` | 1 | `packages/shared/asistente.ts` → leerConfigAsistente [Módulo] |
| `leerConfigAsistente` | 1 | `backoffice/lib/asistente.ts` → configAsistente [Módulo] |
| `esProveedorLocal` | 1 | `backoffice/app/(dashboard)/layout.tsx` → DashboardLayout [Infra] |
| `LIMITES_ASISTENTE` | 14 | `backoffice/app/api/asistente/route.ts` → (nivel de módulo) [API]<br>`backoffice/app/api/asistente/route.ts` → POST [API]<br>`backoffice/components/asistente/asistente.tsx` → Asistente [Componente]<br>`backoffice/lib/limite-uso.ts` → permitirUsoAsistente [Módulo]<br>`packages/shared/asistente.ts` → validarMensajes [Módulo]<br>`packages/shared/asistente.ts` → prepararHistorial [Módulo] |
| `validarMensajes` | 2 | `backoffice/app/api/asistente/route.ts` → (nivel de módulo) [API]<br>`backoffice/app/api/asistente/route.ts` → POST [API] |
| `prepararHistorial` | 1 | `packages/shared/asistente.ts` → armarPeticion [Módulo] |
| `armarPeticion` | 2 | `backoffice/app/api/asistente/route.ts` → (nivel de módulo) [API]<br>`backoffice/app/api/asistente/route.ts` → POST [API] |
| `leerRespuesta` | 2 | `backoffice/app/api/asistente/route.ts` → (nivel de módulo) [API]<br>`backoffice/app/api/asistente/route.ts` → POST [API] |
| `respuestaDemo` | 2 | `backoffice/app/api/asistente/route.ts` → (nivel de módulo) [API]<br>`backoffice/app/api/asistente/route.ts` → POST [API] |
| `GUIA_PANEL` | 2 | `packages/shared/asistente.ts` → guiaParaRol [Módulo]<br>`packages/shared/asistente.ts` → guiaDeRuta [Módulo] |
| `guiaParaRol` | 2 | `packages/shared/asistente.ts` → guiaDeRuta [Módulo]<br>`packages/shared/asistente.ts` → instruccionesSistema [Módulo] |
| `guiaDeRuta` | 1 | `packages/shared/asistente.ts` → instruccionesSistema [Módulo] |
| `REGLAS_SEGURIDAD` | 1 | `packages/shared/asistente.ts` → instruccionesSistema [Módulo] |
| `instruccionesSistema` | 2 | `backoffice/app/api/asistente/route.ts` → (nivel de módulo) [API]<br>`backoffice/app/api/asistente/route.ts` → POST [API] |
| `detalleParaConsola` | 3 | `backoffice/app/api/asistente/route.ts` → (nivel de módulo) [API]<br>`backoffice/app/api/asistente/route.ts` → POST [API] |
| `esContenidoJson` | 2 | `backoffice/app/api/asistente/route.ts` → (nivel de módulo) [API]<br>`backoffice/app/api/asistente/route.ts` → POST [API] |
| `origenPermitido` | 2 | `backoffice/app/api/asistente/route.ts` → (nivel de módulo) [API]<br>`backoffice/app/api/asistente/route.ts` → POST [API] |
| `leerCuerpoConLimite` | 2 | `backoffice/app/api/asistente/route.ts` → (nivel de módulo) [API]<br>`backoffice/app/api/asistente/route.ts` → POST [API] |
| `crearLimiteUso` | 1 | `backoffice/lib/limite-uso.ts` → permitirUsoAsistente [Módulo] |

### `packages/shared/idiomas.ts`

| Función | Usos | Quién la llama (archivo → función) |
| --- | ---: | --- |
| `IDIOMAS` | 14 | `backoffice/components/settings/settings-form.tsx` → SettingsForm [Componente]<br>`packages/shared/asistente.ts` → instruccionesSistema [Módulo]<br>`packages/shared/idiomas-react.tsx` → (nivel de módulo) [Componente]<br>`packages/shared/idiomas-react.tsx` → SelectorIdioma [Componente]<br>`packages/shared/idiomas.ts` → (nivel de módulo) [Módulo]<br>`packages/shared/idiomas.ts` → esIdioma [Módulo]<br>`packages/shared/idiomas.ts` → esIdiomaGuardable [Módulo] |
| `IDIOMA_BASE` | 6 | `packages/shared/idiomas.ts` → elegirIdioma [Módulo]<br>`packages/shared/idiomas.ts` → localeDe [Módulo]<br>`packages/shared/idiomas.ts` → TRADUCTOR_BASE [Módulo] |
| `IDIOMA_PADRE` | 2 | `packages/shared/idiomas.ts` → resolverCatalogo [Módulo] |
| `COOKIE_IDIOMA` | 13 | `backoffice/lib/supabase/middleware.ts` → updateSession [Infra]<br>`packages/shared/idiomas-react.tsx` → (nivel de módulo) [Componente]<br>`packages/shared/idiomas-react.tsx` → guardarEnNavegador [Componente]<br>`packages/shared/idiomas-servidor.ts` → (nivel de módulo) [Módulo]<br>`packages/shared/idiomas-servidor.ts` → leerTraductor [Módulo]<br>`packages/shared/idiomas-servidor.ts` → ponerCookiesIdioma [Módulo]<br>`packages/shared/idiomas.ts` → cookiesIdiomaDeCuenta [Módulo] |
| `COOKIE_IDIOMA_SYNC` | 8 | `backoffice/lib/supabase/middleware.ts` → updateSession [Infra]<br>`packages/shared/idiomas-servidor.ts` → (nivel de módulo) [Módulo]<br>`packages/shared/idiomas-servidor.ts` → ponerCookiesIdioma [Módulo]<br>`packages/shared/idiomas.ts` → cookiesIdiomaDeCuenta [Módulo]<br>`storefront/proxy.ts` → proxy [Infra] |
| `DURACION_IDIOMA_SYNC_SEGUNDOS` | 2 | `packages/shared/idiomas.ts` → opcionesCookieSync [Módulo] |
| `esIdioma` | 9 | `backoffice/app/actions/idioma.ts` → guardarIdioma [Acción]<br>`backoffice/lib/supabase/middleware.ts` → updateSession [Infra]<br>`packages/shared/idiomas-servidor.ts` → (nivel de módulo) [Módulo]<br>`packages/shared/idiomas-servidor.ts` → leerTraductor [Módulo]<br>`packages/shared/idiomas.ts` → elegirIdioma [Módulo]<br>`storefront/app/actions/idioma.ts` → guardarIdioma [Acción] |
| `esIdiomaGuardable` | 5 | `backoffice/app/actions/idioma.ts` → guardarIdioma [Acción]<br>`backoffice/app/actions/settings.ts` → saveSettings [Acción]<br>`packages/shared/idiomas.ts` → cookiesIdiomaDeCuenta [Módulo]<br>`storefront/app/actions/idioma.ts` → guardarIdioma [Acción] |
| `elegirIdioma` | 8 | `backoffice/app/(dashboard)/settings/page.tsx` → SettingsPage [Página]<br>`backoffice/lib/supabase/middleware.ts` → updateSession [Infra]<br>`packages/shared/idiomas-servidor.ts` → (nivel de módulo) [Módulo]<br>`packages/shared/idiomas-servidor.ts` → leerTraductor [Módulo]<br>`packages/shared/idiomas-servidor.ts` → traductorGeneral [Módulo] |
| `opcionesCookieIdioma` | 6 | `packages/shared/idiomas-servidor.ts` → (nivel de módulo) [Módulo]<br>`packages/shared/idiomas-servidor.ts` → ponerCookiesIdioma [Módulo]<br>`packages/shared/idiomas.ts` → cookiesIdiomaDeCuenta [Módulo] |
| `opcionesCookieSync` | 6 | `packages/shared/idiomas-servidor.ts` → (nivel de módulo) [Módulo]<br>`packages/shared/idiomas-servidor.ts` → ponerCookiesIdioma [Módulo]<br>`packages/shared/idiomas.ts` → cookiesIdiomaDeCuenta [Módulo] |
| `cookiesIdiomaDeCuenta` | 2 | `backoffice/lib/supabase/middleware.ts` → updateSession [Infra]<br>`storefront/proxy.ts` → proxy [Infra] |
| `localeDe` | 2 | `packages/shared/idiomas.ts` → crearTraductor [Módulo] |
| `claveDe` | 4 | `packages/shared/idiomas.ts` → crearTraductor [Módulo] |
| `crearTraductor` | 8 | `packages/shared/idiomas-catalogos.ts` → traductorDe [Módulo]<br>`packages/shared/idiomas-react.tsx` → (nivel de módulo) [Componente]<br>`packages/shared/idiomas-react.tsx` → ProveedorIdioma [Componente]<br>`packages/shared/idiomas.ts` → TRADUCTOR_BASE [Módulo] |
| `resolverCatalogo` | 4 | `packages/shared/idiomas-catalogos.ts` → catalogoDe [Módulo]<br>`packages/shared/idiomas.ts` → resolverCatalogo [Módulo] |
| `TRADUCTOR_BASE` | 13 | `packages/shared/asistente.ts` → leerConfigAsistente [Módulo]<br>`packages/shared/asistente.ts` → validarMensajes [Módulo]<br>`packages/shared/asistente.ts` → respuestaDemo [Módulo]<br>`packages/shared/asistente.ts` → instruccionesSistema [Módulo]<br>`packages/shared/cupones.ts` → couponProblem [Módulo]<br>`packages/shared/entrega.ts` → resolverEntrega [Módulo]<br>`packages/shared/entrega.ts` → problemaDireccion [Módulo]<br>`packages/shared/idiomas-react.tsx` → (nivel de módulo) [Componente]<br>`packages/shared/idiomas-react.tsx` → ContextoIdioma [Componente] |
| `marca` | 415 | `backoffice/app/(dashboard)/coupons/[id]/page.tsx` → generateMetadata [Página]<br>`backoffice/app/(dashboard)/coupons/new/page.tsx` → generateMetadata [Página]<br>`backoffice/app/(dashboard)/orders/[id]/page.tsx` → ETIQUETA_METODO [Página]<br>`backoffice/app/(dashboard)/orders/[id]/page.tsx` → ETIQUETA_ESTADO_PAGO [Página]<br>`backoffice/app/(dashboard)/orders/page.tsx` → STATUS_LABEL [Página]<br>`backoffice/app/(dashboard)/orders/page.tsx` → PAYMENT_LABEL [Página]<br>`backoffice/app/(dashboard)/products/[id]/page.tsx` → generateMetadata [Página]<br>`backoffice/app/(dashboard)/products/new/page.tsx` → generateMetadata [Página]<br>`backoffice/app/actions/coupons.ts` → couponSchema [Acción]<br>`backoffice/app/actions/coupons.ts` → saveCoupon [Acción]<br>`backoffice/app/actions/instalacion.ts` → esquema [Acción]<br>`backoffice/app/actions/instalacion.ts` → crearPrimerAdmin [Acción]<br>`backoffice/app/actions/products.ts` → productSchema [Acción]<br>`backoffice/app/actions/products.ts` → saveProduct [Acción]<br>`backoffice/app/api/asistente/route.ts` → ERROR_PROVEEDOR [API]<br>`backoffice/app/instalar/page.tsx` → generateMetadata [Página]<br>`backoffice/app/instalar/page.tsx` → ICONO [Página]<br>`backoffice/app/not-found.tsx` → generateMetadata [Componente]<br>`backoffice/components/apariencia/editor-apariencia.tsx` → COLORES [Componente]<br>`backoffice/components/apariencia/editor-apariencia.tsx` → ESQUINAS [Componente]<br>`backoffice/components/asistente/asistente.tsx` → SUGERENCIAS [Componente]<br>`backoffice/components/content/cms-editor.tsx` → TITULOS_DE_FABRICA [Componente]<br>`backoffice/components/coupons/coupon-form.tsx` → DISCOUNT_TYPES [Componente]<br>`backoffice/components/layout/sidebar.tsx` → navItems [Componente]<br>`backoffice/components/products/product-form.tsx` → ACCENT_COLORS [Componente]<br>`packages/shared/apariencia.ts` → FUENTES [Módulo]<br>`packages/shared/apariencia.ts` → SECCIONES_PORTADA [Módulo]<br>`packages/shared/apariencia.ts` → TEMAS [Módulo]<br>`packages/shared/asistente.ts` → GUIA_PANEL [Módulo]<br>`packages/shared/entrega.ts` → ETIQUETA_MODO_ENTREGA [Módulo]<br>`packages/shared/estados-pedido.ts` → ORDER_STATUS_LABEL [Módulo]<br>`packages/shared/nichos.ts` → ETIQUETA_TIPO_GENERICA [Módulo]<br>`packages/shared/nichos.ts` → PRESETS_NICHO [Módulo]<br>`packages/shared/nichos.ts` → CATEGORIA_OTRO [Módulo]<br>`packages/shared/pagos-config.ts` → revisarConfigPagos [Módulo]<br>`packages/shared/site-config.ts` → VALORES_POR_DEFECTO [Módulo]<br>`packages/shared/site-config.ts` → construirSiteConfig [Módulo]<br>`storefront/app/account/login/page.tsx` → generateMetadata [Página]<br>`storefront/app/account/nueva-contrasena/page.tsx` → generateMetadata [Página]<br>`storefront/app/account/orders/[id]/page.tsx` → generateMetadata [Página]<br>`storefront/app/account/orders/[id]/page.tsx` → STATUS_LABEL [Página]<br>`storefront/app/account/orders/[id]/page.tsx` → PAYMENT_LABEL [Página]<br>`storefront/app/account/orders/[id]/page.tsx` → PAYMENT_STATUS_LABEL [Página]<br>`storefront/app/account/orders/page.tsx` → generateMetadata [Página]<br>`storefront/app/account/orders/page.tsx` → STATUS_LABEL [Página]<br>`storefront/app/account/page.tsx` → generateMetadata [Página]<br>`storefront/app/account/profile/page.tsx` → generateMetadata [Página]<br>`storefront/app/account/recuperar/page.tsx` → generateMetadata [Página]<br>`storefront/app/account/subscriptions/page.tsx` → generateMetadata [Página]<br>`storefront/app/account/subscriptions/page.tsx` → STATUS_LABEL [Página]<br>`storefront/app/actions/checkout.ts` → AVISO_COBRO_FALLIDO [Acción]<br>`storefront/app/actions/checkout.ts` → GENERIC_ERROR [Acción]<br>`storefront/app/aviso-de-privacidad/page.tsx` → generateMetadata [Página]<br>`storefront/app/checkout/page.tsx` → generateMetadata [Página]<br>`storefront/app/not-found.tsx` → generateMetadata [Componente]<br>`storefront/app/page.tsx` → TEXTOS_DE_FABRICA [Página]<br>`storefront/app/pago/cancelado/page.tsx` → generateMetadata [Página]<br>`storefront/app/pago/gracias/page.tsx` → generateMetadata [Página]<br>`storefront/app/products/[slug]/page.tsx` → NUTR_LABELS [Página]<br>`storefront/app/products/page.tsx` → generateMetadata [Página]<br>`storefront/components/checkout/checkout-form.tsx` → schema [Componente]<br>`storefront/components/checkout/checkout-form.tsx` → METODOS_CONTACTO [Componente]<br>`storefront/components/layout/header.tsx` → ENLACES [Componente]<br>`storefront/lib/notifications/slack.ts` → PAYMENT_LABELS [Módulo] |
| `traducirSiEsDeFabrica` | 6 | `backoffice/components/content/cms-editor.tsx` → CmsEditor [Componente]<br>`packages/shared/nichos.ts` → etiquetaCategoria [Módulo]<br>`packages/shared/site-config.ts` → textosMarca [Módulo]<br>`storefront/app/page.tsx` → HomePage [Página] |
| `pseudotraducir` | 2 | `packages/shared/idiomas.ts` → crearTraductor [Módulo] |

## Funciones SQL

Una función que aparece en varias migraciones fue redefinida: la última es la vigente.

| Función | Definida en | Triggers | Políticas RLS | La llaman otras funciones SQL | La llama el código (.rpc) |
| --- | --- | --- | --- | --- | --- |
| `cambiar_estado_pedido` | `004_comando_cambiar_estado_pedido.sql` | — | — | `cancel_my_order` | `backoffice/app/actions/orders.ts:34` |
| `cancel_my_order` | `003_oss_security_hardening.sql`<br>`004_comando_cambiar_estado_pedido.sql` | — | — | — | `storefront/app/actions/account.ts:44` |
| `deduct_inventory_on_confirm` | `001_initial_schema.sql` | `trg_deduct_inventory (tabla orders, 001_initial_schema.sql)` | — | — | — |
| `generate_order_number` | `001_initial_schema.sql`<br>`003_oss_security_hardening.sql` | — | — | — | `storefront/app/actions/checkout.ts:253` |
| `increment_coupon_uses` | `002_functions.sql`<br>`003_oss_security_hardening.sql` | — | — | — | `storefront/app/actions/checkout.ts:338` |
| `is_admin` | `001_initial_schema.sql` | — | `staff_admin_all (staff_profiles)`<br>`config_admin_write (app_config)` | — | — |
| `is_staff` | `001_initial_schema.sql` | — | `products_staff_read (products)`<br>`products_staff_write (products)`<br>`variants_staff_all (product_variants)`<br>`images_staff_all (product_images)`<br>`bundles_staff_all (bundle_items)`<br>`inventory_staff_all (inventory)`<br>`inv_adj_staff_all (inventory_adjustments)`<br>`delivery_zones_staff_all (delivery_zones)`<br>`customers_staff_read (customers)`<br>`addresses_staff_all (addresses)`<br>`coupons_staff_all (coupons)`<br>`orders_staff_all (orders)`<br>`order_items_staff_all (order_items)`<br>`subscriptions_staff_all (subscriptions)`<br>`sub_items_staff_all (subscription_items)`<br>`cms_staff_write (cms_content)`<br>`reviews_staff_all (reviews)`<br>`notif_staff_read (notification_log)`<br>`config_staff_read (app_config)`<br>`storefront_staff_insert (storage.objects)`<br>`storefront_staff_update (storage.objects)`<br>`storefront_staff_delete (storage.objects)` | `cambiar_estado_pedido` | — |
| `sync_inventory_with_order_status` | `003_oss_security_hardening.sql` | `trg_sync_inventory_with_order_status (tabla orders, 003_oss_security_hardening.sql)` | — | — | — |
| `transicion_pedido_permitida` | `004_comando_cambiar_estado_pedido.sql` | — | — | `cambiar_estado_pedido` | — |
| `update_updated_at` | `001_initial_schema.sql` | `trg_products_updated_at (tabla products, 001_initial_schema.sql)`<br>`trg_variants_updated_at (tabla product_variants, 001_initial_schema.sql)`<br>`trg_orders_updated_at (tabla orders, 001_initial_schema.sql)`<br>`trg_customers_updated_at (tabla customers, 001_initial_schema.sql)`<br>`trg_subscriptions_updated_at (tabla subscriptions, 001_initial_schema.sql)`<br>`trg_inventory_updated_at (tabla inventory, 001_initial_schema.sql)` | — | — | — |
