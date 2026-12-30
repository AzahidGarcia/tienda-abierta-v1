<!-- fuente: docs/manual-tecnico.md 6f977760892b -->
# Technical manual · Tienda Abierta

[Español](../manual-tecnico.md) · **English** · [简体中文](../zh-CN/manual-tecnico.md) · [日本語](../ja/manual-tecnico.md) · [Português](../pt-BR/manual-tecnico.md) · [Deutsch](../de/manual-tecnico.md)

> The screenshots show the app in Spanish. If something reads oddly, open an issue with your correction.

For anyone who installs, deploys or maintains Tienda Abierta. It includes diagrams of the
architecture and the workflows, and real screenshots of the guided installation. Sections
4, 5, 12 to 14 and 19 are also useful if you don't code. The others assume you know how to
use a terminal and Git, not that you know this code. Day-to-day use (store and panel) is
covered in the [user manual](manual-usuario.md).

**Contents**

1. [How it's built](#1-how-its-built)
2. [The free stack and its limits](#2-the-free-stack-and-its-limits)
3. [Local installation](#3-local-installation)
4. [Production installation, step by step](#4-production-installation-step-by-step)
5. [Environment variables](#5-environment-variables)
6. [Email: account confirmation and password reset](#6-email-account-confirmation-and-password-reset)
7. [Two-step verification](#7-two-step-verification)
8. [Backups and recovery](#8-backups-and-recovery)
9. [Dependency map and `npm run impacto`](#9-dependency-map-and-npm-run-impacto)
10. [Tests and automated checks](#10-tests-and-automated-checks)
11. [Common problems](#11-common-problems)
12. [Business types and customizing without code](#12-business-types-and-customizing-without-code)
13. [Delivery methods](#13-delivery-methods)
14. [Online payment (optional)](#14-online-payment-optional)
15. [Screenshots in the manuals](#15-screenshots-in-the-manuals)
16. [Technical glossary](#16-technical-glossary)
17. [Appearance: themes and design tokens](#17-appearance-themes-and-design-tokens)
18. [How to ask an AI to help you edit it or adapt it to your business](#18-how-to-ask-an-ai-to-help-you-edit-it-or-adapt-it-to-your-business)
19. [AI assistant](#19-ai-assistant)
20. [Languages](#20-languages)
21. [Requirements and supported devices](#requirements-and-supported-devices-summary)

### Quick route: where do I start?

```mermaid
flowchart TD
  A[I want to use Tienda Abierta] --> B{"Can you use a terminal and Git?"}
  B -- No --> C["No coding path (README)<br/>Supabase + hosting with a button"]
  C --> D["4.0 Paste instalacion-completa.sql into Supabase"]
  D --> E["4.3 Deploy store and panel with the hosting button"]
  E --> F["4.0 Open /instalar and create the first account"]
  B -- Yes --> G{"To try it out or for production?"}
  G -- Try it out --> H["3. Local installation with Supabase CLI and Docker"]
  G -- Production --> I["4.1 to 4.3 Installation with the CLI"]
  F --> J["Then: 12. Business type · 13. Delivery · 6. Email · 14. Online payment"]
  I --> J
```

> [!WARNING]
> Never run `supabase/seed.sql` in production (it creates sample accounts with a known
> password), and never put the `service_role` key in the browser or in a public
> repository.

---

## 1. How it's built

```mermaid
flowchart LR
  C["Customers<br/>phone or PC"] --> SF
  E["Team<br/>phone, tablet or PC"] --> BO
  subgraph SF["storefront/ · Next.js 16 · :3000"]
    SF1["Catalog, product page, cart"]
    SF2["checkout.ts<br/>recalculates prices, stock and coupon"]
    SF3["/api/pagos-en-linea/aviso"]
    SF4["My account"]
  end
  subgraph BO["backoffice/ · Next.js 16 · :3001"]
    BO1["proxy.ts<br/>active staff only"]
    BO2["Orders, inventory, products,<br/>coupons, content, settings"]
    BO3["/instalar"]
  end
  SH["packages/shared<br/>money, coupons, statuses,<br/>delivery, business types, payment signatures"]
  SF -.-> SH
  BO -.-> SH
  subgraph SB["Supabase (a single project)"]
    DB[("Postgres + RLS<br/>cambiar_estado_pedido()")]
    AU[Auth: customers and staff]
    ST[Storage: images]
  end
  SF --> SB
  BO --> SB
  PAY["Stripe or Mercado Pago<br/>(optional)"]
  SF2 -. "creates the charge" .-> PAY
  PAY -. "signed notification" .-> SF3
  BO2 -. "new order" .-> SL["Slack (optional)"]
```

**An order, from start to finish:**

```mermaid
sequenceDiagram
  participant N as Browser
  participant A as checkout.ts (server)
  participant D as Postgres
  participant L as Panel
  N->>A: Cart, details, delivery, coupon, payment method
  A->>D: Reads prices, stock, coupon and zones (doesn't trust the browser)
  A->>D: Inserts orders + order_items with the service key
  A-->>N: "Order received" or the payment provider's page
  L->>D: cambiar_estado_pedido(id, 'confirmed')
  D->>D: Validates the transition and, through the trigger, deducts inventory
  L->>D: preparing, ready, delivered (or cancelled: the trigger returns stock)
```

**Main tables:**

```mermaid
erDiagram
  customers ||--o{ orders : "place"
  customers ||--o{ addresses : "save"
  addresses ||--o{ orders : "deliver to"
  coupons ||--o{ orders : "discount"
  orders ||--|{ order_items : "contain"
  product_variants ||--o{ order_items : "sold as"
  products ||--|{ product_variants : "have"
  product_variants ||--|| inventory : "stock"
  product_variants ||--o{ inventory_adjustments : "history"
  products ||--o{ bundle_items : "bundle"
  products ||--o{ reviews : "reviews"
  staff_profiles }o--|| AUTH_USERS : "is"
  customers }o--|| AUTH_USERS : "is"
```

There are also `delivery_zones` (delivery zones), `app_config` (settings such as the
shipping cost), `cms_content` (home page text), `product_images`,
`notification_log` and the subscription tables (turned off).

- **Monorepo with npm workspaces**: a single `npm install` in the root.
- **Checkout doesn't trust the browser.** `storefront/app/actions/checkout.ts`
  recalculates prices, inventory and the coupon on the server and creates the order with
  the service key.
- **A single authority for order statuses**: the SQL function
  `cambiar_estado_pedido()` (migration 004) validates every transition. A trigger
  deducts inventory when an order is confirmed and returns it when it's canceled.
  `packages/shared/estados-pedido.ts` is the copy for the interface, and a test checks
  that the two match.
- **Staff**: the `staff_profiles` table (`admin` and `staff` roles). `backoffice/proxy.ts`
  keeps anyone who isn't active staff out of the panel, and every page and action checks
  again with `requireStaff()` or `requireAdmin()` (`backoffice/lib/auth.ts`).
- **Online payment is optional and off by default** (section 14). Without it, the order
  stays *Pending* and the store collects payment on its own. With it, Stripe or Mercado
  Pago takes the payment and its notification marks it; the team still moves the order
  status forward.
- **One codebase for many kinds of business**: the business type (`NEXT_PUBLIC_NICHO`)
  decides the categories, the sample text and which product data is shown (section 12).
- Subscriptions have tables but are turned off
  (`features.subscriptions` in `packages/shared/site-config.ts`).

---

## 2. The free stack and its limits

Figures taken from the official pages on December 18, 2026. Check them before you decide:
they change without notice.

| Piece | Service | What you get for free | What you should know |
|---|---|---|---|
| Database, Auth and files | Supabase Free | 500 MB of database, 1 GB of files, 5 GB of transfer, 50,000 monthly active users, 2 active projects | **No automatic backups** (section 8). The project **is paused after 1 week without activity**. |
| Account email | Your own SMTP (Resend, Brevo or Gmail) | Resend: 3,000 a month and 100 a day with a verified domain. Brevo: 300 a day. Personal Gmail: up to 500 a day. | Supabase's own email **doesn't reach your customers** (section 6). |
| Store and panel | Vercel Hobby | Free plan with monthly limits | Its terms (section 4) limit Hobby to **personal or non-commercial use** ([vercel.com/terms](https://vercel.com/terms)). A store that sells is commercial use: use Vercel Pro or another host. |
| Store and panel (alternative) | Render Free | 750 hours a month per workspace | It goes to sleep after 15 minutes without visits and takes about a minute to wake up. Render says "Do not use them for production applications" ([render.com/docs/free](https://render.com/docs/free)). |
| Store and panel (alternative) | Netlify Free | 300 credits a month, hard limit, no automatic top-up | Its page describes it as ideal for small experiments; neither the pricing page nor the plans page mentions commercial use ([pricing](https://netlify.com/pricing), [plans](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/)). |
| Store and panel (alternative) | Cloudflare Workers Free (with OpenNext) | 100,000 requests a day | 10 ms of CPU per request: test the whole checkout before you move. |
| Order alerts | Slack (incoming webhook) | Included in free Slack | Optional. |
| Domain | Any registrar | — | It has a yearly cost. You need one for email that gets delivered reliably. |

An honest note: with a 100% free stack, the store works for testing and for low volume,
but hosting for a store that sells doesn't fit in Vercel's free plan, and Render Free goes
to sleep. Right now, this is the one piece where you have to pay or choose carefully.
**Who decides on the hosting**: whoever installs the store. The code doesn't depend on any
particular one.

Online payment (section 14) has no monthly fee in this project: each provider charges its
own fee per sale, which it sets and changes over time.

---

## 3. Local installation

Requirements: Node.js 20.9 or newer, [Supabase CLI](https://supabase.com/docs/guides/cli) and Docker.

```bash
git clone <este-repo> && cd tienda-abierta-v1
supabase init && supabase start          # prints the local URL and keys
supabase db reset                        # migrations + fictional sample data

npm install                              # ONCE, in the root
cp storefront/.env.example storefront/.env.local
cp backoffice/.env.example backoffice/.env.local   # paste the URL and keys into both
npm run dev:tienda                       # http://localhost:3000
npm run dev:panel                        # http://localhost:3001 (another terminal)
```

Sample staff user: `admin@example.org` / `dev-password-123` (local only). You can read
local emails in Inbucket/Mailpit, at the address `supabase start` prints.

The sample data (`seed.sql`) is for a bakery that also sells pantry goods and drinks: set `NEXT_PUBLIC_NICHO=alimentos`
in both `.env.local` files so the categories and product pages match.

---

## 4. Production installation, step by step

Use **two Supabase projects**: testing and production.

### 4.0 Guided installation (no terminal)

The short route, with no CLI or terminal (the same one as in the README):

1. Create the Supabase project.
2. *SQL Editor*: paste all of `supabase/instalacion-completa.sql` and click **Run**,
   only once, in a new project. That file puts all the migrations together in order. It's
   regenerated with `npm run sql:instalacion`, and CI checks that it's up to date.
3. Deploy the store and the panel (README buttons or section 4.3) with the variables
   from section 5. In the panel, add `CLAVE_INSTALACION`.
4. Open `https://<tu-panel>/instalar`.

**The `/instalar` checklist**. Each line shows ✓ (ready), ✗ (missing) or ! (needs a
look). It only shows yes or no and variable NAMES, never values:

![The /instalar check on a newly created database](../img/instalacion/instalar-1-revision.png)

| Line | What it checks |
|---|---|
| Supabase variables | That the panel has `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. |
| Database | That the tables and the columns from migration 006 exist. |
| Admin account | Whether there is already an active `admin` account in `staff_profiles`. |
| Installation key | That `CLAVE_INSTALACION` exists while there is no admin; after that, that you delete it. |
| Business type | The active business type (`NEXT_PUBLIC_NICHO`). |
| Delivery methods | The active methods and whether delivery zones are missing. |
| Online payment | It asks the store (`<NEXT_PUBLIC_SITE_URL>/api/pagos-en-linea/estado`) which provider it has and which variables are missing. |
| Email (SMTP) | A reminder: it can't be checked from here (section 6). |
| Privacy notice | Whether it's still the template. |

**First account**: as long as there is no admin, `/instalar` shows a form (installation
key, name, email and a password of 12 characters or more). It only works if
`CLAVE_INSTALACION` exists in the panel and the key you type matches; 5 attempts per IP
are allowed every 15 minutes. It creates an already confirmed user in Supabase Auth and
its row in `staff_profiles` with the `admin` role.
Once there is an admin, the form disappears: without signing in, the page only says that
the system is installed; signed in as an admin, it shows the full list.

| First account form | Result |
|---|---|
| ![First account form](../img/instalacion/instalar-2-formulario.png) | ![Admin account created](../img/instalacion/instalar-3-listo.png) |

> [!IMPORTANT]
> After you create the account, delete `CLAVE_INSTALACION` from the panel's hosting and
> redeploy. `/instalar` reminds you with a **!** for as long as it exists.

### 4.1 Supabase

1. Create the project at [supabase.com](https://supabase.com) and save the database
   password in a password manager.
2. Apply the migrations, with the CLI:
   ```bash
   supabase login
   supabase link --project-ref <ID-del-proyecto>
   supabase db push
   ```
   or without a terminal, by pasting `supabase/instalacion-completa.sql` into the *SQL Editor*
   (section 4.0). **Don't run `seed.sql` in production.**
3. *Authentication → URL Configuration*:
   - **Site URL**: `https://tu-tienda.mx`
   - **Redirect URLs**: `https://tu-tienda.mx/**` and `https://panel.tu-tienda.mx/**`
4. *Authentication*: turn on **Confirm email** and **Secure password change** in the
   Email provider. Leave sign-ups allowed (customers create their own accounts).
5. Set up email (section 6) and install the templates from `docs/correos/`.
6. *Project Settings → API*: copy the URL, the `anon` key and the `service_role` key.

### 4.2 First panel account

The easiest way is `/instalar` (section 4.0). By hand, from Supabase:

1. *Authentication → Users → Add user*: email and password, with **Auto Confirm User**.
2. With the user's `UID`, in the *SQL Editor*:
   ```sql
   INSERT INTO public.staff_profiles (id, full_name, role, is_active)
   VALUES ('<UID>', 'Nombre Apellido', 'admin', true);
   ```
3. For more team members, repeat with `role = 'staff'` (or `'admin'` if they need to
   see *Settings*). To remove access: `is_active = false`.

### 4.3 Store and panel

Two projects in your hosting, both pointing to the same Supabase:

| Project | Root Directory | Suggested domain |
|---|---|---|
| Store | `storefront/` | `tu-tienda.mx` |
| Panel | `backoffice/` | `panel.tu-tienda.mx` |

In Vercel, leave *Include files outside the root directory* on (it is by default): both
apps import `packages/shared`. Set the variables from section 5 in each project.

**Render**: `render.yaml` (Blueprint) creates both web services with
`npm ci && npm run build -w storefront` / `-w backoffice` and
`npm run start -w storefront` / `-w backoffice`. The README button uses it, and it asks
you for each secret variable when it creates them.

**Netlify**: `netlify.toml` doesn't work in a simple way for two apps in the same
repository, so it isn't included. Create two sites from the same repository, one with
*Base directory* `storefront` and the other with `backoffice`, and set the variables from
section 5 in each one.

`NEXT_PUBLIC_*` variables are copied into the code at build time: every time you change
one, redeploy.

### 4.4 Before you open

- Fill in `NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO` and
  `NEXT_PUBLIC_CORREO_PRIVACIDAD`, and **ask a lawyer to review** the privacy notice:
  it's a template, and the page itself says so until it has your details.
- If you use the `zonas` method, add your delivery zones in *Settings*.
- Open `/instalar` while signed in as an admin and check that there are no ✗ left.
- Make a test purchase, move it forward to *Delivered* and check the inventory.
- Create a customer account with a real email address: the confirmation email should
  arrive in Spanish and the link should open *My account*.

---

## 5. Environment variables

Each `.env.example` (store and panel) explains line by line where every value comes from.
Summary:

| Variable | Store | Panel | What it's for | Secret? |
|---|:-:|:-:|---|---|
| **Required** | | | | |
| `NEXT_PUBLIC_SUPABASE_URL` | ✓ | ✓ | Project URL | No |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✓ | ✓ | Public key; RLS protects the data | No |
| `SUPABASE_SERVICE_ROLE_KEY` | ✓ | ✓ | Bypasses RLS. Store: creating orders and validating coupons. Panel: after `requireStaff()` and in `/instalar` | **Yes** |
| `CLAVE_INSTALACION` | | ✓ | Create the first admin account in `/instalar`. Delete it afterward | **Yes** |
| **Branding and business type** (same values in both apps) | | | | |
| `NEXT_PUBLIC_NICHO` | ✓ | ✓ | `generico` (default), `alimentos`, `ropa`, `artesanias`, `abarrotes`, `belleza` | No |
| `NEXT_PUBLIC_NOMBRE_NEGOCIO` | ✓ | ✓ | Store name | No |
| `NEXT_PUBLIC_ESLOGAN` | ✓ | | Line under the name (blank = the business type's own) | No |
| `NEXT_PUBLIC_CIUDAD` | ✓ | | City in the footer | No |
| `NEXT_PUBLIC_CORREO_CONTACTO` | ✓ | | Public email | No |
| `NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO`, `NEXT_PUBLIC_CORREO_PRIVACIDAD` | ✓ | ✓ | Privacy notice (the panel only checks whether it has been filled in) | No |
| **Delivery** | | | | |
| `NEXT_PUBLIC_ENTREGA` | ✓ | ✓ | Active methods separated by commas: `zonas,recoger,envio` (blank = the business type's own) | No |
| `NEXT_PUBLIC_DIRECCION_TIENDA` | ✓ | | Address for "Store pickup" | No |
| `NEXT_PUBLIC_COSTO_ENVIO` | ✓ | | Nationwide shipping cost in pesos (the panel can change it, and the panel wins) | No |
| **Online payment** (section 14) | | | | |
| `PAGOS_EN_LINEA` | ✓ | | `desactivado` (default), `stripe` or `mercadopago` | No |
| `NEXT_PUBLIC_SITE_URL` | ✓ | ✓ | Public URL of the STORE. In the store: return pages and notification. In the panel: checking online payment from `/instalar` | No |
| `PAGOS_MONEDA` | ✓ | | Currency for charges (MXN by default) | No |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | ✓ | | Stripe | **Yes** |
| `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET` | ✓ | | Mercado Pago (the webhook secret is optional but recommended) | **Yes** |
| **Optional** | | | | |
| `SLACK_WEBHOOK_URL` | ✓ | ✓ | Order alerts in Slack. Blank = not sent | **Yes** |
| `NEXT_PUBLIC_APP_URL` | | ✓ | Public URL of the panel | No |
| **AI assistant** (section 19, optional) | | | | |
| `ASISTENTE_PROVEEDOR` | | ✓ | `desactivado` (default), `openai`, `anthropic`, `gemini` or `demo` | No |
| `ASISTENTE_MODELO` | | ✓ | Model name (required except with `demo`) | No |
| `ASISTENTE_LLAVE` | | ✓ | Provider key (required with `anthropic` and `gemini`; local models don't use it) | **Yes** |
| `ASISTENTE_URL` | | ✓ | Base address of the API (blank = the provider's own; for compatible APIs and local models) | No |
| `ASISTENTE_MAX_TOKENS` | | ✓ | Maximum length of each answer (blank = 800) | No |

Never give a secret key the `NEXT_PUBLIC_` prefix: anything that has it ends up in the
browser. And remember that `NEXT_PUBLIC_*` variables are copied at build time, so you need
to redeploy after changing them.

---

## 6. Email: account confirmation and password reset

**Short answer: both features are implemented and work on the free plan, but only after
you connect your own mail server (SMTP), which can also be free.**

### Why you need it

According to Supabase's documentation, the email service it comes with **is not for
production**: it only delivers to addresses that belong to members of the project's team
in Supabase, and it allows 2 emails per hour. A customer who signs up would never receive
the confirmation and couldn't sign in. With your own SMTP set up from the dashboard, the
limit goes up to 30 emails per hour (adjustable in *Authentication → Rate Limits*).

### Free options

| Option | Free limit | What you need |
|---|---|---|
| Resend | 3,000 a month, 100 a day | Your own verified domain (DNS records) |
| Brevo | 300 a day | A verified sender; delivery is better with your own domain |
| Gmail | 500 a day (personal account) | Two-step verification in Google and an app password. Fine for getting started; a store is better off using its own domain. |

For a store with many sign-ups a day, 100 emails daily (Resend) may fall short during a
campaign: Brevo gives you more room for free.

### Setting it up (example with Resend)

1. Create the account, add your domain and create the DNS records it asks for.
2. Create an API key.
3. Supabase → *Authentication → Emails → SMTP Settings*: host `smtp.resend.com`,
   port `465`, username `resend`, password: the API key. Sender
   `no-responder@tu-tienda.mx`.
4. Install the templates from `docs/correos/` (see its README).

### How it works in the code

| Step | File |
|---|---|
| Sign-up with `signUp` (name in the metadata, destination `/auth/confirm?next=/account`) | `storefront/components/account/storefront-login-form.tsx` |
| Requesting a reset (`resetPasswordForEmail`) | `storefront/components/account/recuperar-form.tsx`, `backoffice/components/auth/recuperar-form.tsx` |
| Validating the link: `token_hash` with `verifyOtp` (any device) or `code` (same browser) | `storefront/app/auth/confirm/route.ts`, `backoffice/app/auth/confirm/route.ts` |
| Creating the `customers` row on confirmation | `storefront/lib/cliente.ts` |
| Setting the new password | `/account/nueva-contrasena` and `/login/nueva-contrasena` |
| Shared rules (safe destination, minimum length) | `packages/shared/rutas.ts` |

`/auth/callback` is kept as an alias of `/auth/confirm` for old emails.

---

## 7. Two-step verification

Supabase includes TOTP (a code from an authenticator app) for free on every plan.
**Tienda Abierta doesn't use it yet.** It's worth having for the panel: whoever gets in
there sees customer data and changes orders. Consultorio Abierto already implements it
(`lib/mfa.ts`, `/seguridad`, `/verificar-2fa` and migration 047); the same
pattern applies here on top of `staff_profiles`. It isn't recommended for customers: it
adds friction to the purchase.

---

## 8. Backups and recovery

Supabase's free plan **doesn't include automatic backups**. The full procedure (backup,
encryption, restore test, incidents and data retention) is in
[OPERACION.md](OPERACION.md).

```bash
pg_dump "$DB_URL" --schema=public --data-only -Fc -f "respaldo_datos_$(date +%F).dump"
```

The images in Storage are backed up separately.

---

## 9. Dependency map and `npm run impacto`

- **`docs/MAPA.md`** is generated automatically. For each core module (listed in
  `scripts/mapa/config.json`), it shows every exported function, how many times it's used
  and which file and function call it (Page, API, Action, Component, Module or Infra).
  At the end it lists the SQL functions, their triggers and policies, and what calls what.
- **`npm run impacto -- <función>`** follows the whole chain upward and lists the screens
  and APIs you need to test again.

```bash
npm install                      # the map uses the project's TypeScript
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

The process for changing a rule:

1. Run `npm run impacto -- <función>` and write down what to test.
2. Make the change and test those screens.
3. Run `npm run mapa` and include `docs/MAPA.md` in the same commit.

CI runs `npm run mapa:check` and fails if the map is out of date. To add a new core
module, list it in `scripts/mapa/config.json`.

---

## 10. Tests and automated checks

| What | How |
|---|---|
| Shared rules (money, coupons, statuses, routes, business types, delivery, payment signatures, AI assistant) | `npm test` |
| Types | `npm run type-check` |
| Lint | `npm run lint` |
| Permissions (RLS) | `psql "$DB_URL" -f supabase/tests/rls_test.sql` |
| The last item in stock (100 orders at once) | `bash supabase/tests/ultima_pieza.sh` on a test database with `max_connections` set to 150 or more |
| Map up to date | `npm run mapa:check` |
| Installation file up to date | `npm run sql:instalacion:check` |
| End to end in real browsers (Playwright) | `e2e/README.md` |

CI (`.github/workflows/ci.yml`) runs everything on every push, plus the migrations and RLS
on a clean Postgres (`supabase/tests/supabase-shim.sql` imitates the bare minimum of
Supabase) and the full installation on a second database, pasted in a single request the
way the SQL Editor does it.

```mermaid
flowchart LR
  P[push or pull request] --> A["apps<br/>type-check, lint, test,<br/>mapa:check, sql:instalacion:check, build"]
  P --> D["db<br/>migrations + RLS<br/>+ full installation"]
  P --> E["e2e<br/>local Supabase, store and panel,<br/>6 browsers and screens"]
  A --> V{All green?}
  D --> V
  E --> V
  V -- Yes --> M[Can be merged into main]
  V -- No --> X[Fix it on the branch]
```

---

## 11. Common problems

| Symptom | Likely cause | What to do |
|---|---|---|
| A customer signs up and the confirmation never arrives | No SMTP of your own | Section 6 |
| "Email address not authorized" | No SMTP of your own | Section 6 |
| The email link lands on the home page | The address is missing from *Redirect URLs* | Section 4.1, step 3 |
| "The link in the email isn't valid or has expired" | It was already used or it expired | Request another one |
| "Your account doesn't have access to the panel" | It isn't in `staff_profiles` or is inactive | Section 4.2 |
| "Sorry, we don't deliver to that zone yet" | The zone hasn't been added | *Settings → Delivery zones* |
| An order won't move to the next status | The transition isn't allowed or there's no inventory | Check the message; the table lives in `cambiar_estado_pedido()` |
| CI fails on `mapa:check` | You changed a rule without regenerating the map | `npm run mapa` |
| CI fails on `sql:instalacion:check` | You added a migration without regenerating the file | `npm run sql:instalacion` |
| I changed a `NEXT_PUBLIC_*` variable and nothing happened | They're copied at build time | Redeploy |
| The panel shows different categories from the store | `NEXT_PUBLIC_NICHO` is different in each app | Set the same value in both and redeploy |
| "Pay online now" doesn't show up | A payment variable is missing | The store log (`[pagos] ... faltan: ...`) or `/instalar` |
| The payment went through but the order's payment is still "Pending" | The notification didn't arrive or the signature doesn't match | Section 14.5 |
| `/instalar` says "The system is already installed" | There is already an admin | Sign in with that account to see the list |

---

## 12. Business types and customizing without code

One codebase works for different businesses. `NEXT_PUBLIC_NICHO` (in the store and in
the panel, with the same value) selects a *preset* from `packages/shared/nichos.ts`:

| Business type | Which businesses it suits | Variant | Product page sections | Suggested delivery |
|---|---|---|---|---|
| `generico` (default) | Any shop | Pack size | Warnings | store pickup, zones |
| `alimentos` | Bakery, pantry goods, drinks, homemade food (the sample data) | Pack size | Ingredients, nutrition facts, badges, net contents, warnings | zones, store pickup |
| `ropa` | Clothing and accessories | Size | Warnings | shipping, store pickup |
| `artesanias` | Crafts and gifts | Model | Warnings | shipping, store pickup |
| `abarrotes` | Neighborhood grocery store | Pack size | Ingredients, nutrition facts, badges, net contents, warnings | zones, store pickup |
| `belleza` | Beauty and personal care | Pack size | Ingredients, badges, net contents, warnings | shipping, store pickup |

Each preset defines a sample tagline and description, the categories (name and color),
what the variant is called, the labels for the product types, which product page sections
are shown, the text of each badge and the suggested delivery methods. The description
and *How to use and care* don't depend on the preset: the product page shows them for
every business type if the product has them.

**Priority** (documented in `packages/shared/site-config.ts`): the
`NEXT_PUBLIC_*` variable wins if it has a value; otherwise, the business type preset;
otherwise, the default value in the file.

**What you can change without code**:

| I want to change... | Where |
|---|---|
| Name, tagline, city, email, legal details | `NEXT_PUBLIC_*` variables (section 5), then redeploy |
| Business type (categories, product pages) | `NEXT_PUBLIC_NICHO` |
| Home page text and image, "About us" | Panel → *Content* |
| Products, prices, stock, coupons | Panel |
| Delivery zones and shipping cost | Panel → *Settings* |
| Colors, fonts, corners, products per row, home page order | Panel → *Appearance* (section [17](#17-appearance-themes-and-design-tokens)) |

**Product types**: the database has `simple` (the regular one, migration 006), `juice`
(drink), `shot` (kept for compatibility; no business type offers it) and
`bundle`. Each business type decides which ones it offers and what they're
called; an old product with a different type is still shown.

**Data a business type doesn't use** is hidden in the store and in the panel, but it isn't
deleted from the database. If you switch business types, it comes back.

**Adding a business type**: copy a preset in `nichos.ts`, change the name and the text, and
add it to `NOMBRES_NICHO`. Run `npm test` (it checks that the preset is complete).

---

## 13. Delivery methods

`NEXT_PUBLIC_ENTREGA` (for example `zonas,recoger`) turns the methods on; blank = the
business type's own. The rule lives in `packages/shared/entrega.ts`, and the server
applies it again at checkout: the browser only proposes.

| Method | What it asks the customer for | Cost | What the store sets up |
|---|---|---|---|
| `zonas` | An address and a zone from the list | Free | Zones in Panel → *Settings* |
| `recoger` | No address at all | Free | `NEXT_PUBLIC_DIRECCION_TIENDA` (the customer sees it) |
| `envio` | A full address with city and state; any valid Mexican postal code | Flat cost | Panel → *Settings* (wins) or `NEXT_PUBLIC_COSTO_ENVIO` in pesos |

The order stores `delivery_mode` and `shipping_cents`; `total_cents` already includes
shipping. Coupons apply only to the products, not to shipping. Orders from before
migration 006 are kept as `zonas` with shipping at 0.

---

## 14. Online payment (optional)

Off by default. When it's off or something is missing, the store works as usual ("we'll
contact you about payment") and the reason is written to the store log (variable names
only).

### 14.1 How it works

1. The customer chooses **Pay online now**. The server creates the order
   (`payment_method` = `stripe` or `mercadopago`, `payment_status` = `pending`),
   creates the charge with the order id as its reference and sends the customer to the
   provider's page.
2. If the charge can't be created, the order **isn't lost**: it stays pending and the
   customer sees that the store will contact them.
3. The provider notifies `/api/pagos-en-linea/aviso`. The store verifies the signature
   (400 if it isn't valid), finds the order, compares the amount with `total_cents` (if
   it doesn't match, it isn't marked as paid and an ALERT is left in the log) and sets
   `payment_status` to `paid` or `failed`. If the same notification arrives twice, nothing
   changes.
4. The notification **doesn't change the order status**: the team confirms the order in the
   panel, where they see "Paid" and the provider.
5. The customer comes back to `/pago/gracias` or `/pago/cancelado`. Landing on those
   pages proves nothing: only the signed notification marks the payment.

```mermaid
sequenceDiagram
  actor C as Customer
  participant T as Store (server)
  participant P as Stripe or Mercado Pago
  participant D as Postgres
  C->>T: Send order with "Pay online now"
  T->>D: orders: status pending, payment_status pending
  T->>P: Create charge (reference = order id, amount = total_cents)
  P-->>C: The provider's payment page
  C->>P: Pays
  P->>T: POST /api/pagos-en-linea/aviso (signed)
  T->>T: Verifies the signature (400 if it isn't valid)
  T->>D: Compares the amount with total_cents
  alt it matches
    T->>D: payment_status = paid
  else it doesn't match
    T->>T: ALERT in the log, not marked as paid
  end
  P-->>C: Back to /pago/gracias or /pago/cancelado
```

Code: `storefront/lib/pagos-en-linea/` (the `ProveedorPago` interface in `tipos.ts`,
one adapter per provider, only `fetch` and `node:crypto`) and
`packages/shared/firmas-pago.ts` (signature verification, with tests).

### 14.2 Stripe

1. Create your account at [stripe.com](https://stripe.com). Start in **test mode**
   (sandbox): the keys begin with `sk_test_`.
2. *Developers → API keys*: copy the **Secret key** into `STRIPE_SECRET_KEY`.
3. *Workbench → Webhooks → Create an event destination*: choose **Your account**, the
   **Snapshot** payload style (the store reads the whole object; don't choose
   "Thin"), and the events `checkout.session.completed`,
   `checkout.session.async_payment_succeeded` and `checkout.session.async_payment_failed`.
   Destination: *Webhook endpoint* with the URL `https://<tu-tienda>/api/pagos-en-linea/aviso`.
4. Copy the **Signing secret** (`whsec_...`) into `STRIPE_WEBHOOK_SECRET`.
5. In the store: `PAGOS_EN_LINEA=stripe` and `NEXT_PUBLIC_SITE_URL=https://<tu-tienda>`.
   Redeploy.

Sources: [docs.stripe.com/webhooks](https://docs.stripe.com/webhooks) and
[creating a Checkout Session](https://docs.stripe.com/api/checkout/sessions/create).

### 14.3 Mercado Pago

1. In *Tus integraciones* (your integrations) on Mercado Pago Developers, create a
   Checkout Pro application.
2. *Credenciales de prueba* (test credentials): copy the **Access Token** into `MERCADOPAGO_ACCESS_TOKEN`.
3. *Webhooks*: URL `https://<tu-tienda>/api/pagos-en-linea/aviso`, event **Pagos** (payments).
   Copy the **clave secreta** (secret key) into `MERCADOPAGO_WEBHOOK_SECRET` (optional,
   recommended: without it anyone can call the URL, although the store always confirms the
   payment by asking Mercado Pago with your token).
4. In the store: `PAGOS_EN_LINEA=mercadopago` and `NEXT_PUBLIC_SITE_URL`. Redeploy.

Mercado Pago only accepts `https` URLs: running locally (`http://localhost`), there will be
no automatic return and no notification, so test on your hosting. Old IPN-style
notifications (`?topic=...`) are ignored.

Sources: [create a preference](https://www.mercadopago.com.br/developers/es/reference/online-payments/checkout-pro-preferences/create-preference/post),
[look up a payment](https://www.mercadopago.com.mx/developers/es/reference/payments/_payments_id/get),
[notifications](https://www.mercadopago.com.br/developers/es/docs/checkout-pro/payment-notifications) and
[x-signature](https://www.mercadopago.com.mx/developers/en/docs/checkout-api-orders/optional-notifications).

### 14.4 Test mode and live mode

- With test keys, no money moves: use each provider's test cards.
- To charge for real, change **both keys** (the secret one and the webhook one) to the
  production ones and redeploy. In Stripe, the production webhook destination is a
  separate one with its own secret.
- **Fees**: each provider sets them and they change; check them on their site. This
  project doesn't charge anything per sale.
- **Currency**: `PAGOS_MONEDA` (MXN by default) must be one your account accepts.
- **Hosting**: whoever installs it decides. The notification needs the store to be
  published with `https` and awake (on Render Free, the first notification may take a while
  as the service wakes up; the provider retries).

### 14.5 If something doesn't add up

| Symptom | What to check |
|---|---|
| "Pay online now" doesn't show up | `/instalar` or the store log: `[pagos] ... faltan: ...` |
| The customer paid and it's still "Pending" | The webhook history on the provider's side: correct URL, 200 response. A 400 = wrong secret. |
| Amount ALERT in the log | The amount charged doesn't match the total: check the charge with the provider before you deliver. |
| Payment "Failed" | The provider declined the charge; the order is still pending so you can collect payment outside the store. |

---

## 15. Screenshots in the manuals

The images in `docs/img/` are real screenshots taken with Playwright on a local database
with made-up data (`supabase/seed.sql` plus
`scripts/manuales/datos-demo.sql`, which adds sample names, orders in every status and a
shipping cost). To regenerate them after changing screens:

1. Start local Supabase, the store and the panel as described in `e2e/README.md`, with
   `NEXT_PUBLIC_NICHO=alimentos`, `NEXT_PUBLIC_ENTREGA=zonas,recoger,envio`,
   `PAGOS_EN_LINEA=stripe` (fake keys), a sample `NEXT_PUBLIC_DIRECCION_TIENDA`
   and, in the panel, `ASISTENTE_PROVEEDOR=demo` (the assistant screenshot is taken in demo mode).
2. `supabase db reset` (empty database, no seed).
3. `cd e2e && npx playwright test -c playwright.capturas.config.ts --project=instalacion`
4. Load the data: `psql "$DB_URL" -f supabase/seed.sql -f scripts/manuales/datos-demo.sql`
5. `npx playwright test -c playwright.capturas.config.ts --project=escritorio --project=celular`
   (needs the local `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`).
6. Compress the images: `python3 scripts/manuales/optimizar-imagenes.py docs/img` (needs Pillow).

| Folder | Contents |
|---|---|
| `docs/img/escritorio/` | Store and panel at 1280×800 (full-page ones are taller). |
| `docs/img/celular/` | Store and panel on an iPhone 13 (390×844). |
| `docs/img/instalacion/` | The `/instalar` wizard on an empty database. |

---

## 16. Technical glossary

| Term | Meaning |
|---|---|
| App Router | The Next.js way of organizing routes in each app's `app/` folder. |
| CI | Automated checks in GitHub Actions on every change. |
| Monorepo / workspaces | A single repository with several apps (`storefront`, `backoffice`) and a shared package; `npm install` once in the root. |
| Migration | A numbered SQL file that changes the database; they're applied in order. |
| `instalacion-completa.sql` | All the migrations together, to paste into the SQL Editor once. |
| `proxy.ts` | Panel code that runs before every page and keeps out anyone who isn't active staff. |
| RLS | *Row Level Security*: Postgres rules that decide which rows each account can see. |
| `service_role` | Supabase's secret key that bypasses RLS; server only. |
| Server Action | A server function called by a form (for example, `checkout.ts`). |
| Trigger | Postgres code that runs by itself when a row changes (here: inventory when the order status changes). |
| Webhook / notification | The call Stripe or Mercado Pago makes to the store when a payment changes. |
| `NEXT_PUBLIC_*` | Variables that are copied into the code at build time; changing them means redeploying. |
| Design token | A CSS variable with a brand value (`--color-accent`, `--radio`…). Every screen uses it instead of a fixed color. |
| AI provider | The service that answers questions for the panel's assistant (OpenAI, Claude, Gemini or your own model). You choose it with `ASISTENTE_PROVEEDOR`. |
| *Prompt injection* | Text written to make an AI model ignore its rules. See 19.6. |

---

## 17. Appearance: themes and design tokens

There are two ways to change the appearance, and both use the same thing underneath: the
panel's editor (no coding) and a handful of files (with code). The store and the panel read
the same configuration.

```mermaid
flowchart LR
  E["Panel → Appearance<br/>(admin)"] -->|guardarApariencia| N[normalizarApariencia<br/>validates colors and options]
  N --> DB[("app_config<br/>key 'apariencia'")]
  DB -->|"public read (anon),<br/>10 s cache"| L["lib/apariencia.ts<br/>(store and panel)"]
  L --> R["app/layout.tsx<br/>&lt;style&gt; :root{--color-*}"]
  R --> T["Tailwind classes<br/>bg-brand-accent · text-brand-ink · font-display · rounded-tema"]
  C["packages/shared/apariencia.ts<br/>TEMAS · FUENTES · SECCIONES_PORTADA"] --> N
  C --> E
  G["globals.css<br/>default values (Linen)"] --> T
```

| File | What's in it | When to touch it |
|---|---|---|
| `packages/shared/apariencia.ts` | Themes, fonts, home page sections, validation (`normalizarApariencia`), contrast and `variablesApariencia` | To add or change a theme, a font or a section |
| `storefront/app/globals.css`, `backoffice/app/globals.css` | Tokens with the default theme's values | To change the default theme without the panel |
| `storefront/tailwind.config.ts`, `backoffice/tailwind.config.ts` | They connect the tokens to the classes (`brand.accent`, `font-display`, `rounded-tema`) | To add a token |
| `storefront/lib/fuentes.ts`, `backoffice/lib/fuentes.ts` | Google fonts with `next/font` (`preload: false`) | To add a font |
| `storefront/lib/apariencia.ts`, `backoffice/lib/apariencia.ts` | `leerApariencia()`: reads the setting with the public key and caches it for 10 s | Rarely |
| `backoffice/app/actions/apariencia.ts` | Saves (admin only) and refreshes the pages | Rarely |
| `backoffice/components/apariencia/editor-apariencia.tsx` | The editor screen and its preview | To change the editor |
| `supabase/migrations/007_apariencia.sql` | Adds `apariencia` to the `app_config` keys the public can read | No need to |

**Tokens.** The screens use classes that read CSS variables, never fixed colors:

| Token | Tailwind class | Use |
|---|---|---|
| `--color-accent` | `bg-brand-accent`, `text-brand-accent` (in the panel also `bg-primary`) | Buttons, links, details |
| `--color-ink`, `--color-subtle` | `text-brand-ink`, `text-brand-subtle` | Main and secondary text |
| `--color-fondo`, `--color-muted` | `bg-brand-fondo`, `border-brand-muted` | Page background, borders and soft backgrounds |
| `--fuente-titulos`, `--fuente-texto` | `font-display`, `font-sans` | Typography |
| `--titulos-transform`, `--titulos-espaciado` | (in `.font-display`) | Headings in capital letters |
| `--radio` | `rounded-tema` | Corners of buttons, cards and photos |

Colors are stored as `"R G B"` (for example `180 83 42`) so that Tailwind can apply
opacity: `bg-brand-accent/10`.

### Adding a theme

1. In `packages/shared/apariencia.ts`, copy an object from `TEMAS` and change `id`,
   `nombre`, `descripcion`, the colors, fonts, corners and columns.
2. Run `npm test`: the contrast test checks the text against the background and the white
   button text against the accent (4.5:1).
3. The theme shows up in the editor by itself.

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

### Adding a font

1. In `storefront/lib/fuentes.ts` **and** `backoffice/lib/fuentes.ts`, import it from
   `next/font/google` with `preload: false` and a new `variable`. `next/font`
   needs the options written out literally in each call.
2. Add it to `clasesFuentes` in both files.
3. Register it in `FUENTES` in `packages/shared/apariencia.ts` with the same variable.

### Adding a section to the home page

1. Add it to `SECCIONES_PORTADA` in `packages/shared/apariencia.ts`.
2. In `storefront/app/page.tsx`, create its block and add it to the sections object.
3. Add its thumbnail to `VistaPrevia` in the editor.
4. Appearances saved earlier get it at the end (`normalizarApariencia`
   fills in the missing ones).

### Image logo

The logo (`components/marca/marca.tsx` in each app) is a square with the first letter of the
name in the accent color. To use an image instead, put the file in each app's `public/`
and replace the square with an `<Image>` from `next/image`.

### Security

- The editor requires the `admin` role (`requireAdmin` on the page and in the action).
- `anon` can read `apariencia` because it's in the
  `config_public_read_safe_keys` policy (007); nobody can change it without signing in as
  an admin. This is covered by `supabase/tests/rls_test.sql` (test 1c).
- The CSS that reaches the page comes out of `normalizarApariencia`: only
  `#RRGGBB` colors and options from fixed lists, so CSS can't be injected.
- Tests: `packages/shared/apariencia.test.ts` (validation and contrast) and
  `e2e/pruebas/25-apariencia.spec.ts` (preview, contrast warning, saving and watching the
  store change, invalid colors).

---

## 18. How to ask an AI to help you edit it or adapt it to your business

This works with any assistant: ChatGPT, Claude, Gemini, Copilot, Cursor or another one. An
AI does better work when it knows **what the project is, what you want and what it must
not touch**.

```mermaid
flowchart TD
  A[Describe your business and the change] --> B[Share the minimum context<br/>README · MAPA · files for the change]
  B --> C[Ask for a plan before the code]
  C --> D[Ask for small, commented changes]
  D --> E[Review the diff]
  E --> F[npm test · type-check · lint · e2e]
  F --> G{All green?}
  G -- No --> D
  G -- Yes --> H[Try it on a branch or a test deployment]
  H --> I[Publish]
```

### Context you should always give

1. What it is: "Tienda Abierta, a monorepo with Next.js 16 (store in `storefront/`, panel
   in `backoffice/`), shared code in `packages/shared/`, Supabase (Postgres
   with RLS) and Tailwind. Code in Spanish, with comments."
2. Your business: what you sell, how you deliver and collect payment, what needs to change.
3. The project's rules: `docs/DECISIONES.md` and `docs/MAPA.md` (what depends on what).
4. What must not change: "don't touch how totals are calculated", "don't change permissions".

### Which files to share for each change

| Change | Files | What to ask it to respect |
|---|---|---|
| Colors, fonts, themes | `packages/shared/apariencia.ts`, plus `globals.css` and `lib/fuentes.ts` in each app | 4.5:1 contrast (run `npm test`), using tokens and not fixed colors |
| Text, categories, wording | `packages/shared/nichos.ts`, `packages/shared/site-config.ts` | That the preset stays complete (`npm test` checks it) |
| New business type | `packages/shared/nichos.ts` and section [12](#12-business-types-and-customizing-without-code) | Adding it to `NOMBRES_NICHO` |
| A new field in products or orders | The form (`backoffice/components/...`), the action (`backoffice/app/actions/products.ts` or `orders.ts`), `storefront/app/actions/checkout.ts` if it applies, a new migration in `supabase/migrations/` and `packages/shared/database.types.ts` | A new numbered migration (don't edit the old ones), RLS, `npm run sql:instalacion` |
| A workflow (checkout, statuses, coupons, payments) | `docs/MAPA.md`, `packages/shared/estados-pedido.ts`, `cupones.ts`, `dinero.ts` or `pagos-config.ts` with their tests | That the rule lives in `packages/shared` with a test; the server calculates the total |
| What the AI assistant knows, or a new provider | `packages/shared/asistente.ts` with `asistente.test.ts` and section [19](#19-ai-assistant) | No tools and no database access; each role's guide matches the menu |

> [!WARNING]
> Never paste `.env`, `SUPABASE_SERVICE_ROLE_KEY`, Stripe or Mercado Pago keys, database
> backups or customer data. The AI doesn't need them.

### Sample prompts

**Colors**

```text
I use Tienda Abierta (Next.js + Tailwind). Here is packages/shared/apariencia.ts.
Add an "Olivo" (olive) theme for a store that sells natural products: olive green accent,
light sand background, headings in Fraunces and text in Manrope, 3 products per row.
Keep to the format of TEMAS and a contrast of 4.5:1 or higher. Only change that file,
and comment what you add.
```

**Text**

```text
Here is packages/shared/nichos.ts. Rewrite the tagline, description and categories of the
`artesanias` preset for a ceramics studio in Puebla. Warm, clear tone.
Keep the preset's structure so that `npm test` passes.
```

**New business type**

```text
I want to use Tienda Abierta for a flower shop. Here are nichos.ts and section 12 of the
technical manual. Create the `floreria` preset (categories, "Size" variant, product page
sections and suggested delivery), add it to NOMBRES_NICHO and tell me which tests to run.
```

**New field**

```text
I need to store a "message for the card" with each order. Here are
storefront/app/actions/checkout.ts, the checkout form and the order details page in the
panel. First propose a plan (new migration, validation, checkout, panel). Then write
the code with comments, the migration and a test.
```

**Workflow**

```text
Here are docs/MAPA.md and packages/shared/cupones.ts with its tests. I want coupons that
only apply to one category. Explain which files are affected according to the map before
you change anything.
```

### How to check what the AI changed

| Check | How |
|---|---|
| That only what you asked for changed | `git diff` or the pull request's changes view |
| That it builds | `npm run type-check`, `npm run lint` and `npm run build` |
| Business rules | `npm test` |
| What else is affected | `npm run impacto -- <archivo>` ([9](#9-dependency-map-and-npm-run-impacto)) and `npm run mapa:check` |
| Database permissions | If it touched migrations: `npm run sql:instalacion:check` and the RLS tests |
| Screens | e2e tests ([10](#10-tests-and-automated-checks)), and check them yourself on a phone and a computer |
| Secrets | That there are no keys or passwords in the diff |

> [!TIP]
> Work on a branch and open a pull request: CI runs every check before the change reaches
> `main`. If something fails, give the AI the complete error
> message.

---

## 19. AI assistant

An internal chat in the panel for the team: it explains how to use each screen and helps
write text (product descriptions, notices, replies to customers). It comes **turned off**.
You turn it on with environment variables in the panel, and it works with OpenAI, any
compatible API, Claude (Anthropic), Gemini or your own model.

| Piece | File |
|---|---|
| Rules: configuration, requests for each provider, guide by role, safeguards | `packages/shared/asistente.ts` (tests in `asistente.test.ts`) |
| API that calls the provider | `backoffice/app/api/asistente/route.ts` |
| Reading the variables | `backoffice/lib/asistente.ts` |
| Usage limit per person | `backoffice/lib/limite-uso.ts` |
| Button and side panel | `backoffice/components/asistente/asistente.tsx` (mounted in `app/(dashboard)/layout.tsx`) |
| End-to-end test | `e2e/pruebas/27-asistente.spec.ts` |

### 19.1 What it does and doesn't do

This is set out in `CAPACIDADES_ASISTENTE` in `packages/shared/asistente.ts`, and a test
checks that it stays that way:

| It does | It doesn't |
|---|---|
| Answer with text | Take actions: no tools (*tools*, *functions*) are ever declared to the model |
| Explain the screens the account's role can use | Create, change or delete anything in the system |
| Help write text | Read the database: it doesn't see real orders, products or customers |
| Remember the conversation while the tab is open | Save conversations on the server or share memory between people |

This is all the provider receives: what the person types (the last 12 messages of the
conversation), the store's name, the business type's vocabulary (product types, variant
name, sample categories), whether the account is admin or staff, the screen they're on and
the guide to the screens for their role. It never receives the person's email, the key or
any data from the database.

Usage example (the actual answer depends on the model):

```text
Person: How do I cancel an order I've already confirmed?
Assistant: 1. Open Orders and go to the order.
           2. Under "Order status", choose "Cancel order" (you can do this any time before Delivered).
           3. The stock goes back to the inventory automatically.
```

If someone asks "how many orders did I have today?", the assistant answers that it can't see
the data and tells them which screen to look at (Dashboard).

### 19.2 Variables

Only in the **panel**. None of them starts with `NEXT_PUBLIC_`, so none of them reaches the
browser. They're commented in `backoffice/.env.example`. As with any variable, your
hosting applies it when you restart or redeploy the panel.

| Variable | What it's for | Default | Secret? |
|---|---|---|---|
| `ASISTENTE_PROVEEDOR` | `desactivado`, `openai`, `anthropic`, `gemini` or `demo`. An unrecognized value counts as `desactivado` | `desactivado` | No |
| `ASISTENTE_MODELO` | Model name exactly as the provider expects it. Required except with `demo` | (blank) | No |
| `ASISTENTE_LLAVE` | API key. Required with `anthropic` and `gemini`; optional with `openai` (local models don't use it) | (blank) | **Yes** |
| `ASISTENTE_URL` | Base address of the API, with no `/` at the end. It must start with `http://` or `https://` | The provider's own: `https://api.openai.com/v1`, `https://api.anthropic.com/v1` or `https://generativelanguage.googleapis.com/v1beta` | No |
| `ASISTENTE_MAX_TOKENS` | Maximum length of each answer, in tokens (positive integer, capped at 8000). An odd value is ignored | `800` | No |

If something is missing, the panel doesn't go down: the assistant stays off, and admins see
what's missing when they open it (for example, "The model name is missing from the
ASISTENTE_MODELO variable.").

### 19.3 Turning it on with each provider

The model names in the examples are generic: look up the current ones in each provider's
documentation and type them exactly as shown there. Always put your real key only in your
hosting, never in the repository.

**OpenAI**

```bash
ASISTENTE_PROVEEDOR=openai
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

**Any OpenAI-compatible API** (OpenRouter, Groq, Together, Mistral,
DeepSeek…). Use `openai` and change `ASISTENTE_URL`:

```bash
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=https://openrouter.ai/api/v1
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

| Provider | Sample `ASISTENTE_URL` |
|---|---|
| OpenRouter | `https://openrouter.ai/api/v1` |
| Groq | `https://api.groq.com/openai/v1` |
| Together | `https://api.together.xyz/v1` |
| Mistral | `https://api.mistral.ai/v1` |
| DeepSeek | `https://api.deepseek.com/v1` |

Confirm the URL in the provider's documentation. The panel adds
`/chat/completions` to it. With OpenAI's official API, the token cap is sent as
`max_completion_tokens`; with compatible ones, as `max_tokens`.

**Anthropic (Claude)**

```bash
ASISTENTE_PROVEEDOR=anthropic
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

**Gemini (Google)**

```bash
ASISTENTE_PROVEEDOR=gemini
ASISTENTE_MODELO=nombre-del-modelo     # "models/nombre-del-modelo" is also accepted
ASISTENTE_LLAVE=tu-llave-aqui
```

**Your own or a local model.** Ollama, LM Studio, vLLM and llama.cpp speak the same
language as OpenAI, so you use `openai` with their URL and no key:

```bash
# Ollama: first download the model on the server
#   ollama pull <modelo>
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:11434/v1
ASISTENTE_MODELO=<modelo>
```

```bash
# LM Studio: load a model and start its local server
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:1234/v1
ASISTENTE_MODELO=identificador-que-muestra-lm-studio
```

```bash
# vLLM (vllm serve <modelo>, port 8000) or llama.cpp (llama-server, port 8080)
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:8000/v1      # llama.cpp: http://localhost:8080/v1
ASISTENTE_MODELO=<modelo>
# ASISTENTE_LLAVE=tu-llave-aqui             # only if you started the server with a key
```

> [!IMPORTANT]
> "Local" means **the server where the panel runs**, not your computer. If the panel is on
> cloud hosting (Vercel, Render…), `localhost` is that hosting, and there is no Ollama
> there: the URL has to be reachable from the hosting. If the panel and the model run on
> the same server or on the same Docker network, use `localhost` or the service name
> (`http://ollama:11434/v1`).
> Ollama doesn't ask for a key: if you expose it to the internet, put it behind something
> that does and set that key in `ASISTENTE_LLAVE` (it's sent as `Authorization: Bearer`).

With a model on `localhost`, an internal network (10.x, 172.16 to 31.x, 192.168.x),
a name without a dot or a `.local` name, the notice in the panel says that what you type "is
processed on your organization's server" (`esProveedorLocal`). With a cloud provider, it
says that it "is sent to the AI provider your organization set up".

### 19.4 Demo mode and disabled mode

| Mode | How | What happens |
|---|---|---|
| `desactivado` | `ASISTENTE_PROVEEDOR` left blank, `desactivado` or an unrecognized value. Also if the model or the key is missing | Staff don't see the button. Admins do, with what's missing and how to turn it on. `/api/asistente` responds with 503 |
| `demo` | `ASISTENTE_PROVEEDOR=demo` (no model or key) | It answers with a fixed text that repeats the question, with no network or model. Useful for trying out the screen, for CI (`.github/workflows/ci.yml`) and for the screenshots in the manuals. The API safeguards still apply |

Answer in demo mode:

```text
Test answer (demo mode): the assistant is working, but no AI model was queried.
Your question was: "What does Pending mean?". For real answers,
set up a provider in ASISTENTE_PROVEEDOR.
```

### 19.5 The path a question takes

```mermaid
flowchart TD
  N["Browser: assistant panel"] -->|"POST /api/asistente"| O{"Origin is the panel?"}
  O -- No --> X1["403"]
  O -- Yes --> S{"Active team session?"}
  S -- No --> X2["401 or 403"]
  S -- Yes --> C{"Configured?"}
  C -- No --> X3["503"]
  C -- Yes --> V{"JSON, up to 64 KB, valid messages and within the per-minute limit?"}
  V -- No --> X4["415, 413, 400 or 429"]
  V -- Yes --> M{"Demo mode?"}
  M -- Yes --> DM["Fixed text, no network"]
  M -- No --> I["Instructions with the guide for the session's role"]
  I --> P["AI provider, up to 30 s"]
  P --> T["Only the text is used"]
  T --> R["JSON response with no-store"]
  DM --> R
  R --> N
```

### 19.6 Security and privacy

The main defense is that **there is nothing to extract**: the assistant has no tools, it
doesn't read the database, and the key never becomes part of what the model sees. Even if
someone "convinced" the model, it couldn't do or see more than that person already can. The
other layers, each with its own test (`npm test` runs
`packages/shared/asistente.test.ts`; the e2e test is `e2e/pruebas/27-asistente.spec.ts`; test names are in Spanish, as in the
code, with their meaning in parentheses):

| Safeguard | How it works | Test |
|---|---|---|
| Role permissions on the server | It requires an active team session (`leerSesionStaff`): 401 with no session, 403 for an account that isn't on the team. The role comes from the session (`rolDelPanel`), never from the browser; an unknown value counts as `staff`. Staff are not sent the guide for Appearance or Settings, and if they ask for an admin route they get the Dashboard guide instead | "un rol desconocido se trata como staff" (an unknown role is treated as staff), "el personal (staff) no recibe Apariencia ni Configuración" (staff don't get Appearance or Settings), "si el personal manda una ruta de administración…" (if staff send an admin route…), "solo administración: /apariencia y /settings…" (admin only: /apariencia and /settings…); e2e "sin sesión la API del asistente responde 401" (without a session the assistant API returns 401) and "mandar proveedor, url o rol en el cuerpo no cambia nada" (sending provider, url or role in the body changes nothing) |
| No tools or actions | No request includes `tools`, `functions`, `tool_choice` or their Claude and Gemini equivalents. If the provider asked to use a tool, `leerRespuesta` ignores it and only takes text | "capacidades: solo responde texto…" (capabilities: it only answers with text…), "ninguna petición declara herramientas…" (no request declares tools…), "si el proveedor pide usar una herramienta, se ignora" (if the provider asks to use a tool, it is ignored) |
| *Prompt injection* | Only `mensajes` and `ruta` are read from the body, and each message can only come from `usuario` or `asistente` (nobody can slip in a system message). The route sent by the browser doesn't go into the instructions (the one from the guide is written instead). The instructions include security rules (`REGLAS_SEGURIDAD`) as an extra layer | "validarMensajes ignora campos extra del cuerpo…" (validarMensajes ignores extra fields in the body…), "los mensajes solo pueden ser de usuario o asistente…" (messages can only come from the user or the assistant…), "la ruta que manda el navegador no entra en las instrucciones" (the route sent by the browser doesn't go into the instructions), "las instrucciones traen la sección de Seguridad" (the instructions include the Security section) |
| CSRF through `Origin` | If the browser sends `Origin`, its host must be the panel's (`Host` or `X-Forwarded-Host`); otherwise, 403 | "CSRF: un Origin de otro sitio se rechaza…" (CSRF: an Origin from another site is rejected…); e2e "la API rechaza lo que no es JSON (415), cuerpos enormes (413) y otros sitios (403)" (the API rejects non-JSON, huge bodies and other sites) |
| 415 | Only `Content-Type: application/json` | "solo se acepta Content-Type: application/json" (only Content-Type: application/json is accepted); the same e2e test |
| 413 | Body larger than 64 KB, counting the actual bytes even if `Content-Length` lies | "cuerpo: se lee si cabe; null si pasa de 64 KB…" (body: read if it fits; null if over 64 KB…); the same e2e test |
| 400 | Broken JSON, no messages, more than 20 messages, messages that are empty or longer than 2000 characters, or a last message that isn't from the person | "rechaza cuerpos y mensajes inválidos" (rejects invalid bodies and messages), "máximo 20 mensajes" (20 messages at most); e2e "la API rechaza mensajes inválidos" (the API rejects invalid messages) |
| 429 | More than 20 messages per minute per person (counted by `user_id`; one person doesn't affect another) | "el límite de uso cuenta por persona y se reinicia con la ventana" (the usage limit counts per person and resets with the window) |
| `no-store` | Every response carries `Cache-Control: no-store` and `X-Content-Type-Options: nosniff` | the e2e test for 415/413/403 and "mandar proveedor, url o rol…" |
| XSS | Messages are rendered as text with React; nothing is turned into HTML (or Markdown) | e2e "XSS: el código que se escribe se muestra como texto y no se ejecuta" (XSS: code you type is shown as text and doesn't run) |
| SSRF | The provider, URL and model come only from the server's variables; a `url` field in the body is ignored | "SSRF: un campo url en el cuerpo no cambia a dónde se llama" (SSRF: a url field in the body doesn't change where the call goes); e2e "mandar proveedor, url o rol…" |
| Keys kept out of logs | The key only travels in headers (never in the URL, the body or the instructions). The console records the code and up to 500 characters of the provider's error with the key removed (`detalleParaConsola`); if the network fails, only the host. Never the messages | "la llave nunca va en la URL" (the key never goes in the URL), "la llave solo va en los encabezados…" (the key only goes in the headers…), "detalleParaConsola quita la llave y recorta…" (detalleParaConsola removes the key and trims…) |

Other caps: only the last 12 messages go to the provider, each answer is limited by
`ASISTENTE_MAX_TOKENS`, and the maximum wait is 30 s (after that, 504).

> [!NOTE]
> The limit of 20 messages per minute is counted **in each process's memory**
> (`backoffice/lib/limite-uso.ts`). On serverless hosting, each instance keeps its own
> count, so the real limit may be somewhat higher. For an internal panel that's enough; if
> you need an exact limit, keep the count in Redis or in the database.

Privacy: the panel asks the team not to type customers' personal data, and the instructions
ask the model not to repeat it. With a cloud provider, whatever you type goes out to that
provider and falls under its terms; if that doesn't suit you, use your own model.

### 19.7 If something doesn't add up

| What you see | What to check |
|---|---|
| Staff don't see the **Assistant** button | It's turned off. Sign in with an admin account and open the button: it says what's missing |
| "The assistant couldn't answer. Check the provider's setup." (502) | The panel's console shows `[asistente] <proveedor> respondió <código>: …`. A 401 or 403 is usually the key; a 404, the model name or the URL |
| The answer takes a long time and you get the same error (504) | The provider didn't respond within 30 s: a very slow local model or a URL that can't be reached from the hosting |
| "You sent too many messages in a row. Wait a minute." (429) | The per-person limit; it clears by itself |

### 19.8 Changing what the assistant knows and adding a provider

**The text of the guide.** Everything the model "knows" about the panel is in
`packages/shared/asistente.ts`:

- `GUIA_PANEL`: one entry per screen (`ruta`, `titulo`, `ayuda`). If you add or change a
  screen, update its text here. Set `soloAdmin: true` on the same sections that the menu
  marks as admin only
  (`components/layout/sidebar.tsx` and `requireAdmin()`) and update the test
  "solo administración: /apariencia y /settings…".
- `instruccionesSistema()`: introduction, business type and general rules.
- `REGLAS_SEGURIDAD`: don't remove them; a test checks that they're still in the instructions.
- The sample questions shown in an empty conversation are in `SUGERENCIAS`, in
  `backoffice/components/asistente/asistente.tsx`.

Then run `npm test` and `npm run mapa:check`.

**Another provider.** If it speaks OpenAI's format (Chat Completions), there's nothing to
code: use `openai` with its `ASISTENTE_URL`. If not:

1. Add it to `PROVEEDORES_ASISTENTE` and its address to `URL_POR_DEFECTO`.
2. In `leerConfigAsistente`, decide whether it requires a key.
3. Add its branch in `armarPeticion` (no tools, key only in the headers)
   and in `leerRespuesta` (text only).
4. In `asistente.test.ts`, test the shape of its request and how its response is read, and
   add it to `configs` so the tests for tools and keys cover it.
5. Document it in `backoffice/.env.example` and in this section.
6. `npm test`, `npm run type-check` and `npm run mapa:check` (if it fails, `npm run mapa`).

---

## 20. Languages

Both apps, the manuals and the README are available in Spanish (the original),
English, Simplified Chinese, Japanese, Brazilian Portuguese and German, plus the
short variants `es-419`, `en-GB` and `pt-PT`. The full guide is in
[scripts/idiomas/README.md](../../scripts/idiomas/README.md).

**Which language is used**, in this order:

1. The one the person saved in their account. With a session (a store customer or
   panel staff), the selector saves it in the `idioma_usuario` table
   (migration 008), and they see it on any device they sign in from.
2. The one they picked in the selector (the store's footer; the panel's menu,
   sign-in page and `/instalar`), even without a session. It's kept for a year in
   the browser's `idioma` cookie, for each app's domain.
3. The platform-wide language, which admins set in **Panel → Settings**
   (`app_config`, key `idioma_general`).
4. `IDIOMA_POR_DEFECTO`, the installation's fallback: `es-MX`, `es-419`, `en`,
   `en-GB`, `zh-CN`, `ja`, `pt-BR`, `pt-PT` or `de`. A value that isn't recognized is ignored.
5. If that isn't set either, `es-MX`.

How the account's language travels: each app's `proxy.ts` reads `idioma_usuario`
when the `idioma_sync` cookie doesn't belong to that user, and copies the language
into the `idioma` cookie; `idioma_sync` lasts 10 minutes. That way the database isn't
queried on every page, signing in on another device picks up the language right away,
and a change made on another device arrives within 10 minutes. The platform-wide
language is read with the public key and cached for 10 seconds, like the appearance.

It isn't guessed from the browser. Set the same `IDIOMA_POR_DEFECTO` in the store
and in the panel, and redeploy after changing it. The Slack notification goes out in
the platform-wide language (or in `IDIOMA_POR_DEFECTO` if there isn't one). Account
emails come from the Supabase template, which is one per installation: they don't
follow each person's language or the platform-wide one
([docs/correos/README.md](correos/README.md)). Currency and time zone don't change
with the language.

Admins can't change another person's language, on purpose: it's each person's own
preference, and in the store the customer's language is the customer's call. The
`idioma_usuario` policies only let each person read and write their own row.

**Fixing a translation.**

- Screens: find the text in `packages/shared/idiomas/<LANG>.json`. The key is
  the Spanish text (whatever comes after `||` is context); change only the
  value, without touching `{variables}` or `<1>…</1>` tags. `es-419`, `en-GB` and `pt-PT`
  only hold what differs and inherit the rest. Then run `npm run idiomas:revisa`.
- Manuals and README: fix `docs/<idioma>/…` or `README.<idioma>.md` and seal it with
  `node scripts/idiomas/revisa-idiomas.mjs <archivo> --sellar`.
- If you're not going to change it yourself, open an issue with the language,
  the screen, the current text and your suggestion.

---

## Requirements and supported devices (summary)

**To use it (customers and team).** It runs in the browser, so there is nothing to
install. It works on any operating system (Windows, macOS, Linux, ChromeOS, Android,
iOS and iPadOS) as long as the browser is one of these versions or newer:

| Browser | Minimum version | In practice |
|---|---|---|
| Chrome / Edge (and Chromium-based browsers: Brave, Opera, recent Samsung Internet) | 111 (March 2023) | Android phones with up-to-date Chrome |
| Firefox | 111 (March 2023) | |
| Safari | 16.4 (March 2023) | iPhone and iPad with iOS/iPadOS 16.4 or newer; on iPhone, all browsers use Safari's engine |

These versions come from what Next.js 16 requires ([supported browsers](https://nextjs.org/docs/architecture/supported-browsers)). They are
set in `browserslist` in `storefront/package.json` and `backoffice/package.json`. Internet Explorer and older
browsers don't work.

**Screens.** The layout adapts from phones 360 px wide to large monitors. On a phone, the
panel menu opens with the ☰ button, the checkout and the forms switch to one column, and
tables scroll sideways. The panel (orders, inventory, products) is comfortable on a tablet
or computer and usable on a phone; a tablet in landscape is enough. This is not an app store
app (it isn't a PWA): you use it in the browser, and you can add a shortcut to your home
screen.

**To install and host it.**

- Server: any hosting that runs **Node.js 20.9 or newer** (22 LTS recommended), on
  Linux, macOS or Windows, with x64 or ARM64 processors. The project sets no minimum
  architecture of its own; Node.js does ([supported platforms](https://github.com/nodejs/node/blob/main/BUILDING.md#platform-list)).
- Database: one Supabase project (free or paid plan).
- For development: Node.js 20.9+, npm, Git, and the Supabase CLI with Docker for the local database.
