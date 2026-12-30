<!-- fuente: docs/manual-usuario.md 26125ff533ce -->
# User manual · Tienda Abierta

[Español](../manual-usuario.md) · **English** · [简体中文](../zh-CN/manual-usuario.md) · [日本語](../ja/manual-usuario.md) · [Português](../pt-BR/manual-usuario.md) · [Deutsch](../de/manual-usuario.md)

> The screenshots show the app in Spanish. If something reads oddly, open an issue with your correction.

A guide to running the store day to day, written for people who **don't code**.
Every task is laid out step by step, with real screenshots of the system running
on a computer and on a phone.

> [!NOTE]
> The screenshots use sample data with made-up names (Ana, Luis, Carmen…) and the
> **food and drinks** business type (a sample bakery and pantry shop). In your
> store, the name, the categories, some words (size, volume, model…) and
> the look will be different. You choose the look in the panel
> ([Appearance](#appearance-admins-only)). The features are the same.
> See [Adapt it to your business](#10-adapt-it-to-your-business-examples-by-type).

---

## Contents

1. [Before you start: how to read this manual](#1-before-you-start-how-to-read-this-manual)
2. [The store in one picture](#2-the-store-in-one-picture)
3. [Roles and permissions](#3-roles-and-permissions)
4. [Customers: shopping in the store](#4-customers-shopping-in-the-store)
5. [Customers: your account](#5-customers-your-account)
6. [Team: signing in to the panel](#6-team-signing-in-to-the-panel)
7. [Team: handling orders](#7-team-handling-orders)
8. [Team: products, inventory and coupons](#8-team-products-inventory-and-coupons)
9. [Team: customers, content, appearance and settings](#9-team-customers-content-appearance-and-settings) (includes the [AI assistant](#ai-assistant))
10. [Adapt it to your business: examples by type](#10-adapt-it-to-your-business-examples-by-type) (includes [how to ask an AI for help](#how-to-ask-an-ai-to-help-you-edit-it-or-adapt-it-to-your-business))
11. [Complete walkthroughs (usage examples)](#11-complete-walkthroughs-usage-examples)
12. [Store owner: install and customize without coding](#12-store-owner-install-and-customize-without-coding)
13. [Using it on a phone](#13-using-it-on-a-phone)
14. [Troubleshooting](#14-troubleshooting)
15. [Frequently asked questions](#15-frequently-asked-questions)
16. [Glossary](#16-glossary)
17. [Languages](#17-languages)

---

## 1. Before you start: how to read this manual

| If you are… | Read this first | Then |
|---|---|---|
| A customer | [4. Shopping](#4-customers-shopping-in-the-store) | [5. Your account](#5-customers-your-account) and [15. Questions](#15-frequently-asked-questions) |
| On the team that handles orders | [6. Signing in to the panel](#6-team-signing-in-to-the-panel) and [7. Orders](#7-team-handling-orders) | [11. Walkthroughs](#11-complete-walkthroughs-usage-examples) |
| An admin | [3. Roles](#3-roles-and-permissions) and [9. Settings](#9-team-customers-content-appearance-and-settings) | Everything else |
| The owner who is installing it | [12. Install without coding](#12-store-owner-install-and-customize-without-coding) | [10. Adapt it to your business](#10-adapt-it-to-your-business-examples-by-type) |

What the highlighted notes mean:

> [!TIP]
> A shortcut or a good habit.

> [!IMPORTANT]
> Something you shouldn't overlook.

> [!WARNING]
> Something that can cause a problem (money, inventory or privacy) if it's done wrong.

---

## 2. The store in one picture

Tienda Abierta has two parts, each with its own address: the **store** (anyone can
see it) and the **panel** (team only). The customer buys in the store. The order
then appears in the panel, where the team collects payment, prepares it and delivers it.

```mermaid
flowchart LR
  subgraph Tienda["Store (customers)"]
    T1[Home] --> T2[Products]
    T2 --> T3[Product page]
    T3 --> T4[Cart]
    T4 --> T5[Checkout]
    T6["My account: orders and profile"]
  end
  subgraph Pago["Online payment (optional)"]
    S[Stripe or Mercado Pago]
  end
  subgraph Panel["Panel (team)"]
    P1[Dashboard]
    P2[Orders]
    P3[Products and inventory]
    P4[Coupons and customers]
    P5[Content and settings]
  end
  T5 -- "new order" --> P2
  T5 -. "if they chose to pay online" .-> S
  S -. "notification: paid" .-> P2
  P2 -- "confirming deducts inventory" --> P3
  P3 -- "stock and prices" --> T2
  P5 -- "text, zones and shipping" --> T5
```

### Screen map

| Store | My account (customers) | Panel (team) |
|---|---|---|
| Home | Sign in or create an account | Dashboard |
| Products and categories | Reset password | Orders and order details |
| Product page | Account home | Products (new and edit) |
| Cart | My orders and order details | Inventory |
| Checkout | My profile | Coupons |
| Payment: thank you / not completed | My subscriptions (reserved) | Customers |
| Privacy notice | | Content · Appearance · Settings · Installation |

---

## 3. Roles and permissions

| Role | Where they sign in | What it's for |
|---|---|---|
| Guest customer | Store | Buy without creating an account. |
| Customer with an account | Store → **My account** | Buy, see their history, cancel a pending order, edit their profile. |
| Staff | Panel | Handle orders and keep the catalog up to date. |
| Admin | Panel | Everything staff can do, plus **Appearance** and **Settings**. |

### Permissions table

| Action | Guest | Customer with an account | Staff | Admin |
|---|:-:|:-:|:-:|:-:|
| Browse the catalog and buy | ✓ | ✓ | | |
| Use a coupon | ✓ | ✓ | | |
| See their order history | | ✓ | | |
| Cancel their own pending order | | ✓ | | |
| View orders and move them forward | | | ✓ | ✓ |
| Create and edit products | | | ✓ | ✓ |
| Adjust inventory | | | ✓ | ✓ |
| Create and edit coupons | | | ✓ | ✓ |
| View customers | | | ✓ | ✓ |
| Edit the home page text | | | ✓ | ✓ |
| Appearance: colors, fonts and home page | | | | ✓ |
| Settings: zones, shipping and other options | | | | ✓ |
| Use the AI assistant (if it's turned on) | | | ✓ | ✓ |
| Mark an order as **Paid** | | | | |

> [!IMPORTANT]
> Nobody marks a payment as **Paid** by hand. Only the notification from the online
> payment provider (Stripe or Mercado Pago) can do that, and only if the amount
> charged matches the total. If you collect payment outside the store (bank transfer,
> cash), just confirm the order and you're done.

An admin sets up the team's accounts. The first one is created at `/instalar`
(section 12). For the rest, see *First panel account* in the technical manual.

---

## 4. Customers: shopping in the store

### The buying process

```mermaid
flowchart TD
  A[Visits the store] --> B[Chooses products]
  B --> C[Add to cart]
  C --> D{"Anything else?"}
  D -- Yes --> B
  D -- No --> E[Go to checkout]
  E --> F[Contact details]
  F --> G{"How will they get it?"}
  G -- Local delivery --> G1[Address in a delivery zone]
  G -- Pickup --> G2[Sees the store address]
  G -- Nationwide shipping --> G3["Full address; shipping is added"]
  G1 --> H[Optional coupon]
  G2 --> H
  G3 --> H
  H --> I{"How will they pay?"}
  I -- Pay online now --> J[Stripe or Mercado Pago payment page]
  I -- We'll contact you --> K["Order received; the store writes to them"]
  J --> L["Back to the store; payment is confirmed in seconds"]
```

### 4.1 Browse the catalog

The home page introduces the store and takes you to **See products** or **See categories**.

![Store home page on a computer](../img/escritorio/tienda-inicio.png)

In **Products** you can filter by type (food, drinks and bundles in this example), and
**Categories** shows you each group. A **Low stock** label on a card means there are
only a few left.

![Product catalog](../img/escritorio/tienda-catalogo.png)

### 4.2 The product page

It shows the price, pack size and description and, depending on the type of business,
ingredients, badges or nutrition facts. Choose the quantity with **−** and **+**, then
tap **Add to cart**.

![A product page](../img/escritorio/tienda-ficha.png)

### 4.3 The cart

When you add something, the cart opens by itself on the right. There you can change
quantities, remove products and see the subtotal. **Go to checkout** takes you to
payment, and **Keep shopping** closes the cart. The cart icon at the top right opens
it again.

![Open cart](../img/escritorio/tienda-carrito.png)

> [!TIP]
> The cart is saved in your browser. If you close the tab and come back later on the
> same device, your products will still be there.

### 4.4 Checkout step by step

**Step 1. Contact details.** Full name, email and a 10-digit phone number.
Your order summary is on the right.

![Empty checkout](../img/escritorio/checkout-1-vacio.png)

**Step 2. How you want to get your order.** The store decides which of these three
options it offers:

| Option | What it asks for | Cost | When it makes sense |
|---|---|---|---|
| **Local delivery** | Street, number, **delivery zone** and postal code | Free | You live in one of the zones the store serves |
| **Store pickup** | Nothing else; it shows you the address | Free | You'd rather stop by for your order |
| **Nationwide shipping** | Full address with city and state | Set by the store ($150 in this example) | You're in another city |

| Local delivery | Nationwide shipping | Store pickup |
|---|---|---|
| ![Local delivery](../img/escritorio/checkout-2-domicilio.png) | ![Nationwide shipping](../img/escritorio/checkout-3-envio.png) | ![Store pickup](../img/escritorio/checkout-4-recoger.png) |

> [!NOTE]
> If your neighborhood isn't listed under **Delivery zone**, the store doesn't deliver
> there yet. Choose pickup or shipping, or write to the store.

**Step 3. Coupon (optional).** Type the code and tap **Apply**. You'll see the
discount before you pay. The coupon applies to the products, not to shipping.

![Coupon applied](../img/escritorio/checkout-5-cupon.png)

**Step 4. How you'd like to pay.**

| Pay online now | We'll contact you about payment |
|---|---|
| ![Paying online](../img/escritorio/checkout-6-pago-en-linea.png) | ![Choosing SPEI](../img/escritorio/checkout-7-te-contactamos.png) |
| Only appears if the store has turned it on. The button says **Go to payment** and takes you to the secure Stripe or Mercado Pago page. Your card details never go through the store. | You choose PayPal, SPEI (Mexican bank transfer) or OXXO (cash, paid at OXXO convenience stores). The button says **Send order**: nothing is charged at that point, and the store contacts you. |

You can also leave **Additional notes** (for example, "ring the bell twice").

**Step 5. Order received.** You'll see your order number. Keep it: the store will ask
for it if you have a question about your order.

![Order received](../img/escritorio/checkout-8-recibido.png)

If you chose to pay online, you'll come back to one of these two pages when you finish:

| Payment completed | Payment not completed |
|---|---|
| ![Thank you for your purchase](../img/escritorio/pago-gracias.png) | ![The payment wasn't completed](../img/escritorio/pago-cancelado.png) |
| The payment is confirmed within a few seconds and shows up in **My orders**. | Your order **was** recorded, with no charge. The store will contact you to complete it. |

> [!IMPORTANT]
> Prices, stock and the coupon are recalculated when you send the order. If something
> changed while you were shopping (a product sold out, the coupon expired), the store
> lets you know and doesn't leave a half-finished order behind.

---

## 5. Customers: your account

Having an account is optional. It lets you see your orders and saves you from typing
your details again. Go to **My account** at the bottom of any page.

| Sign in | Create account | Forgot my password |
|---|---|---|
| ![Sign in](../img/escritorio/cuenta-login.png) | ![Create account](../img/escritorio/cuenta-crear.png) | ![Reset password](../img/escritorio/cuenta-recuperar.png) |

### Create an account

1. **Create account**: your name, email and a password of 8 characters or more.
2. You'll get an email to **confirm your account**. Open the link (it works even if you
   open it on another device). You can't sign in until you confirm.

### I forgot my password

1. On **Sign in**, tap **Forgot your password?**
2. Type your email and tap **Send link**. If there is an account, you'll get an email.
3. Open it and set your new password. The link works once and expires soon.

### What you see in My account

![My account home](../img/escritorio/cuenta-inicio.png)

- **Recent orders** with their status.
- **See all my orders**: your full history, with products, total and payment method.
- **Edit profile**: name and phone number (the email can't be changed).

| My orders | Order details | My profile |
|---|---|---|
| ![Order history](../img/escritorio/cuenta-pedidos.png) | ![Details of an order](../img/escritorio/cuenta-pedido-detalle.png) | ![My profile](../img/escritorio/cuenta-perfil.png) |

The details page shows a progress bar (Received → Confirmed → In prep. →
Ready → Delivered), the products, the discount, shipping, the address and the
payment status.

### Order statuses

```mermaid
stateDiagram-v2
  [*] --> Pending: the customer sends the order
  Pending --> Confirmed: the store accepts it and deducts inventory
  Pending --> Canceled: the customer or the store cancels
  Confirmed --> Preparing
  Preparing --> Ready
  Ready --> Delivered
  Confirmed --> Canceled: inventory is returned
  Preparing --> Canceled: inventory is returned
  Ready --> Canceled: inventory is returned
  Delivered --> [*]
  Canceled --> [*]
```

| Status | What it means for the customer |
|---|---|
| Pending | The store has received it. If you didn't pay online, they'll contact you about payment. You can still cancel it yourself. |
| Confirmed | The payment has been received or agreed on. You can no longer cancel it from your account: write to the store. |
| Preparing | They're preparing it. |
| Order ready | Ready to go out or for you to pick up. |
| Delivered | You've received it. |
| Canceled | It was canceled and you won't be charged. |

The **privacy notice** (linked at the bottom of the store) says what data is kept and
how to ask for it to be corrected or deleted.

---

## 6. Team: signing in to the panel

1. Open the **panel** address (it's different from the store's).
2. Type your email and password and tap **Sign in to the panel**.
3. Only accounts set up as team members can get in. Anyone else sees "Your account
   doesn't have access to the panel".

| Signing in to the panel | Resetting your password |
|---|---|
| ![Signing in to the panel](../img/escritorio/panel-login.png) | ![Resetting the panel password](../img/escritorio/panel-recuperar.png) |

The **First time here? Check the installation** link takes you to `/instalar`, the
checklist that makes sure everything is ready (section 12).

### The dashboard

This is the first thing you see when you sign in: today's orders, today's revenue,
pending orders and low stock alerts, along with recent orders and the products that
are about to run out. The menu on the left takes you to each section.

![Dashboard](../img/escritorio/panel-inicio.png)

---

## 7. Team: handling orders

### 7.1 The order list

**Orders** shows everything that has come in. Filter by status at the top (Pending,
Confirmed, Preparing…). Each row has the number, customer, date, status, payment,
total and a **View** link that opens the details. Some columns are hidden on narrow screens.

![Order list](../img/escritorio/panel-pedidos.png)

### 7.2 Order details

![Order details in the panel](../img/escritorio/panel-pedido-detalle.png)

| Section | What it tells you |
|---|---|
| **Customer** | Name, email and phone number so you can get in touch. |
| **Payment** | Payment status (Pending, Paid or Failed), payment method and, if it was online, the provider's charge number. |
| **Delivery** | Local delivery, pickup or shipping, and its cost. |
| **Delivery address** | Street, neighborhood, city, postal code and directions. |
| **Products** | What they ordered, subtotal, coupon used, shipping and total. |
| **Status** (top right) | The list you use to move the order forward. |

### 7.3 Payment status

| Payment status | What it means | What you do |
|---|---|---|
| Pending | There is no confirmed online payment. | Contact the customer to collect payment (bank transfer, cash, payment link). |
| **Paid** | The provider confirmed a charge for the exact total. | Confirm the order and prepare it. |
| Failed | The provider declined the charge. | Contact the customer; you can collect payment outside the store. |

### 7.4 Moving an order forward

Open the order and change the **Status** list. The panel only offers the steps that
are allowed, and the database checks every change, so nobody can skip a step or reopen
a delivered order.

| From | You can move it to | What happens to inventory |
|---|---|---|
| Pending | Confirmed or Canceled | It's deducted when you confirm. |
| Confirmed | Preparing or Canceled | If you cancel, it goes back automatically. |
| Preparing | Order ready or Canceled | If you cancel, it goes back automatically. |
| Order ready | Delivered or Canceled | If you cancel, it goes back automatically. |
| Delivered or Canceled | (end) | |

> [!WARNING]
> Only confirm an order once the payment has been received or agreed on: confirming
> deducts stock. If there isn't enough inventory, the database won't let you confirm
> and lets you know.

If the store has set up Slack, every new order also shows up as a message in a channel.

---

## 8. Team: products, inventory and coupons

### 8.1 Products

**Products** lists the catalog with each item's type, base price, stock and whether
it's active, plus a link to edit it.

![Product list](../img/escritorio/panel-productos.png)

**Add product** opens the form. The fields adapt to your type of business: a food
store sees ingredients, nutrition facts and badges, while a clothing store sees sizes
and no ingredients.

| New product | Edit product |
|---|---|
| ![New product form](../img/escritorio/panel-producto-nuevo.png) | ![Editing a product](../img/escritorio/panel-producto-editar.png) |

| Field | What it's for | Example |
|---|---|---|
| Name | What the customer sees | Sourdough bread |
| Category | Groups products in the store | Bakery |
| Type | Product, drink, bundle… depending on your business | Food |
| Tagline | Short line under the name | Slow-fermented loaf |
| Long description | Text on the product page | Crisp crust and a soft crumb… |
| Color | Accent color on cards and the product page | Amber |
| Variant and price | Size, volume, pack size or model, with its price | 800 g loaf · $85 |
| *Slug* | The product's part of the web address | `pan-masa-madre` |

> [!TIP]
> To hide a product without deleting it, deactivate it. Its past orders stay as they
> were.

### 8.2 Inventory

Stock for each product, along with its alert threshold. Anything about to run out is
shown in orange.

![Inventory](../img/escritorio/panel-inventario.png)

**Adjust** opens a window where you add or subtract units:

![Adjusting inventory](../img/escritorio/panel-inventario-ajustar.png)

1. Use **−** and **+** (or type the amount): positive adds, negative subtracts.
2. **Alert me when fewer than this are left**: the "low stock" threshold.
3. **Hide automatically when sold out**: the product disappears from the store when it
   reaches zero.
4. **Internal note**: why it changed (shrinkage, new production). It's kept on record.
5. **Save changes**.

### 8.3 Coupons

| Coupon list | New coupon |
|---|---|
| ![Coupons](../img/escritorio/panel-cupones.png) | ![New coupon](../img/escritorio/panel-cupon-nuevo.png) |

| Field | Example | Note |
|---|---|---|
| Code | `VERANO25` | Saved in capital letters. |
| Type and value | 10% percentage or $50 fixed amount | |
| Minimum order | $200 | Blank = no minimum. |
| Maximum uses | 100 | Blank = unlimited. |
| Expiration date | 12/31 | Blank = never expires. |
| Coupon active | ✓ | Turn it off to pause the coupon without deleting it. |

The store checks the dates, uses and minimum with the same rule in the checkout
preview and when it charges.

---

## 9. Team: customers, content, appearance and settings

### Customers

A list of customers who have an account: email, phone number, number of orders and how
long they've been customers. Guests don't appear here; their details are in each order.

![Customers](../img/escritorio/panel-clientes.png)

### Content

Text and images for the home page and "About us", without touching any code. Each field
has its own **Save** button.

![Store content](../img/escritorio/panel-contenido.png)

### Appearance (admins only)

This is where you decide how the store looks, without coding: colors, fonts, corners,
products per row and the order of the home page sections. The panel uses the same
accent color and the same fonts.

![Appearance editor with a theme selected and its preview](../img/escritorio/apariencia-1-tema.png)

You make your choices on the left and see a **preview** of the store on the right.
Nothing changes for your customers until you save.

```mermaid
flowchart LR
  A[Choose a theme] --> B[Adjust colors and fonts]
  B --> C[Shape and products per row]
  C --> D[Arrange the home page]
  D --> E{Happy with the preview?}
  E -- No --> F[Undo changes]
  F --> A
  E -- Yes --> G[Save changes]
  G --> H[The store updates within a few seconds]
```

**Step by step**

1. In the panel menu, go to **Appearance**.
2. **Theme**: tap one to use as your starting point (colors, fonts and corners).
3. **Colors**: tap the square to pick one, or type the code (for example
   `#B4532A`). There are five: accent (buttons and links), text, background, borders
   and secondary text.
4. **Typography**: heading font and body font, each with a sample. Optional:
   headings in capital letters.
5. **Shape and catalog**: square, soft or round corners, and how many products per row
   on a computer (on a phone it's always 2).
6. **Home page sections**: move them up or down with the arrows and uncheck the ones you
   don't use.
7. Tap **Save changes**, then **View store** to check the result.

![Home page sections: Products moved up and Categories is hidden](../img/escritorio/apariencia-2-portada.png)

**The included themes**

| Theme | What it looks like | Which businesses it suits |
|---|---|---|
| **Linen** (default) | Terracotta on cream, serif headings | Bakeries, coffee shops, handmade products |
| **Graphite** | Deep blue and gray, modern type, 4 per row | Tech, stationery, large catalogs |
| **Forest** | Deep green, elegant serif, round corners | Natural products, plants, cosmetics |
| **Coral** | Coral red, headings in capitals, 4 per row | Clothing, accessories, youthful brands |
| **Sand** | Ochre and sand, classic serif, square corners | Crafts, home decor, gifts |

| Graphite | Forest | Coral | Sand |
|---|---|---|---|
| ![Store with the Graphite theme](../img/escritorio/tema-grafito.png) | ![Store with the Forest theme](../img/escritorio/tema-bosque.png) | ![Store with the Coral theme](../img/escritorio/tema-coral.png) | ![Store with the Sand theme](../img/escritorio/tema-arena.png) |

**Usage examples**

- *Your logo's colors*: choose the closest theme and change only the **accent** to your
  brand color.
- *A large catalog*: 4 products per row, with the **Products** section at the top.
- *A store with one star product*: hide **Categories** and leave the home page banner,
  products and "About us".

> [!TIP]
> If a yellow warning appears ("hard to read"), that color has low contrast and some
> people will struggle to read it. Adjust it before you save.

> [!NOTE]
> **Undo changes** goes back to what you last saved. **Restore the original theme**
> applies the Linen theme. A color that isn't written correctly won't be saved: the
> panel lets you know.

### Settings (admins only)

![Settings](../img/escritorio/panel-configuracion.png)

| Setting | What it does |
|---|---|
| Global low stock threshold | How many units count as "Low stock" if the product doesn't have its own threshold. |
| Nationwide shipping cost | Added to the total when the customer chooses shipping. Blank = the value of the hosting variable. |
| Subscriber discount | Reserved for when subscriptions are turned on. |
| Platform-wide language | The language for anyone who hasn't picked one yet and for the Slack notification. "The installation's" = the one in the hosting variable. Each person can change their own with the language selector (section 17). |
| **Delivery zones** | Neighborhoods or zones where you offer local delivery. Add or remove them. If a zone isn't listed, checkout won't accept local delivery orders there. |

### AI assistant

A chat inside the panel that explains how to use each screen and helps you write text.
It only appears if whoever installed the store turned it on (see
[If it isn't turned on](#if-it-isnt-turned-on)).

**How to open it**

1. On any panel screen, tap the **Assistant** button (bottom right).
2. A side panel opens on the right; on a phone it fills the whole screen.
3. Type your question and tap **Send**, or tap one of the sample questions.
   Enter also sends; Shift + Enter starts a new line.
4. To close it, tap the **X** or press Esc. To start over, tap the trash can
   (**Clear conversation**).

| On a computer | On a phone |
|---|---|
| ![Assistant open with a question and its answer](../img/escritorio/asistente.png) | <img src="../img/celular/asistente.png" width="200" alt="Assistant on a phone"> |

*Screenshots taken in test mode (demo): the answer is a fixed text that repeats the
question. With an AI provider set up, the assistant gives real answers.*

**What you can ask it** (examples from the bakery in the screenshots):

- "How do I mark an order as delivered?"
- "A customer wants to cancel their order. What happens to the inventory?"
- "30 conchas just came in. How do I add them to the inventory?"
- "How do I make a 10% coupon for new customers that expires at the end of the month?"
- "Write a description for a 500 g pan de muerto, in a warm tone and in three lines."
- "Help me reply to a customer that their order will arrive tomorrow afternoon."

For other businesses: "Write a description for a cotton T-shirt in sizes S to L"
(clothing), "Write a notice that we're closed on Monday for a stock count" (any
business) or "What does Order ready mean?".

**What it doesn't do**

- **It doesn't see your data.** It knows nothing about your orders, products or
  customers. If you ask "how many orders do I have today?", it tells you which screen
  to look at.
- **It doesn't make changes.** It doesn't confirm orders, change prices or create
  coupons: it gives you the steps and you do them.
- **It doesn't save the conversation.** It's gone when you reload the page or close the tab.
- **It can be wrong.** Check what it tells you, especially if it involves money or
  inventory.

> [!WARNING]
> Don't type customers' personal data (full name, phone number, address, email). It
> isn't needed: just write "the customer". The notice at the top of the chat tells you
> where your text goes: to the AI provider your organization chose, or to its own
> server if it uses its own model.

**What each role sees**

| | Staff | Admin |
|---|:-:|:-:|
| **Assistant** button when it's turned on | ✓ | ✓ |
| Help with orders, products, inventory, customers, coupons and content | ✓ | ✓ |
| Help with **Appearance** and **Settings** | | ✓ |
| **Assistant** button when it still needs to be turned on, with what's missing | | ✓ |

If someone on staff asks about Appearance or Settings, the assistant answers that the
section isn't available to their account and that they should ask an admin.

#### If it isn't turned on

Staff don't see the button. Admins do: when they open it, it says "The assistant isn't
turned on yet" and what's missing. To turn it on, whoever installed the store adds a few
variables in the panel's hosting. The steps, with OpenAI, Claude, Gemini or your own
model, are in the
[technical manual, section 19](manual-tecnico.md#19-ai-assistant).

---

## 10. Adapt it to your business: examples by type

You choose the business type with a variable (`NEXT_PUBLIC_NICHO`, section 12). It
changes the categories, the words in the forms and the sections of the product page.

| Type | Sample categories | The variant is called | The product page shows | Suggested delivery |
|---|---|---|---|---|
| `generico` | New arrivals, Best sellers, Deals, Bundles | Pack size | Warnings | Pickup, zones |
| `alimentos` | Bakery, Pantry, Drinks, Bundles | Pack size | Ingredients, nutrition facts, badges, net contents, warnings | Zones, pickup |
| `ropa` | Women, Men, Kids, Accessories | Size | Warnings | Shipping, pickup |
| `artesanias` | Textiles, Ceramics, Wood, Gifts | Model | Warnings | Shipping, pickup |
| `abarrotes` | Pantry, Drinks, Cleaning, Snacks | Pack size | Ingredients, nutrition facts, badges, net contents, warnings | Zones, pickup |
| `belleza` | Skin, Hair, Makeup, Kits | Pack size | Ingredients, badges, net contents, warnings | Shipping, pickup |

For every type, the product page also shows the description and **How to use and care**
if you fill them in. The suggested delivery is used only if you don't set `NEXT_PUBLIC_ENTREGA`.

### Usage examples

- **Neighborhood bakery (alimentos).** Local delivery in 5 nearby neighborhoods and
  pickup at the shop. No online payment: it collects by bank transfer when confirming.
  It uses a 10% coupon for new customers.
- **Clothing brand (ropa).** Nationwide shipping for $150 and online payment with
  Mercado Pago. It turns on *Hide automatically when sold out* so it never sells items
  that aren't in stock.
- **Ceramics studio (artesanias).** One-of-a-kind pieces with 1 unit of inventory and
  *Hide automatically when sold out*. Nationwide shipping and pickup at the studio.
- **Corner store (abarrotes).** Pickup and delivery in the neighborhood; customers buy
  as guests. The team checks **Orders → Pending** every morning.
- **Beauty products (belleza).** Kits sold as bundles, payment with Stripe and a
  fixed-amount coupon with a minimum order ($50 off orders of $200 or more).

### How to ask an AI to help you edit it or adapt it to your business

An AI assistant (ChatGPT, Claude, Gemini, Copilot or whichever one you use) can help you
choose colors, write product descriptions or prepare changes for your developer. You
don't need to know how to code. You do need to give it **good context**.

```mermaid
flowchart LR
  A[1. Explain your business] --> B[2. Say what you want to change]
  B --> C[3. Share screenshots or files]
  C --> D[4. Ask for the result in a clear format]
  D --> E[5. Review and test before publishing]
```

**1. What to tell it**

- What you sell, to whom and in which city; how you deliver and collect payment.
- That you use **Tienda Abierta**, an open source online store.
- What you want to achieve ("make it look more elegant", "have the variant say *size*").
- What must not change (for example, the prices or online payment).

**2. What to share with it**

| For… | Share |
|---|---|
| Colors and fonts | A screenshot of your store and of your logo |
| Product descriptions | Name, price, pack size and what makes it special |
| Changes your developer will make | The files listed in the [technical manual](manual-tecnico.md#18-how-to-ask-an-ai-to-help-you-edit-it-or-adapt-it-to-your-business) |

> [!WARNING]
> Never share passwords, keys (`SUPABASE_SERVICE_ROLE_KEY`, Stripe or Mercado Pago
> keys), the `.env` file or your customers' data.

**3. Sample prompts to copy**

- *Colors*: "I sell handmade candles in Oaxaca. My logo is burgundy (#7A2E3B). I use
  Tienda Abierta, which has an editor with 5 colors: accent, text, background, borders
  and secondary text. Suggest the 5 #RRGGBB codes so the text is easy to read
  (contrast of 4.5 to 1 or higher) and explain each one."
- *Products*: "Write a name, a short tagline (8 words at most) and a 2-sentence
  description for these 6 products from my specialty coffee shop: …"
- *Business type*: "I want to use Tienda Abierta for a flower shop. Which categories,
  variant name (size, arrangement…) and delivery methods do you recommend?"

**4. Before you publish**

1. Paste the colors into **Appearance** and check the preview. If you get a contrast
   warning, ask the AI for another option.
2. Check prices, names and descriptions: the AI can make things up.
3. Hand code changes to your developer along with the review checklist in the technical
   manual: they don't get published without being tested.

---

## 11. Complete walkthroughs (usage examples)

### Walkthrough A: an order paid online

```mermaid
sequenceDiagram
  actor C as Customer
  participant T as Store
  participant P as Stripe or Mercado Pago
  participant B as Database
  actor E as Team in the panel
  C->>T: Checkout with "Pay online now"
  T->>B: Records the order as Pending, payment pending
  T->>P: Opens the payment page with the total
  C->>P: Pays
  P->>T: Signed notification of an approved charge
  T->>B: Checks the amount and marks the payment as Paid
  P-->>C: Back to "Thank you for your purchase"
  E->>B: Sees the payment is Paid and confirms the order
  B->>B: Deducts inventory
  E->>B: Preparing, Ready, Delivered
```

1. Sofía buys a **Gift basket** and chooses **Store pickup** and
   **Pay online now**.
2. She pays on the Stripe page and comes back to "Thank you for your purchase!".
3. In the panel, Mariana sees the order with its payment marked **Paid**. She moves it to
   **Confirmed** and then to **Preparing**.
4. When it's ready, she marks it **Order ready**. Sofía picks it up and it becomes
   **Delivered**.

### Walkthrough B: an order paid by bank transfer (no online payment)

1. Carmen orders a loaf of bread and a jar of jam with **Local delivery** in Zona Centro and chooses **SPEI**.
2. The order comes in as **Pending**. Mariana writes to her with the bank account details.
3. Carmen makes the transfer. Mariana checks it in her bank account and confirms the order.
4. Preparing → Order ready → Delivered.

### Walkthrough C: a customer cancels

1. Luis placed an order and changed his mind. He goes to **My account → My orders**.
2. Since it's still **Pending**, he cancels it from the details page. It becomes **Canceled**.
3. If it were already **Confirmed**, he would have to write to the store. The team
   cancels it from the panel and the inventory goes back automatically.

### Walkthrough D: a new batch comes in

1. There are 3 bags of **House granola** left and the dashboard shows the alert.
2. In **Inventory**, Mariana taps **Adjust** on the granola, adds 30 and types
   "Monday's production".
3. The alert goes away and the product no longer shows **Low stock** in the store.

---

## 12. Store owner: install and customize without coding

The step-by-step installation is in the README (the "No coding" path). The essentials:

```mermaid
flowchart LR
  A["1. Database<br/>paste one file into Supabase and Run"] --> B["2. Publish<br/>Vercel or Render button and variables"]
  B --> C["3. /instalar in the panel<br/>go through the checklist and create your account"]
  C --> D["4. Customize<br/>products, zones, text"]
  D --> E["5. Test purchase<br/>before you open"]
```

### The `/instalar` check

Open `https://tu-panel/instalar`. The list marks what's ready with **✓**, what's
missing with **✗** and what's worth a look with **!**: variables, database, admin
account, business type, delivery, online payment, email and privacy notice. Each item
tells you what to do.

![Installation check](../img/instalacion/instalar-1-revision.png)

As long as there is no admin account, a form to create it appears at the bottom. It
asks for the **installation key** (the `CLAVE_INSTALACION` variable you set in your
hosting), your name, your email and a password of 12 characters or more.

| Form | Account created |
|---|---|
| ![Creating the first account](../img/instalacion/instalar-2-formulario.png) | ![Account created](../img/instalacion/instalar-3-listo.png) |

> [!WARNING]
> After you create your account, delete the `CLAVE_INSTALACION` variable from your
> hosting and redeploy. The form no longer appears once an admin account exists, but
> this way you don't leave an extra key lying around.

### What you can change without coding

| What | Where |
|---|---|
| Business type | The `NEXT_PUBLIC_NICHO` variable (`generico`, `alimentos`, `ropa`, `artesanias`, `abarrotes`, `belleza`) |
| Name, tagline, city, email | `NEXT_PUBLIC_NOMBRE_NEGOCIO`, `NEXT_PUBLIC_ESLOGAN`, `NEXT_PUBLIC_CIUDAD`, `NEXT_PUBLIC_CORREO_CONTACTO` |
| Delivery methods | `NEXT_PUBLIC_ENTREGA` (`zonas`, `recoger`, `envio`, separated by commas) |
| Pickup address | `NEXT_PUBLIC_DIRECCION_TIENDA` |
| Shipping cost and zones | Panel → **Settings** |
| Online payment | The variables in the technical manual, section 14 |
| Home page text and images | Panel → **Content** |
| Colors, fonts, corners, home page order | Panel → **Appearance** |
| Privacy notice details | `NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO`, `NEXT_PUBLIC_CORREO_PRIVACIDAD` |

After you change a variable in your hosting, **redeploy** (the *Redeploy* button) so the
change shows up. Use the same values in the store and in the panel.

> [!IMPORTANT]
> The privacy notice comes with sample text and shows a yellow box until you add your
> details. Fill in the variables and ask a lawyer to review it before you start selling.

![Privacy notice with the missing details box](../img/escritorio/aviso-privacidad.png)

### Online payment: what's up to you

| Decision | Options | Recommendation |
|---|---|---|
| Will you use it? | Off (default) or on | Start with it off if you already collect by bank transfer. |
| With whom? | Stripe or Mercado Pago | Each one charges a fee per sale and changes it over time: check it on their site. |
| Where will you publish the store? | Vercel, Render or another host | Vercel's free plan is for non-commercial use; free Render goes to sleep when there are no visits. Details in the README. |
| Test mode or live mode? | Test keys first | Make a complete test purchase before you use the live keys. |

---

## 13. Using it on a phone

The store and the panel adapt to the screen. On a phone, the menu opens with the
**☰** button at the top right.

| Home page | Store menu | Catalog | Product page |
|---|---|---|---|
| <img src="../img/celular/tienda-inicio.png" width="200" alt="Home page on a phone"> | <img src="../img/celular/tienda-menu.png" width="200" alt="Menu on a phone"> | <img src="../img/celular/tienda-catalogo.png" width="200" alt="Catalog on a phone"> | <img src="../img/celular/tienda-ficha.png" width="200" alt="Product page on a phone"> |

| Cart | Delivery | Payment | Order received |
|---|---|---|---|
| <img src="../img/celular/tienda-carrito.png" width="200" alt="Cart on a phone"> | <img src="../img/celular/checkout-4-recoger.png" width="200" alt="Choosing delivery on a phone"> | <img src="../img/celular/checkout-7-te-contactamos.png" width="200" alt="Choosing payment on a phone"> | <img src="../img/celular/checkout-8-recibido.png" width="200" alt="Order received on a phone"> |

| My account | My orders | Details | Profile |
|---|---|---|---|
| <img src="../img/celular/cuenta-inicio.png" width="200" alt="My account on a phone"> | <img src="../img/celular/cuenta-pedidos.png" width="200" alt="My orders on a phone"> | <img src="../img/celular/cuenta-pedido-detalle.png" width="200" alt="Order details on a phone"> | <img src="../img/celular/cuenta-perfil.png" width="200" alt="Profile on a phone"> |

In the panel, you can swipe wide tables (orders, inventory) sideways.

| Sign in | Panel menu | Dashboard | Orders |
|---|---|---|---|
| <img src="../img/celular/panel-login.png" width="200" alt="Signing in to the panel on a phone"> | <img src="../img/celular/panel-menu.png" width="200" alt="Panel menu on a phone"> | <img src="../img/celular/panel-inicio.png" width="200" alt="Dashboard on a phone"> | <img src="../img/celular/panel-pedidos.png" width="200" alt="Orders on a phone"> |

| Order details | Products | Inventory | Coupons |
|---|---|---|---|
| <img src="../img/celular/panel-pedido-detalle.png" width="200" alt="Order details in the panel on a phone"> | <img src="../img/celular/panel-productos.png" width="200" alt="Products on a phone"> | <img src="../img/celular/panel-inventario.png" width="200" alt="Inventory on a phone"> | <img src="../img/celular/panel-cupones.png" width="200" alt="Coupons on a phone"> |

> [!TIP]
> If you handle orders from your phone all day, add the panel to your home screen from
> the browser ("Add to Home Screen").

---

## 14. Troubleshooting

| What happens | Why it usually happens | What to do |
|---|---|---|
| The confirmation or password reset email doesn't arrive | It's in spam, or the store hasn't set up its mail server yet | Check your spam folder. In the meantime you can buy as a guest. Team: technical manual, *Email*. |
| "The link in the email isn't valid or has expired" | It was already used or it expired | Request a new one. |
| "Your account doesn't have access to the panel" | The account isn't set up as a team member or is inactive | An admin sets it up (technical manual, 4.2). |
| **Settings** doesn't appear, or you're sent back to the home screen | Your account is staff, not admin | Ask an admin to change your role. |
| A product doesn't appear in the store | It's deactivated, or it sold out with *Hide automatically when sold out* on | Check **Products** and **Inventory**. |
| Checkout says there's no delivery to your zone | The neighborhood isn't in **Delivery zones** | Add it in **Settings** or choose another delivery method. |
| "Pay online now" doesn't show up | The store hasn't turned it on or its keys are missing | Technical manual, section 14. |
| I paid online and the order says "Pending" | The store moves the **order status** forward; the **payment** is shown in the details | In the details, the payment should say **Paid**. If it's still pending after a few minutes, the store checks the provider's notification (technical manual, 14.5). |
| An order can't be confirmed | There isn't enough inventory | Adjust the stock and confirm again. |
| Shipping shows as "free" | No shipping cost has been set | **Settings → Nationwide shipping cost**. |
| I don't see the **Assistant** button | It isn't turned on (until it's set up, only admins see it) | An admin opens it to see what's missing (technical manual, section 19). |
| The assistant says it couldn't answer | There's a problem with the connection to the AI provider or with its setup | Try again in a moment. If it keeps happening, tell an admin. |
| I changed a variable and nothing happened | You still need to redeploy | *Redeploy* in your hosting, for both the store and the panel. |

---

## 15. Frequently asked questions

**Do I need an account to buy?** No. You can buy as a guest; the account is only for
seeing your history.

**Can I pay online?** If the store has turned it on, you'll see "Pay online now".
If not, the store will contact you about payment.

**Does the store see my card?** No. Online payment happens on the Stripe or Mercado Pago
page; the store only gets the notification that the charge went through.

**Does the coupon apply to shipping?** No, only to the products.

**Can I change my order?** While it's **Pending**, you can cancel it and place another
one. After that, write to the store.

**Team: can I delete an order?** No. You cancel it, so the history is kept and the
inventory goes back.

**Team: does the assistant see my orders or my customers?** No. It only knows how the
panel works and what you type to it; it can't make changes
([AI assistant](#ai-assistant)).

**Team: how do I add someone else?** An admin does it as described in the technical
manual (4.2), with the `staff` or `admin` role.

**Owner: can I change the colors and fonts without coding?** Yes, in
**Appearance** ([section 9](#appearance-admins-only)).

**Owner: can I use my logo?** The store shows the first letter of its name in the accent
color. To use an image as your logo, your developer changes one file (technical manual,
*Appearance*).

**Owner: can an AI help me adapt it?** Yes, with good context and a review before you
publish ([guide](#how-to-ask-an-ai-to-help-you-edit-it-or-adapt-it-to-your-business)).

**Owner: how much does it cost?** The code is free. Where they apply, you pay for
hosting, the domain and the online payment provider's fee. Details in the README.

---

## 16. Glossary

| Word | What it means here |
|---|---|
| Store | The public pages where customers buy. |
| Panel | The private part where the team handles orders. |
| Checkout | The screen where customers enter their details, choose delivery and payment, and send the order. |
| Guest | A customer who buys without creating an account. |
| Variant | A version of a product with its own price: clothing size, volume, pack size or model. |
| Bundle | A product that groups others (for example, a basket with bread, jam and granola). |
| Theme | A set of colors, fonts and corners you choose in **Appearance**. |
| Accent | The main color for buttons, links and details. |
| Contrast | How clearly one color stands out from another. With low contrast, text is hard to read. |
| Delivery zone | A neighborhood or area where the store offers local delivery. |
| Threshold | The number of units that counts as "low stock". |
| Coupon | A discount code, as a percentage or a fixed amount. |
| Order status | Which step it's at: pending, confirmed, preparing, ready, delivered or canceled. |
| Payment status | Whether the online payment was confirmed: pending, paid or failed. |
| Online payment | A card payment on the Stripe or Mercado Pago page. |
| SPEI | Bank transfer in Mexico. |
| Slug | The part of the web address that identifies a product, such as `pan-masa-madre`. |
| Business type | The configuration that adapts words, categories and fields to what you do. |
| Environment variable | A setting you enter in your hosting (Vercel, Render) that changes the store without touching code. |
| Redeploy | Publishing the store again so it picks up changes to the variables. |
| AI assistant | The chat in the panel that explains how to use each screen and helps you write text. |
| `/instalar` | The panel page that checks the installation and creates the first account. |

---

## 17. Languages

The store and the panel are available in Spanish, English, Chinese, Japanese,
Portuguese and German, with variants for Latin America, the UK and Portugal.

**Changing the language.** Pick yours in the language selector:

| Where | Where the selector is |
|---|---|
| Store | In the footer, at the very bottom. |
| Panel | At the bottom of the menu, above **Sign out** (on a phone, inside the ☰ menu). Also below the panel sign-in form and on `/instalar`. |

The page switches right away. If you signed in with your account (in the store or
in the panel), the language is saved in it and follows you: you see it the same in
another browser or on another phone as soon as you sign in. A change made on another
device where you were already signed in arrives within a few minutes (10 at most).
Without an account, your browser remembers the choice for a year (cookie `idioma`);
in another browser you have to pick it again.

Anyone who hasn't chosen yet sees the **platform-wide language**, which admins change
in **Panel → Settings**. If there isn't one, they see the installation's language
(`IDIOMA_POR_DEFECTO`) or, if it isn't set, Mexican Spanish.

> [!NOTE]
> Only the system's text changes: buttons, menus and notices. What people write
> (products, **Content** texts, order notes) stays as it was written, and prices
> stay in the store's currency. The Slack notification uses the platform-wide
> language. Account emails use the installation's language: there's a single
> template for the whole store.

Admins can't change another person's language: everyone picks their own.

**Fixing a translation.** The translations were made with the help of AI and
haven't been reviewed by a native speaker yet. If some text sounds odd or is wrong:

1. Open an issue on GitHub with the language, the screen, the text you see and
   what it should say.
2. If you know how to edit files, the screen texts are in
   `packages/shared/idiomas/<idioma>.json` and this manual's texts are in `docs/<idioma>/`.
   The steps are in the [technical manual](manual-tecnico.md#20-languages).
