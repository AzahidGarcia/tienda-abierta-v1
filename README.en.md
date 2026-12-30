<!-- fuente: README.md 1c6de758e13e -->
# Tienda Abierta

[Español](README.md) · **English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Português](README.pt-BR.md) · [Deutsch](README.de.md)

> The app and the manuals are now in English; each person picks their language in the app and, if they have an account, it's saved there; admins set the platform-wide language in **Settings**. The screenshots are still in Spanish. If something reads oddly, open an issue with your correction.

![A neighborhood shop with its catalog on a phone, next to the orders panel with sample data](docs/img/portada.png)

**Your online store and its admin panel, ready to sell.** Tienda Abierta ("open
store") gives you a catalog, a cart, checkout with coupons, customer accounts and
a panel for orders, inventory and products. You can install it without coding and
adapt it to your type of business. Online payment is optional.

> **In 30 seconds**
> - **What it is:** an open source online store with its admin panel (orders, inventory, products, coupons).
> - **Who it's for:** small shops that sell through WhatsApp or social media and want their own store, and the people who install it for them.
> - **How to install it:** paste one SQL file into Supabase and publish the two apps with a button ([no coding](#no-coding-business-owners)).
> - **If you code, or you are an AI agent:** start with [AGENTS.md](AGENTS.md) (and [llms.txt](llms.txt)).

| The store your customers see | The panel where you handle orders |
|---|---|
| ![Store home page](docs/img/escritorio/tienda-inicio.png) | ![Dashboard](docs/img/escritorio/panel-inicio.png) |

> An open source project by [Strivark](https://strivark.com), made by
> [Azahid García](https://github.com/AzahidGarcia) (MIT license). The screenshots are real and use
> sample data with made-up names.

**Contents:** [Who it's for](#who-its-for) · [What's included](#whats-included-features) ·
[Gallery](#gallery) · [Appearance](#make-it-look-like-yours) · [AI assistant](#ai-assistant-optional) · [With help from an AI](#adapt-it-with-help-from-an-ai) ·
[How it works](#how-it-works-in-one-minute) ·
[Install without coding](#no-coding-business-owners) · [For developers](#for-developers) ·
[Requirements](#requirements-and-supported-devices) · [Manuals](#manuals) · [License](#license)

---

## Who it's for

| If you are… | Use it to… |
|---|---|
| A small shop that sells through WhatsApp or social media | Keep your catalog, cart and orders organized in one place. |
| A business that delivers in its area | Take delivery orders only from the neighborhoods you serve. |
| A brand that ships nationwide | Charge a flat shipping cost and, if you want, take payment online. |
| A developer or agency | Start from a tested base and add what your client needs. |

**Included business types** (you choose one with a variable, without touching code):

| Type | Sample categories | The variant is called |
|---|---|---|
| Generic | New arrivals, Best sellers, Deals, Bundles | Pack size |
| Food and drinks | Bakery, Pantry, Drinks, Bundles | Pack size |
| Clothing and accessories | Women, Men, Kids, Accessories | Size |
| Crafts and gifts | Textiles, Ceramics, Wood, Gifts | Model |
| Groceries | Pantry, Drinks, Cleaning, Snacks | Pack size |
| Beauty | Skin, Hair, Makeup, Kits | Pack size |

---

## What's included (features)

| For your customers | For your team |
|---|---|
| Catalog with categories and product pages | Dashboard: today's orders and revenue, stock alerts |
| Cart saved in the browser | Orders with status filters and full details |
| Checkout with three delivery options: local delivery by zone, store pickup or nationwide shipping | Step-by-step status changes; stock is deducted and returned automatically |
| Percentage or fixed-amount coupons | Products with fields that adapt to your type of business |
| Online payment with Stripe or Mercado Pago (optional), or "we'll contact you about payment" | Inventory with logged adjustments, and the option to hide sold-out products |
| Optional account: history, details and canceling a pending order | Coupons, customers, home page text and delivery zones |
| Privacy notice with your details | `/instalar`: checks the installation and creates the first account |
| Your own look: colors, fonts and home page | Appearance editor with preview and 5 themes |
| | Optional AI assistant: explains the panel and helps with writing (OpenAI, Claude, Gemini or your own model) |

It works on phones, tablets and computers, with any operating system and an
up-to-date browser ([requirements](#requirements-and-supported-devices)). It is
tested end to end in Chromium, Firefox and Safari, on phone, tablet and desktop
([tests](e2e/README.md)).

---

## Gallery

**Buying**

| Catalog | Product page and cart | Checkout: delivery and payment |
|---|---|---|
| ![Catalog](docs/img/escritorio/tienda-catalogo.png) | ![Cart](docs/img/escritorio/tienda-carrito.png) | ![Checkout](docs/img/escritorio/checkout-6-pago-en-linea.png) |

**Handling orders**

| Orders | Order details | Inventory |
|---|---|---|
| ![Orders](docs/img/escritorio/panel-pedidos.png) | ![Order details](docs/img/escritorio/panel-pedido-detalle.png) | ![Adjusting inventory](docs/img/escritorio/panel-inventario-ajustar.png) |

**On a phone**

| Store | Checkout | My orders | Panel |
|---|---|---|---|
| <img src="docs/img/celular/tienda-catalogo.png" width="180" alt="Catalog on a phone"> | <img src="docs/img/celular/checkout-4-recoger.png" width="180" alt="Checkout on a phone"> | <img src="docs/img/celular/cuenta-pedidos.png" width="180" alt="My orders on a phone"> | <img src="docs/img/celular/panel-pedido-detalle.png" width="180" alt="Panel on a phone"> |

The [user manual](docs/en/manual-usuario.md) explains every screen step by step.

---

## Make it look like yours

The store doesn't come with anyone else's branding. Pick a theme and adjust it to
your brand in **Panel → Appearance** (*Panel → Apariencia*), without coding. You see
the result before you save, and the store updates within a few seconds.

| Linen (*Lino*, default) | Graphite (*Grafito*) | Forest (*Bosque*) | Coral |
|---|---|---|---|
| ![Linen theme](docs/img/escritorio/tienda-inicio.png) | ![Graphite theme](docs/img/escritorio/tema-grafito.png) | ![Forest theme](docs/img/escritorio/tema-bosque.png) | ![Coral theme](docs/img/escritorio/tema-coral.png) |

![Appearance editor with preview](docs/img/escritorio/apariencia-1-tema.png)

| How | What you can change | Where |
|---|---|---|
| Without coding | Theme, 5 colors, heading and body fonts, uppercase text, corners, products per row, order and visibility of the home page sections | Panel → Appearance ([manual](docs/en/manual-usuario.md#appearance-admins-only)) |
| With code | New themes, new fonts, new home page sections, design tokens | `packages/shared/apariencia.ts`, plus `globals.css` and `lib/fuentes.ts` in each app ([technical manual](docs/en/manual-tecnico.md#17-appearance-themes-and-design-tokens)) |

The editor warns you when a color is hard to read (contrast below 4.5:1) and
rejects colors that are not written correctly. Only admins can save changes.

---

## AI assistant (optional)

A chat inside the panel that shows your team how to use each screen and helps them
write descriptions, notices and replies. It comes turned off. You enable it with
variables in the panel app: OpenAI or any compatible API, Claude, Gemini or your
own model (Ollama, LM Studio). It only answers with text: it doesn't read the
database, it doesn't make changes, and it only knows the screens that each
account's role can use.

![AI assistant in the panel (test mode)](docs/img/escritorio/asistente.png)

Variables, providers and safeguards: [technical manual, section 19](docs/en/manual-tecnico.md#19-ai-assistant).

---

## Adapt it with help from an AI

Any AI assistant (ChatGPT, Claude, Gemini, Copilot or another) can help you change
text, colors, the business type, fields or workflows. It works better if you give
it context: what you sell, what you want to change and the files listed here.

| I want to change… | Files to share with the AI |
|---|---|
| Colors and fonts | `packages/shared/apariencia.ts`, `storefront/app/globals.css` |
| Text, categories or the business type | `packages/shared/nichos.ts`, `packages/shared/site-config.ts` |
| A product or order field | The form, its action in `backoffice/app/actions/` and a new migration |
| A workflow (checkout, statuses, coupons) | `docs/MAPA.md` and the rule in `packages/shared/` with its tests |

Before you publish what the AI changed, review the diff, run `npm test`,
`npm run type-check` and the e2e tests, and try it on a branch. The full guide, with
sample prompts to copy, is in the
[user manual](docs/en/manual-usuario.md#how-to-ask-an-ai-to-help-you-edit-it-or-adapt-it-to-your-business)
(without coding) and the [technical manual](docs/en/manual-tecnico.md#18-how-to-ask-an-ai-to-help-you-edit-it-or-adapt-it-to-your-business) (with code).

---

## How it works in one minute

```mermaid
flowchart LR
  A[Customer chooses products] --> B[Checkout: delivery and payment]
  B -- "We'll contact you" --> C[Pending order in the panel]
  B -- "Pay online" --> P[Stripe or Mercado Pago]
  P -- "signed notification: Paid" --> C
  C --> D[Team confirms: stock is deducted]
  D --> E[Preparing] --> F[Ready] --> G[Delivered]
```

---

## Manuals

| Manual | Who it's for | What's in it |
|---|---|---|
| [User manual](docs/en/manual-usuario.md) | Customers, team and owner | Every screen with screenshots, flowcharts, roles and permissions, examples by business type, troubleshooting, FAQ and glossary. |
| [Technical manual](docs/en/manual-tecnico.md) | Whoever installs or maintains it | Architecture diagrams, installation with screenshots, variables, email, backups, online payment, AI assistant, tests and technical glossary. |
| [Default decisions](docs/en/DECISIONES.md) | Whoever adapts it | Why it comes configured this way. |
| [Operations](docs/en/OPERACION.md) | Whoever maintains it | Backups, monitoring and recovery. |

---

## Install

There are two ways. Choose yours:

| Path | Who it's for | What you need |
|---|---|---|
| [No coding](#no-coding-business-owners) | Business owners: everything in the browser, with buttons | GitHub, Supabase and hosting accounts |
| [For developers](#for-developers) | People who use a terminal and Git | Node.js 20.9+, Supabase CLI and Docker |

---

## No coding (business owners)

You need a GitHub account, a Supabase account and a hosting account (Vercel or
Render). All of them have a free plan to get started. Read the
[hosting](#where-to-publish-it-hosting) note before you start selling.

1. **Make your copy of the project.** On GitHub, click **Fork** in this repository.
   The deploy buttons below work when this repository is public. If you'd rather
   deploy from your copy, replace `AzahidGarcia` in the button links with your
   GitHub username.
2. **Create a Supabase project** (free) at [supabase.com](https://supabase.com).
   Keep the database password somewhere safe.
3. **Create the database.** Open the file
   [`supabase/instalacion-completa.sql`](supabase/instalacion-completa.sql),
   copy all of it, paste it into Supabase > **SQL Editor** and click **Run**, only once.
   It should say "Success".
4. **Copy your Supabase keys** from *Project Settings > API*: the project URL, the
   `anon` key and the `service_role` key (this one is secret).
5. **Publish the store and the panel** with the buttons, and fill in the variables
   the form asks for (what each one means: [variables](docs/en/manual-tecnico.md#5-environment-variables)).

   | Vercel (one button per app) | Render (both apps together) |
   |---|---|
   | [![Deploy the store to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1&root-directory=storefront&project-name=tienda&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_NICHO,NEXT_PUBLIC_NOMBRE_NEGOCIO&envDefaults=%7B%22NEXT_PUBLIC_NICHO%22%3A%22generico%22%7D&envDescription=Llaves%20de%20tu%20proyecto%20de%20Supabase%2C%20el%20tipo%20de%20negocio%20y%20su%20nombre.&envLink=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1%2Fblob%2Fmain%2Fdocs%2Fmanual-tecnico.md%235-variables-de-entorno) Store<br><br>[![Deploy the panel to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1&root-directory=backoffice&project-name=panel&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_NICHO,NEXT_PUBLIC_NOMBRE_NEGOCIO,CLAVE_INSTALACION&envDefaults=%7B%22NEXT_PUBLIC_NICHO%22%3A%22generico%22%7D&envDescription=Las%20mismas%20llaves%20de%20Supabase%20que%20la%20tienda%20y%20una%20clave%20para%20crear%20la%20primera%20cuenta%20en%20%2Finstalar.&envLink=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1%2Fblob%2Fmain%2Fdocs%2Fmanual-tecnico.md%235-variables-de-entorno) Panel | [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/AzahidGarcia/tienda-abierta-v1) |

   For the panel, make up an **installation key** (`CLAVE_INSTALACION`), for example
   four random words. You'll use it in the steps below.
6. **Open `/instalar` in your panel** (for example `https://tu-panel.vercel.app/instalar`).
   You'll see a list with ✓ and ✗: variables, database, admin account, business
   type, delivery, online payment and email. Fix anything marked ✗.
7. **Create your admin account** on the same page: enter the installation key, your
   name, your email and a password of 12 characters or more. Then delete
   `CLAVE_INSTALACION` from your hosting.

   | 6. The `/instalar` check | 7. First account |
   |---|---|
   | ![Installation check](docs/img/instalacion/instalar-1-revision.png) | ![Creating the first account](docs/img/instalacion/instalar-2-formulario.png) |
8. **Add your products** in the panel (*Products > Add product*, in the app
   *Productos > Agregar producto*). Then adjust *Inventory* (*Inventario*), *Content*
   (*Contenido*: home page text) and *Settings* (*Configuración*: delivery zones and
   shipping cost).
9. **Set up email** so your customers receive their account confirmation
   ([technical manual, section 6](docs/en/manual-tecnico.md#6-email-account-confirmation-and-password-reset)).
10. **(Optional) Turn on online payment** with Stripe or Mercado Pago:
    [Online payment](#online-payment-optional).

Before you sell, fill in the details for the privacy notice
(`NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO`, `NEXT_PUBLIC_CORREO_PRIVACIDAD`)
and **ask a lawyer to review it**: `/aviso-de-privacidad` is a template.

### Where to publish it (hosting)

You decide where to publish it. The project runs on any Node.js hosting. This is
what the free plans say today (checked on December 18, 2026):

| Hosting | What its page says | Source |
|---|---|---|
| Vercel Hobby (free) | Its terms say the Hobby plan is only for personal or non-commercial use. A store that sells needs Vercel Pro or another host. | [Vercel terms, section 4](https://vercel.com/terms) |
| Render Free | It goes to sleep after 15 minutes without visits and takes about a minute to wake up; 750 free hours a month. Render says: "Do not use them for production applications". | [render.com/docs/free](https://render.com/docs/free) |
| Netlify Free | 300 credits a month with a hard limit and no automatic top-up; Netlify describes it as ideal for small experiments. Its pricing page doesn't mention commercial use. | [Pricing](https://netlify.com/pricing) and [credit-based plans](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) |

There is no button for Netlify. Create two sites from the same repository, one with
*Base directory* `storefront` and the other with `backoffice` ([technical manual, 4.3](docs/en/manual-tecnico.md#43-store-and-panel)).

---

## Requirements and supported devices

**To use it (customers and team).** It runs in the browser, so there is nothing to
install. It works on any operating system (Windows, macOS, Linux, ChromeOS, Android,
iOS and iPadOS) as long as the browser is one of these versions or newer:

| Browser | Minimum version | In practice |
|---|---|---|
| Chrome / Edge (and Chromium-based browsers: Brave, Opera, recent Samsung Internet) | 111 (March 2023) | Android phones with up-to-date Chrome |
| Firefox | 111 (March 2023) | |
| Safari | 16.4 (March 2023) | iPhone and iPad with iOS/iPadOS 16.4 or newer; on iPhone, all browsers use Safari's engine |

These versions come from what Next.js 16 requires ([supported browsers](https://nextjs.org/docs/architecture/supported-browsers)).
They are set in `browserslist` in `storefront/package.json` and `backoffice/package.json`. Internet Explorer and older
browsers don't work.

**Screens.** The layout adapts from phones 360 px wide to large monitors. On a phone,
the panel menu opens with the ☰ button, the checkout and the forms switch to one
column, and tables scroll sideways. The panel (orders, inventory, products) is
comfortable on a tablet or computer and usable on a phone; a tablet in landscape is
enough. This is not an app store app (and not a PWA): you use it in the browser, and
you can add a shortcut to your home screen.

**To install and host it.**

- Server: any hosting that runs **Node.js 20.9 or newer** (22 LTS recommended), on
  Linux, macOS or Windows, with x64 or ARM64 processors. The project sets no minimum
  architecture of its own; Node.js does ([supported platforms](https://github.com/nodejs/node/blob/main/BUILDING.md#platform-list)).
- Database: one Supabase project (free or paid plan).
- For development: Node.js 20.9+, npm, Git, and the Supabase CLI with Docker for the local database.

---

## For developers

### What's in the repo

| Folder | What it is |
|---|---|
| `storefront/` | Next.js 16: public store, cart, checkout and customer account (port 3000). |
| `backoffice/` | Next.js 16: the team's panel, with orders, inventory, products, coupons, settings, AI assistant and `/instalar` (port 3001). |
| `packages/shared/` | Business rules shared by both apps (see *Structure*). |
| `supabase/migrations/` | Schema, RLS, functions and buckets shared by both apps. |
| `supabase/instalacion-completa.sql` | All the migrations in one (generated) file, to install without the CLI. |
| `supabase/seed.sql` | Fictional sample data (`alimentos` business type) for local development. |
| `render.yaml` | Render Blueprint with both services. |

### How an order works

1. The cart lives in the browser (`localStorage`).
2. Checkout is a *server action*: it recalculates prices, stock, the coupon and the
   **delivery method with its cost** on the server, and creates the order with the
   service key. The browser never writes orders directly.
3. The order starts as `pending`. If the customer chose **Pay online now** (*Pagar en
   línea ahora*) and a provider is active, the server creates the charge and sends
   them to the Stripe or Mercado Pago page. The provider's notification
   (`/api/pagos-en-linea/aviso`) sets `payment_status = paid` only if the signature is
   valid and the amount matches.
4. The team confirms the order and moves it forward in the panel. Every status change
   (including a cancellation by the customer) goes through a single database function,
   `cambiar_estado_pedido()` (migration 004), which validates the transition table.
   Stock is deducted and returned automatically.

### Structure: packages/shared is the single source of rules

Each business rule lives in **a single file** that both apps import, like the stored
commands of a WMS (warehouse management system). Change the rule once and it changes in the store and the panel at the same time.

| Module (`@tienda/shared/...`) | The rule that lives there |
|---|---|
| `site-config` | Brand, text, contact details, active delivery methods. Priority: `NEXT_PUBLIC_*` variable > business type preset > default value. |
| `nichos` | Presets by business type: categories, variant, types, product sections, badges and suggested delivery. |
| `entrega` | The `zonas` / `recoger` / `envio` methods, shipping cost and address validation. |
| `pagos-config` | Which payment provider is active and which variables it is missing (names only). |
| `firmas-pago` | Stripe and Mercado Pago signature verification (server only, `node:crypto`). |
| `database.types` | Types for the database tables, enums and functions. |
| `dinero` | Cents ↔ pesos, `formatCurrency`, discounts. |
| `cupones` | Coupon validity dates, uses and discount calculation. |
| `estados-pedido` | Order statuses and which options to show in the panel. |
| `rutas` | Safe destination for email links and minimum password length. |

Online payment lives in `storefront/lib/pagos-en-linea/` (a common interface in
`tipos.ts` and one adapter per provider, using only `fetch`). The **authority** on order
transitions is the SQL function `cambiar_estado_pedido()`.

### Business types

`NEXT_PUBLIC_NICHO` (in both apps) selects the preset. You can override everything
with variables (`NEXT_PUBLIC_NOMBRE_NEGOCIO`, `NEXT_PUBLIC_ESLOGAN`, `NEXT_PUBLIC_ENTREGA`...).

| Business type | Sample categories | Variant | Product page | Suggested delivery |
|---|---|---|---|---|
| `generico` (default) | New arrivals, Best sellers, Deals, Bundles | Pack size | Description, how to use, warnings | store pickup, zones |
| `alimentos` | Bakery, Pantry, Drinks, Bundles | Pack size | All of the above plus ingredients, nutrition facts, badges (homemade, no added sugar, no preservatives) and net contents | zones, store pickup |
| `ropa` | Women, Men, Kids, Accessories | Size | Description, care instructions, warnings | shipping, store pickup |
| `artesanias` | Textiles, Ceramics, Wood, Gifts | Model | Description, care instructions, warnings | shipping, store pickup |
| `abarrotes` | Pantry, Drinks, Cleaning, Snacks | Pack size | All of the generic fields plus ingredients, nutrition facts, badges (sugar-free, no preservatives) and net contents | zones, store pickup |
| `belleza` | Skin, Hair, Makeup, Kits | Pack size | All of the generic fields plus ingredients, a "no preservatives" badge and net contents | shipping, store pickup |

To add a business type, copy a preset in `packages/shared/nichos.ts`. You don't need
to touch the database ([technical manual, section 12](docs/en/manual-tecnico.md#12-business-types-and-customizing-without-code)).

### Commands

From the root (npm workspaces, a single `package-lock.json`):

```bash
npm install                # installs everything and links @tienda/shared
npm run dev:tienda         # storefront :3000
npm run dev:panel          # backoffice :3001
npm run build              # builds both apps
npm run lint               # ESLint in both apps
npm run type-check         # TypeScript in both apps and packages/shared
npm test                   # pure tests for packages/shared (node --test)
npm run mapa               # regenerates docs/MAPA.md
npm run impacto -- <fn>    # who is affected if you change a function
npm run sql:instalacion    # regenerates supabase/instalacion-completa.sql
psql "$DB_URL" -f supabase/tests/rls_test.sql   # permissions (RLS) on the local database
```

### Run it locally

Requirements: Node.js ≥ 20.9, [Supabase CLI](https://supabase.com/docs/guides/cli) and Docker.

```bash
git clone <este-repo> && cd tienda-abierta-v1
supabase init && supabase start
supabase db reset                        # migrations + sample seed

npm install                              # ONCE, in the root
cp storefront/.env.example storefront/.env.local
cp backoffice/.env.example backoffice/.env.local
# The sample data is for a bakery: set NEXT_PUBLIC_NICHO=alimentos in both .env.local files
npm run dev:tienda                       # storefront on :3000
npm run dev:panel                        # backoffice on :3001 (in another terminal)
```

Sample staff user: `admin@example.org` / `dev-password-123` (**local development only**).

### Business rules and traceability

Before you change a rule:

```bash
npm run impacto -- <nombreDeLaFuncion>   # full chain of what calls it and which screens/APIs to test again
npm run mapa                              # regenerates docs/MAPA.md (also lists SQL functions, triggers, policies and .rpc())
```

[docs/MAPA.md](docs/MAPA.md) is generated automatically, and CI fails if it is out of date.
The same goes for `supabase/instalacion-completa.sql`.

---

## Online payment (optional)

Off by default. To turn it on, set this in the **store**:

```
PAGOS_EN_LINEA=stripe          # or mercadopago
NEXT_PUBLIC_SITE_URL=https://tu-tienda.mx
STRIPE_SECRET_KEY=...           # or MERCADOPAGO_ACCESS_TOKEN=...
STRIPE_WEBHOOK_SECRET=...       # or MERCADOPAGO_WEBHOOK_SECRET=... (recommended)
```

Then register the notification URL with the provider: `<url-de-tu-tienda>/api/pagos-en-linea/aviso`.
If something is missing, the store doesn't go down: it keeps working without online
payment and writes it to the log. Test keys, live mode and fees:
[technical manual, section 14](docs/en/manual-tecnico.md#14-online-payment-optional).

## Operations

Backups, monitoring, recovery and data retention: [docs/OPERACION.md](docs/en/OPERACION.md).

## Security

See the `003_oss_security_hardening.sql` migration (hardening of RLS, functions and
Storage) and [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)

### Support the project

If you find it useful, you can support it with the **Sponsor** button in this repository
([GitHub Sponsors](https://github.com/sponsors/AzahidGarcia)). For custom
implementations or support, visit [strivark.com](https://strivark.com).
