# AGENTS.md — guía corta para programadores y agentes de IA

Lee esto antes de tocar código. Es el resumen; el detalle está en los enlaces del final.

## Qué es

Tienda en línea (`storefront/`) y su panel de administración (`backoffice/`) para comercios pequeños de México.
Las dos apps comparten base de datos (Supabase) y reglas de negocio (`packages/shared/`).
Se adapta al tipo de negocio con `NEXT_PUBLIC_NICHO`; el pago en línea (Stripe / Mercado Pago) es opcional.

## Stack

Next.js 16 (App Router, server actions) · React · TypeScript · Tailwind · Supabase (Postgres + RLS + Auth + Storage) ·
npm workspaces · pruebas con `node --test` y Playwright · Node.js 20.9+.

## Mapa de carpetas

| Carpeta | Qué hay |
|---|---|
| `packages/shared/` | Reglas de negocio puras y probadas (`*.test.ts`). Fuente única: las dos apps las importan como `@tienda/shared/<módulo>`. |
| `storefront/app/` | Tienda pública: catálogo, carrito, checkout (`actions/checkout.ts`), cuenta, aviso del pago (`api/pagos-en-linea/`). |
| `storefront/lib/pagos-en-linea/` | Adaptadores de Stripe y Mercado Pago (solo `fetch`), interfaz en `tipos.ts`. |
| `backoffice/app/(dashboard)/` | Pantallas del panel (pedidos, productos, inventario, clientes, cupones, contenido, apariencia, configuración). |
| `backoffice/app/actions/` | Server actions del panel: cada una llama a `requireStaff()` o `requireAdmin()` antes de tocar datos. |
| `backoffice/app/api/asistente/` | Asistente de IA interno (solo texto, sin acceso a la base). |
| `backoffice/lib/auth.ts` | Control de acceso: `requireStaff`, `requireAdmin`, `leerSesionStaff` (para rutas de API). |
| `backoffice/components/` | Componentes del panel por sección (`layout/sidebar.tsx` marca qué es solo admin). |
| `supabase/migrations/` | Esquema, RLS, funciones SQL y buckets, numerados `00N_*.sql`. |
| `supabase/instalacion-completa.sql` | Todas las migraciones en un archivo (GENERADO). |
| `supabase/seed.sql` | Datos ficticios SOLO para desarrollo local y e2e. |
| `e2e/pruebas/` | Pruebas Playwright numeradas por área (`20-panel`, `27-asistente`...). |
| `scripts/mapa/` | Genera `docs/MAPA.md` y `npm run impacto`. |
| `docs/` | Manuales, decisiones, operación y el mapa. |

## Dónde viven las reglas de negocio

| Regla | Archivo |
|---|---|
| Dinero, cupones, entrega, nichos, marca | `packages/shared/{dinero,cupones,entrega,nichos,site-config}.ts` |
| Estados de pedido (qué ofrece la UI) | `packages/shared/estados-pedido.ts` |
| Estados de pedido (la AUTORIDAD) | función SQL `cambiar_estado_pedido()` (migración 004): valida transiciones y mueve inventario |
| Pago en línea y firmas | `packages/shared/{pagos-config,firmas-pago}.ts` |
| Apariencia (temas y tokens) | `packages/shared/apariencia.ts` + `globals.css` y `lib/fuentes.ts` de cada app |
| Asistente de IA (proveedores, roles, defensas) | `packages/shared/asistente.ts` |
| Idiomas (traductor y catálogos) | `packages/shared/idiomas*.ts` y `packages/shared/idiomas/<LANG>.json` |
| Quién puede qué | RLS en `supabase/migrations/` (sobre todo 001 y 003) + `backoffice/lib/auth.ts` |

## Comandos (desde la raíz)

