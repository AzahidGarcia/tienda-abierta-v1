<!-- fuente: docs/DECISIONES.md f8e8a5874b48 -->
# Default decisions

[Español](../DECISIONES.md) · **English** · [简体中文](../zh-CN/DECISIONES.md) · [日本語](../ja/DECISIONES.md) · [Português](../pt-BR/DECISIONES.md) · [Deutsch](../de/DECISIONES.md)

How Tienda Abierta is configured when you install it, and why. You can change every
decision; this page tells you where.

| # | Decision | Default value | Where to change it |
|---|---|---|---|
| 1 | Online payment | Off | `PAGOS_EN_LINEA` in the store |
| 2 | Business type | `generico` | `NEXT_PUBLIC_NICHO` in both apps |
| 3 | Delivery | Whatever the business type suggests | `NEXT_PUBLIC_ENTREGA` |
| 4 | Nationwide shipping cost | 0 (free) if not set | Panel → Settings, or `NEXT_PUBLIC_COSTO_ENVIO` |
| 5 | First admin account | Only with `CLAVE_INSTALACION` | Panel variable |
| 6 | Branding without code | `NEXT_PUBLIC_*` variables | Each app's hosting |
| 7 | Database installation | A single SQL file | `supabase/instalacion-completa.sql` |
| 8 | Hosting | Chosen by whoever installs it | README, "Where to publish it" |
| 9 | Privacy notice | Template with a visible note | Legal details variables and a lawyer's review |
| 10 | Automatic backups | Off | The `RESPALDO_DB_URL` and `RESPALDO_CLAVE` secrets in GitHub ([OPERACION.md](OPERACION.md)) |
| 11 | Visual identity | Neutral, with the Linen theme | Panel → Appearance |

---

## 1. Online payment comes turned off

**Why**: taking payments online means opening an account with a provider, accepting its
fees and terms, and handling refunds. That decision belongs to the store owner, not to
the software. With online payment off, the store is fully functional: it takes the order
and lets you know so you can collect payment outside the store, which is how many small
businesses start.

**How it was designed so that turning it on is safe**:
- If a key is missing, the store doesn't go down: it carries on without online payment
  and writes it to the log (variable names only).
- For Stripe, the webhook secret is mandatory: without it there is no safe way to know
  that a payment is real. For Mercado Pago it's recommended, because the store always
  confirms the payment by querying its API with the token.
- The notification only marks an order "Paid" if the signature is valid and the amount is
  exactly the order total.
- The notification doesn't change the order status or the inventory: that still goes through
  `cambiar_estado_pedido()` from the panel, like any other order.
- If the charge can't be created, the order isn't deleted: it stays pending.
- Only `fetch` and `node:crypto`, no SDKs: fewer dependencies to maintain and the same
  pattern for adding another provider.

## 2. Generic business type by default

**Why**: the project started out as a store in a very specific line of business, but most
people who install it sell something else. With `generico`, the store doesn't mention
ingredients or badges until the owner chooses a business type that uses them.

- The food example lives on as the `alimentos` business type, and `seed.sql` includes a
  sample bakery and pantry shop for anyone who wants to see a full store locally.
- No columns were dropped: data that a business type doesn't use is hidden, not lost.
  Switching business types doesn't break anything.
- The `simple` product type was added without removing `shot`, `juice` or `bundle`
  (migration 006), so existing data doesn't break.

## 3. Delivery based on the business type

**Why**: a neighborhood shop delivers nearby; a clothing or crafts store ships parcels all
over the country. Each business type suggests the most common option, and
`NEXT_PUBLIC_ENTREGA` overrides it.

- `generico` suggests `recoger` and `zonas`: the simplest to run without signing up with a
  parcel carrier.
- The server validates the method, the address and the cost; the browser only proposes them.
- Nationwide shipping is a flat cost, not a quote from parcel carriers: that's what a small
  business can run without integrations. Quotes by weight or destination would be an
  extension.
- Coupons apply to products, not to shipping: that way the parcel cost doesn't depend on
  promotions.

## 4. The shipping cost lives in the panel and in a variable

**Why**: the owner wants to change the cost without redeploying (panel), but whoever
installs it wants it ready from day one (variable). The panel wins because it's the most
recent and deliberate change. Blank in both = free shipping.

## 5. The first admin account needs `CLAVE_INSTALACION`

**Why**: `/instalar` opens without signing in (there are no accounts yet). Without a key,
anyone who found the URL before the owner could take over the panel. With the key:

- Only someone with access to the hosting (where the variable is set) can create the
  first account.
- The comparison runs in constant time and there is a limit on attempts.
- As soon as an admin exists, the form disappears for good and the page stops showing
  details to anyone not signed in as an admin.
- We recommend deleting the variable afterward.

The rest of the team's accounts are still created from Supabase (technical manual,
4.2). Adding user management to the panel is left as a next step.

## 6. Branding is changed with `NEXT_PUBLIC_*` variables

**Why**: a business owner can fill in variables in their hosting's form, but can't edit a
TypeScript file. Priority: variable > business type preset > default value (documented in
`packages/shared/site-config.ts`).

- The cost: Next.js copies these variables at build time, so every change needs a new
  deployment. We chose this because it doesn't add database queries to every page. The
  text that changes often (home page) already lives in the panel
  (*Content*).
- Colors and fonts no longer belong here: you choose them in the panel (*Appearance*, see
  decision 11).

## 7. The database is installed with a single SQL file

**Why**: the Supabase CLI requires a terminal, Docker or `supabase link`. Anyone can paste
a file into the SQL Editor. The file is generated from the migrations (it isn't edited by
hand), and CI checks that it's up to date and that it runs in full on a new database, in a
single request like the SQL Editor does.

- The migrations are still the source of truth for developers
  (`supabase db push`).
- No migration uses a new enum value in the same file that creates it: Postgres doesn't
  allow that within a single transaction, and the SQL Editor runs everything together.

## 8. Whoever installs it chooses the hosting

**Why**: the terms of free plans change, and none of them is perfect for a store that
sells (see the README). The project includes a Vercel button, a `render.yaml` for Render
and instructions for Netlify, and it documents what each one says today with its source,
without recommending one over another.
`netlify.toml` isn't included because it doesn't work in a simple way for two apps in the
same repository.

## 9. The privacy notice is a template

**Why**: the legal text depends on what each business does with the data and which law
applies to it. The project provides a starting point (LFPDPPP, Mexico's data protection
law for private parties) with the business details in variables, shows a visible note until
they're filled in and mentions the payment provider when online payment is on. A lawyer
should always review it before you sell.

## 10. Automatic backups are off

**Why:** the backup contains your customers' personal data. The
`.github/workflows/respaldo.yml` workflow does nothing until you add its two secrets.
Once it's on, it encrypts each backup with a password only you know and keeps it for 7
days. Use it only in a private repository. Supabase Free doesn't make backups.


## 11. Its own visual identity and an appearance editor

The project grew out of a real store with its own brand. So that the open version doesn't
copy that identity, it was replaced with a neutral one: a light theme called "Linen", free
Google fonts, a logo made from the first letter of the name and a new sample catalog
(bakery and pantry). Each installation changes its look without coding in
**Panel → Appearance** (5 themes, 5 colors, 2 fonts, corners, products per row and home
page order).

- It's stored in `app_config` (the `apariencia` key), which already had a list of
  public keys; migration 007 adds this one.
- Values always go through `normalizarApariencia`: only `#RRGGBB` colors and fixed
  options ever reach the CSS.
- The store reads the appearance from a 10-second cache so it doesn't query the database
  on every visit.