```bash
npm install                 # una vez; enlaza @tienda/shared
npm run dev:tienda          # storefront en :3000
npm run dev:panel           # backoffice en :3001
npm test                    # pruebas puras de packages/shared
npm run type-check          # TypeScript en todo
npm run lint                # ESLint en las dos apps
npm run build               # compila las dos apps
npm run mapa                # regenera docs/MAPA.md (CI falla si quedó viejo: mapa:check)
npm run impacto -- <fn>     # quién se ve afectado si cambias una función
npm run idiomas:extrae      # junta los textos traducibles; idiomas:revisa revisa catálogos y texto sin traducir
npm run sql:instalacion     # regenera supabase/instalacion-completa.sql (CI: sql:instalacion:check)
cd e2e && npx playwright test --project=escritorio-chromium   # e2e (necesita Supabase local; ver e2e/README.md)
```

## Convenciones

- Español en código, comentarios, textos de UI y commits. Código sencillo y comentado: explica el porqué.
- Todo texto que ve una persona pasa por el traductor: `t('Guardar cambios')`, y `marca('...')` en listas constantes. Guía: [scripts/idiomas/README.md](./scripts/idiomas/README.md#pantallas).
- Una regla de negocio vive en UN archivo de `packages/shared/` con su prueba; las apps no la duplican.
- Base de datos: migración NUEVA con el siguiente número (`008_*.sql`). Nunca edites una migración vieja.
  Después corre `npm run sql:instalacion`.
- UI: usa los tokens de apariencia (`bg-primary`, `text-brand-ink`, `rounded-tema`...). Nunca colores fijos.
- Llaves y secretos solo en variables de entorno del servidor. Nada secreto con `NEXT_PUBLIC_`.
  Cada variable nueva va comentada en el `.env.example` de su app.
- Cada pantalla o API nueva del panel verifica la sesión (`requireStaff`/`requireAdmin`/`leerSesionStaff`);
  no confíes solo en `proxy.ts`.

## Qué NO hacer

- No uses `service_role` (`createServiceClient`, `SUPABASE_SERVICE_ROLE_KEY`) en el navegador ni en componentes `'use client'`.
- No corras `supabase/seed.sql` en producción (trae usuarios y contraseñas de ejemplo).
- No te saltes RLS ni cambies el estado de un pedido con un `update` directo: usa `cambiar_estado_pedido()`.
- No confíes en precios, totales o roles que mande el navegador: el servidor los recalcula o los lee de la sesión.
- No le des herramientas ni acceso a la base al asistente de IA sin revisar `CAPACIDADES_ASISTENTE` y los permisos por rol.
- No edites a mano archivos generados: `docs/MAPA.md`, `supabase/instalacion-completa.sql`.
- No uses `dangerouslySetInnerHTML` con texto que venga de personas o de un modelo.

## Cómo verificar un cambio

1. `npm run impacto -- <función>` antes de cambiar una regla, para saber qué volver a probar.
2. `npm test && npm run type-check && npm run lint`.
3. `npm run build`.
4. `npm run mapa:check` y `npm run sql:instalacion:check` (si fallan: `npm run mapa` / `npm run sql:instalacion` y súbelos).
5. Si tocaste permisos o SQL: `psql "$DB_URL" -f supabase/tests/rls_test.sql` sobre la base local.
6. Si tocaste una pantalla o un flujo: la prueba e2e de esa área en `e2e/pruebas/`.

## Para saber más

- [docs/MAPA.md](./docs/MAPA.md): quién llama a cada función central, funciones SQL, triggers y políticas.
- [docs/DECISIONES.md](./docs/DECISIONES.md): por qué viene configurada así.
- [docs/manual-tecnico.md](./docs/manual-tecnico.md): arquitectura, variables, instalación, pago, pruebas y [Asistente de IA](./docs/manual-tecnico.md#19-asistente-de-ia) (proveedores y defensas).
- [docs/manual-usuario.md](./docs/manual-usuario.md): cada pantalla explicada, roles y permisos.
- [docs/OPERACION.md](./docs/OPERACION.md): respaldos, monitoreo y recuperación.
- [SECURITY.md](./SECURITY.md) y [e2e/README.md](./e2e/README.md).
