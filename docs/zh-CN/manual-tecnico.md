<!-- fuente: docs/manual-tecnico.md 6f977760892b -->
# 技术手册 · Tienda Abierta

[Español](../manual-tecnico.md) · [English](../en/manual-tecnico.md) · **简体中文** · [日本語](../ja/manual-tecnico.md) · [Português](../pt-BR/manual-tecnico.md) · [Deutsch](../de/manual-tecnico.md)

> 截图里的应用界面是西班牙语。如果哪里读起来别扭，欢迎提 issue 告诉我们怎么改。

写给安装、部署或维护 Tienda Abierta 的人。手册里有架构图、流程图，以及安装向导的真实截图。第 4、5、12 至 14 和 19 节不会编程也能看；其他各节假定你会用终端和 Git，但不要求你了解这套代码。日常使用（网店和面板）见[用户手册](manual-usuario.md)。

**目录**

1. [整体结构](#1-整体结构)
2. [免费技术栈及其限制](#2-免费技术栈及其限制)
3. [本地安装](#3-本地安装)
4. [生产环境安装，一步一步来](#4-生产环境安装一步一步来)
5. [环境变量](#5-环境变量)
6. [邮件：确认账号与找回密码](#6-邮件确认账号与找回密码)
7. [两步验证](#7-两步验证)
8. [备份与恢复](#8-备份与恢复)
9. [依赖地图与 `npm run impacto`](#9-依赖地图与-npm-run-impacto)
10. [测试与自动检查](#10-测试与自动检查)
11. [常见问题](#11-常见问题)
12. [生意类型与无代码定制](#12-生意类型与无代码定制)
13. [交付方式](#13-交付方式)
14. [在线支付（可选）](#14-在线支付可选)
15. [手册里的截图](#15-手册里的截图)
16. [技术术语表](#16-技术术语表)
17. [外观：主题与设计 token](#17-外观主题与设计-token)
18. [怎么请 AI 帮你修改，或适配你的生意](#18-怎么请-ai-帮你修改或适配你的生意)
19. [AI 助手](#19-ai-助手)
20. [语言](#20-语言)
21. [系统要求与兼容设备](#系统要求与兼容设备概要)

### 快速路线：我该从哪里开始？

```mermaid
flowchart TD
  A[我想用 Tienda Abierta] --> B{"你会用终端和 Git 吗？"}
  B -- 不会 --> C["无需编程的路线（README）<br/>Supabase + 一键部署的托管平台"]
  C --> D["4.0 在 Supabase 粘贴 instalacion-completa.sql"]
  D --> E["4.3 用托管平台的按钮部署网店和面板"]
  E --> F["4.0 打开 /instalar，创建第一个账号"]
  B -- 会 --> G{"只是试用，还是正式上线？"}
  G -- 试用 --> H["3. 用 Supabase CLI 和 Docker 本地安装"]
  G -- 上线 --> I["4.1 至 4.3 用 CLI 安装"]
  F --> J["之后：12. 生意类型 · 13. 交付方式 · 6. 邮件 · 14. 在线支付"]
  I --> J
```

> [!WARNING]
> 绝不要在生产环境运行 `supabase/seed.sql`（它会创建密码众所周知的示例账号），也绝不要把 `service_role` 密钥放到浏览器或公开仓库里。

---

## 1. 整体结构

```mermaid
flowchart LR
  C["顾客<br/>手机或电脑"] --> SF
  E["团队<br/>手机、平板或电脑"] --> BO
  subgraph SF["storefront/ · Next.js 16 · :3000"]
    SF1["目录、商品详情、购物车"]
    SF2["checkout.ts<br/>重新计算价格、库存和优惠券"]
    SF3["/api/pagos-en-linea/aviso"]
    SF4["我的账号"]
  end
  subgraph BO["backoffice/ · Next.js 16 · :3001"]
    BO1["proxy.ts<br/>只放行启用中的 staff"]
    BO2["订单、库存、商品、<br/>优惠券、内容、设置"]
    BO3["/instalar"]
  end
  SH["packages/shared<br/>金额、优惠券、状态、<br/>交付、生意类型、支付签名"]
  SF -.-> SH
  BO -.-> SH
  subgraph SB["Supabase（同一个项目）"]
    DB[("Postgres + RLS<br/>cambiar_estado_pedido()")]
    AU[Auth：顾客和 staff]
    ST[Storage：图片]
  end
  SF --> SB
  BO --> SB
  PAY["Stripe 或 Mercado Pago<br/>（可选）"]
  SF2 -. "创建收款" .-> PAY
  PAY -. "带签名的通知" .-> SF3
  BO2 -. "新订单" .-> SL["Slack（可选）"]
```

**一张订单，从头到尾：**

```mermaid
sequenceDiagram
  participant N as 浏览器
  participant A as checkout.ts（服务器）
  participant D as Postgres
  participant L as 面板
  N->>A: 购物车、联系信息、交付方式、优惠券、付款方式
  A->>D: 读取价格、库存、优惠券和区域（不信任浏览器）
  A->>D: 用服务密钥写入 orders + order_items
  A-->>N: “订单已收到”，或支付服务商的页面
  L->>D: cambiar_estado_pedido(id, 'confirmed')
  D->>D: 校验状态流转，并由触发器扣减库存
  L->>D: preparing、ready、delivered（或 cancelled：触发器退回库存）
```

**主要的表：**

```mermaid
erDiagram
  customers ||--o{ orders : "下单"
  customers ||--o{ addresses : "保存"
  addresses ||--o{ orders : "送达"
  coupons ||--o{ orders : "优惠"
  orders ||--|{ order_items : "包含"
  product_variants ||--o{ order_items : "售出为"
  products ||--|{ product_variants : "拥有"
  product_variants ||--|| inventory : "库存"
  product_variants ||--o{ inventory_adjustments : "历史"
  products ||--o{ bundle_items : "套装"
  products ||--o{ reviews : "评价"
  staff_profiles }o--|| AUTH_USERS : "对应"
  customers }o--|| AUTH_USERS : "对应"
```

另外还有：`delivery_zones`（配送区域）、`app_config`（运费等设置）、`cms_content`（首页文字）、`product_images`、`notification_log`，以及订阅相关的表（已关闭）。

- **使用 npm workspaces 的 monorepo**：在根目录运行一次 `npm install` 就够了。
- **结账不信任浏览器。** `storefront/app/actions/checkout.ts` 在服务器上重新计算价格、库存和优惠券，再用服务密钥创建订单。
- **订单状态以一处为准**：SQL 函数 `cambiar_estado_pedido()`（迁移 004）校验每一次流转。触发器在确认时扣减库存，在取消时退回。`packages/shared/estados-pedido.ts` 是给界面用的副本，有一个测试检查两边是否一致。
- **Staff（团队成员）**：表 `staff_profiles`（角色 `admin` 和 `staff`）。`backoffice/proxy.ts` 会把不是启用中 staff 的人挡在面板外，每个页面和 action 还会用 `requireStaff()` 或 `requireAdmin()`（`backoffice/lib/auth.ts`）再检查一次。
- **在线支付可选，默认关闭**（第 14 节）。不开启时，订单停在*待处理*，由店家另行收款。开启后，由 Stripe 或 Mercado Pago 收款，它们的通知会标记付款；订单状态仍由团队推进。
- **同一套代码适用于不同生意**：生意类型（`NEXT_PUBLIC_NICHO`）决定分类、示例文字，以及显示哪些商品数据（第 12 节）。
- 订阅功能有对应的表，但处于关闭状态（`packages/shared/site-config.ts` 里的 `features.subscriptions`）。

---

## 2. 免费技术栈及其限制

数字查自各官方网页，日期是 2026 年 12 月 18 日。做决定之前请再核对一遍：它们随时会变，不会提前通知。

| 部分 | 服务 | 免费提供什么 | 需要知道的事 |
|---|---|---|---|
| 数据库、Auth 和文件 | Supabase Free | 500 MB 数据库、1 GB 文件、5 GB 流量、每月 50,000 名活跃用户、2 个活跃项目 | **没有自动备份**（第 8 节）。项目**连续 1 周没有活动就会暂停**。 |
| 账号邮件 | 自己的 SMTP（Resend、Brevo 或 Gmail） | Resend：域名验证后每月 3,000 封、每天 100 封。Brevo：每天 300 封。个人 Gmail：每天最多 500 封。 | Supabase 自带的邮件**送不到你的顾客手里**（第 6 节）。 |
| 网店和面板 | Vercel Hobby | 免费套餐，有月度限额 | 它的条款（第 4 节）规定 Hobby **仅限个人或非商业用途**（[vercel.com/terms](https://vercel.com/terms)）。真正卖货的网店属于商业用途：请用 Vercel Pro 或其他托管平台。 |
| 网店和面板（备选） | Render Free | 每个工作区每月 750 小时 | 15 分钟没人访问就会休眠，唤醒大约要一分钟。Render 的原话是 "Do not use them for production applications"（[render.com/docs/free](https://render.com/docs/free)）。 |
| 网店和面板（备选） | Netlify Free | 每月 300 点额度，上限固定，不会自动充值 | 页面上说它适合小型实验；价格页和套餐页都没有提到商业用途（[价格](https://netlify.com/pricing)、[套餐](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/)）。 |
| 网店和面板（备选） | Cloudflare Workers Free（配合 OpenNext） | 每天 100,000 次请求 | 每次请求只有 10 ms CPU 时间：迁过去之前，先把结账流程完整测一遍。 |
| 订单通知 | Slack（传入 webhook） | Slack 免费版已包含 | 可选。 |
| 域名 | 任意注册商 | — | 每年要付费。想让邮件稳定送达，就需要它。 |

实话实说：100 % 免费的技术栈，用来测试和应付少量订单没问题；但真正卖货的网店不符合 Vercel 免费套餐的条件，而 Render Free 会休眠。目前就是托管平台这一块，要么得付费，要么得仔细挑。**托管平台由谁决定**：由安装网店的人决定；代码不依赖任何一家。

在线支付（第 14 节）在本项目里没有月费：每家服务商按每笔销售收自己的手续费，费率由它们定，并会随时间变化。

---

## 3. 本地安装

环境要求：Node.js 20.9 或更高版本、[Supabase CLI](https://supabase.com/docs/guides/cli) 和 Docker。

```bash
git clone <este-repo> && cd tienda-abierta-v1
supabase init && supabase start          # 输出本地 URL 和密钥
supabase db reset                        # 迁移 + 虚构的示例数据

npm install                              # 在根目录运行，只需一次
cp storefront/.env.example storefront/.env.local
cp backoffice/.env.example backoffice/.env.local   # 两个文件里都填上 URL 和密钥
npm run dev:tienda                       # http://localhost:3000
npm run dev:panel                        # http://localhost:3001（另开一个终端）
```

示例 staff 账号：`admin@example.org` / `dev-password-123`（仅限本地）。本地邮件在 Inbucket/Mailpit 里查看，地址由 `supabase start` 输出。

示例数据（`seed.sql`）来自一家兼卖食品杂货和饮料的面包店：在两个 `.env.local` 里都设置 `NEXT_PUBLIC_NICHO=alimentos`，分类和商品详情才对得上。

---

## 4. 生产环境安装，一步一步来

请用**两个 Supabase 项目**：一个测试，一个生产。

### 4.0 向导式安装（不用终端）

最短的路线，不用 CLI，也不用终端（和 README 里的一样）：

1. 创建 Supabase 项目。
2. *SQL Editor*：把 `supabase/instalacion-completa.sql` 全文粘贴进去，点 **Run**，只点一次，而且要在新项目里。这个文件按顺序汇集了全部迁移；用 `npm run sql:instalacion` 重新生成，CI 会检查它是否最新。
3. 部署网店和面板（README 里的按钮，或第 4.3 节），填写第 5 节的变量。面板还要加上 `CLAVE_INSTALACION`。
4. 打开 `https://<tu-panel>/instalar`。

**`/instalar` 的检查清单**。每一行会标 ✓（就绪）、✗（缺失）或 !（需检查）。只显示有没有，以及变量的“名称”，绝不显示值：

![在刚建好的数据库上打开 /instalar 检查页](../img/instalacion/instalar-1-revision.png)

| 检查项 | 检查什么 |
|---|---|
| Supabase 变量 | 面板是否有 `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY` 和 `SUPABASE_SERVICE_ROLE_KEY`。 |
| 数据库 | 各表以及迁移 006 的列是否存在。 |
| 管理员账号 | `staff_profiles` 里是否已有启用中的 `admin` 账号。 |
| 安装密钥 | 还没有管理员时，`CLAVE_INSTALACION` 是否存在；有了之后，提醒你删除它。 |
| 生意类型 | 当前的生意类型（`NEXT_PUBLIC_NICHO`）。 |
| 交付方式 | 启用了哪些方式，是否还缺配送区域。 |
| 在线支付 | 向网店查询（`<NEXT_PUBLIC_SITE_URL>/api/pagos-en-linea/estado`）用的是哪家服务商，还缺哪些变量。 |
| 邮件（SMTP） | 只是提醒：在这里没法检查（第 6 节）。 |
| 隐私声明 | 是否还是原来的模板。 |

**第一个账号**：还没有任何管理员时，`/instalar` 会显示一个表单（安装密钥、姓名、邮箱，以及 12 个字符以上的密码）。只有面板里设置了 `CLAVE_INSTALACION`，而且填写的密钥一致，表单才有效；每个 IP 每 15 分钟最多尝试 5 次。它会在 Supabase Auth 里创建一个已确认的用户，并在 `staff_profiles` 里加一行，角色为 `admin`。有了管理员以后，表单就会消失：没登录时，页面只说系统已安装；以管理员身份登录时，会显示完整清单。

| 第一个账号的表单 | 结果 |
|---|---|
| ![第一个账号的表单](../img/instalacion/instalar-2-formulario.png) | ![管理员账号已创建](../img/instalacion/instalar-3-listo.png) |

> [!IMPORTANT]
> 创建账号后，从面板的托管平台删除 `CLAVE_INSTALACION`，再重新部署。只要它还在，`/instalar` 就会用 **!** 提醒你。

### 4.1 Supabase

1. 在 [supabase.com](https://supabase.com) 创建项目，把数据库密码存进密码管理器。
2. 用 CLI 应用迁移：
   ```bash
   supabase login
   supabase link --project-ref <ID-del-proyecto>
   supabase db push
   ```
   或者不用终端，把 `supabase/instalacion-completa.sql` 粘贴到 *SQL Editor*（第 4.0 节）。**不要在生产环境运行 `seed.sql`。**
3. *Authentication → URL Configuration*：
   - **Site URL**：`https://tu-tienda.mx`
   - **Redirect URLs**：`https://tu-tienda.mx/**` 和 `https://panel.tu-tienda.mx/**`
4. *Authentication*：在 Email 提供方里开启 **Confirm email** 和 **Secure password change**。保持允许注册（顾客要自己创建账号）。
5. 配置邮件（第 6 节），并安装 `docs/correos/` 里的模板。
6. *Project Settings → API*：复制 URL、`anon` 密钥和 `service_role` 密钥。

### 4.2 面板的第一个账号

最简单的办法是用 `/instalar`（第 4.0 节）。也可以在 Supabase 里手动创建：

1. *Authentication → Users → Add user*：填邮箱和密码，勾选 **Auto Confirm User**。
2. 拿到它的 `UID`，在 *SQL Editor* 里运行：
   ```sql
   INSERT INTO public.staff_profiles (id, full_name, role, is_active)
   VALUES ('<UID>', 'Nombre Apellido', 'admin', true);
   ```
3. 团队里的其他人，用 `role = 'staff'` 重复以上步骤（如果需要看到*设置*，就用 `'admin'`）。要取消访问权限：`is_active = false`。

### 4.3 网店和面板

在托管平台上建两个项目，都连接同一个 Supabase：

| 项目 | Root Directory | 建议的域名 |
|---|---|---|
| 网店 | `storefront/` | `tu-tienda.mx` |
| 面板 | `backoffice/` | `panel.tu-tienda.mx` |

在 Vercel 里，保持 *Include files outside the root directory* 开启（默认就是开的）：两个应用都要引用 `packages/shared`。在每个项目里配置第 5 节的变量。

**Render**：`render.yaml`（Blueprint）会创建两个 web 服务，分别运行 `npm ci && npm run build -w storefront` / `-w backoffice` 和 `npm run start -w storefront` / `-w backoffice`。README 里的按钮用的就是它；创建时会逐个要求你填写保密变量。

**Netlify**：同一个仓库里有两个应用时，`netlify.toml` 用起来并不简单，所以没有附上。请用同一个仓库建两个站点：一个的 *Base directory* 填 `storefront`，另一个填 `backoffice`，并各自配置第 5 节的变量。

`NEXT_PUBLIC_*` 变量会在构建时写进代码：每改一次，都要重新部署。

### 4.4 开张之前

- 填好 `NEXT_PUBLIC_RAZON_SOCIAL`、`NEXT_PUBLIC_DOMICILIO` 和 `NEXT_PUBLIC_CORREO_PRIVACIDAD`，并**请律师审核**隐私声明：它只是模板，在填入你的信息之前，页面上也会这样写明。
- 如果用 `zonas` 方式，在*设置*里添加配送区域。
- 以管理员身份登录后打开 `/instalar`，确认没有任何 ✗。
- 试买一次，把订单一直推进到*已交付*，再检查库存。
- 用真实邮箱创建一个顾客账号：确认邮件应当是西班牙语的，里面的链接应当打开*我的账号*。

---

## 5. 环境变量

网店和面板各有一个 `.env.example`，逐行说明每个值从哪里来。汇总如下：

| 变量 | 网店 | 面板 | 用途 | 保密？ |
|---|:-:|:-:|---|---|
| **必填** | | | | |
| `NEXT_PUBLIC_SUPABASE_URL` | ✓ | ✓ | 项目 URL | 否 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✓ | ✓ | 公开密钥；数据由 RLS 保护 | 否 |
| `SUPABASE_SERVICE_ROLE_KEY` | ✓ | ✓ | 绕过 RLS。网店：创建订单、校验优惠券。面板：在 `requireStaff()` 之后，以及 `/instalar` 里使用 | **是** |
| `CLAVE_INSTALACION` | | ✓ | 在 `/instalar` 创建第一个管理员账号。用完请删除 | **是** |
| **品牌与生意类型**（两个应用填相同的值） | | | | |
| `NEXT_PUBLIC_NICHO` | ✓ | ✓ | `generico`（默认）、`alimentos`、`ropa`、`artesanias`、`abarrotes`、`belleza` | 否 |
| `NEXT_PUBLIC_NOMBRE_NEGOCIO` | ✓ | ✓ | 店名 | 否 |
| `NEXT_PUBLIC_ESLOGAN` | ✓ | | 店名下面的一句话（留空 = 用生意类型自带的） | 否 |
| `NEXT_PUBLIC_CIUDAD` | ✓ | | 页脚里的城市 | 否 |
| `NEXT_PUBLIC_CORREO_CONTACTO` | ✓ | | 公开邮箱 | 否 |
| `NEXT_PUBLIC_RAZON_SOCIAL`、`NEXT_PUBLIC_DOMICILIO`、`NEXT_PUBLIC_CORREO_PRIVACIDAD` | ✓ | ✓ | 隐私声明（面板只检查是否已填写） | 否 |
| **交付** | | | | |
| `NEXT_PUBLIC_ENTREGA` | ✓ | ✓ | 启用的方式，用英文逗号隔开：`zonas,recoger,envio`（留空 = 用生意类型建议的） | 否 |
| `NEXT_PUBLIC_DIRECCION_TIENDA` | ✓ | | “到店自提”的地址 | 否 |
| `NEXT_PUBLIC_COSTO_ENVIO` | ✓ | | 全国邮寄运费，单位是比索（可以在面板里改，以面板为准） | 否 |
| **在线支付**（第 14 节） | | | | |
| `PAGOS_EN_LINEA` | ✓ | | `desactivado`（默认）、`stripe` 或 `mercadopago` | 否 |
| `NEXT_PUBLIC_SITE_URL` | ✓ | ✓ | “网店”的公开 URL。在网店里：用于返回页面和通知。在面板里：供 `/instalar` 检查支付 | 否 |
| `PAGOS_MONEDA` | ✓ | | 收款货币（默认 MXN） | 否 |
| `STRIPE_SECRET_KEY`、`STRIPE_WEBHOOK_SECRET` | ✓ | | Stripe | **是** |
| `MERCADOPAGO_ACCESS_TOKEN`、`MERCADOPAGO_WEBHOOK_SECRET` | ✓ | | Mercado Pago（webhook 密钥可选，但推荐填写） | **是** |
| **可选** | | | | |
| `SLACK_WEBHOOK_URL` | ✓ | ✓ | 在 Slack 里发送订单通知。留空 = 不发送 | **是** |
| `NEXT_PUBLIC_APP_URL` | | ✓ | 面板的公开 URL | 否 |
| **AI 助手**（第 19 节，可选） | | | | |
| `ASISTENTE_PROVEEDOR` | | ✓ | `desactivado`（默认）、`openai`、`anthropic`、`gemini` 或 `demo` | 否 |
| `ASISTENTE_MODELO` | | ✓ | 模型名称（除 `demo` 外必填） | 否 |
| `ASISTENTE_LLAVE` | | ✓ | 服务商的密钥（`anthropic` 和 `gemini` 必填；本地模型用不到） | **是** |
| `ASISTENTE_URL` | | ✓ | API 的基础地址（留空 = 用服务商默认的；用于兼容的 API 和本地模型） | 否 |
| `ASISTENTE_MAX_TOKENS` | | ✓ | 每次回答的最大长度（留空 = 800） | 否 |

绝不要给保密的密钥加上 `NEXT_PUBLIC_` 前缀：带这个前缀的内容最终都会进到浏览器里。还要记住：`NEXT_PUBLIC_*` 在构建时复制，改了之后要重新部署。

---

## 6. 邮件：确认账号与找回密码

**简单地说：这两个功能都已实现，在免费套餐上也能用，但必须先接上自己的邮件服务器（SMTP），而它同样可以是免费的。**

### 为什么需要它

按照 Supabase 的文档，它自带的邮件**不适合生产环境**：只会发给在 Supabase 里属于项目团队成员的地址，而且每小时只允许 2 封。注册的顾客永远收不到确认信，也就登录不了。在后台配置好自己的 SMTP 后，上限会提高到每小时 30 封（可以在 *Authentication → Rate Limits* 里调整）。

### 免费的选择

| 选择 | 免费额度 | 需要什么 |
|---|---|---|
| Resend | 每月 3,000 封，每天 100 封 | 自己的已验证域名（DNS 记录） |
| Brevo | 每天 300 封 | 验证发件人；用自己的域名，送达率更好 |
| Gmail | 每天 500 封（个人账号） | Google 账号开启两步验证，并生成应用专用密码。适合起步；正式的网店最好用自己的域名。 |

如果网店每天注册的人很多，搞活动时每天 100 封（Resend）可能不够：Brevo 的免费额度更宽裕。

### 配置方法（以 Resend 为例）

1. 创建账号，添加你的域名，并按要求建好 DNS 记录。
2. 创建一个 API key。
3. Supabase → *Authentication → Emails → SMTP Settings*：host 填 `smtp.resend.com`，端口 `465`，用户名 `resend`，密码填 API key。发件人填 `no-responder@tu-tienda.mx`。
4. 安装 `docs/correos/` 里的模板（见其中的 README）。

### 代码里是怎么实现的

| 步骤 | 文件 |
|---|---|
| 用 `signUp` 注册（姓名放在元数据里，跳转到 `/auth/confirm?next=/account`） | `storefront/components/account/storefront-login-form.tsx` |
| 申请找回密码（`resetPasswordForEmail`） | `storefront/components/account/recuperar-form.tsx`、`backoffice/components/auth/recuperar-form.tsx` |
| 校验链接：用 `verifyOtp` 校验 `token_hash`（任何设备），或用 `code`（同一浏览器） | `storefront/app/auth/confirm/route.ts`、`backoffice/app/auth/confirm/route.ts` |
| 确认后在 `customers` 里创建一行 | `storefront/lib/cliente.ts` |
| 设置新密码 | `/account/nueva-contrasena` 和 `/login/nueva-contrasena` |
| 共用规则（安全的跳转地址、最短长度） | `packages/shared/rutas.ts` |

`/auth/callback` 作为 `/auth/confirm` 的别名保留，供旧邮件使用。

---

## 7. 两步验证

Supabase 在所有套餐里都免费提供 TOTP（验证器应用生成的验证码）。**Tienda Abierta 目前还没有用上。** 面板值得加上它：能进去的人可以看到顾客数据，也能改订单。Consultorio Abierto 已经实现了（`lib/mfa.ts`、`/seguridad`、`/verificar-2fa` 和迁移 047）；同样的做法可以用在这里的 `staff_profiles` 上。顾客这边不建议加：会让购物变麻烦。

---

## 8. 备份与恢复

Supabase 的免费套餐**不包含自动备份**。完整流程（备份、加密、恢复演练、事故处理和数据保留）见 [OPERACION.md](OPERACION.md)。

```bash
pg_dump "$DB_URL" --schema=public --data-only -Fc -f "respaldo_datos_$(date +%F).dump"
```

Storage 里的图片要另外备份。

---

## 9. 依赖地图与 `npm run impacto`

- **`docs/MAPA.md`** 自动生成：对每个核心模块（列在 `scripts/mapa/config.json` 里），显示每个导出的函数、使用次数，以及哪个文件的哪个函数调用了它（页面、API、Action、组件、模块或 Infra）。末尾列出 SQL 函数、它们的触发器和策略，以及谁调用了谁。
- **`npm run impacto -- <función>`** 会沿着调用链一路往上找，列出需要重新测试的页面和 API。

```bash
npm install                      # 地图使用项目里的 TypeScript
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

修改一条规则的流程：

1. 运行 `npm run impacto -- <función>`，记下要测试什么。
2. 做出修改，并测试那些页面。
3. 运行 `npm run mapa`，把 `docs/MAPA.md` 放进同一个 commit。

CI 会运行 `npm run mapa:check`，地图过期就会失败。新增核心模块时，要加到 `scripts/mapa/config.json` 里。

---

## 10. 测试与自动检查

| 测什么 | 怎么测 |
|---|---|
| 共用规则（金额、优惠券、状态、路由、生意类型、交付、支付签名、AI 助手） | `npm test` |
| 类型 | `npm run type-check` |
| Lint | `npm run lint` |
| 权限（RLS） | `psql "$DB_URL" -f supabase/tests/rls_test.sql` |
| 抢最后一件（100 张订单同时提交） | 在 `max_connections` 不低于 150 的测试数据库上运行 `bash supabase/tests/ultima_pieza.sh` |
| 地图是否最新 | `npm run mapa:check` |
| 安装文件是否最新 | `npm run sql:instalacion:check` |
| 在真实浏览器里做端到端测试（Playwright） | `e2e/README.md` |

每次 push，CI（`.github/workflows/ci.yml`）都会运行以上全部内容，还会在干净的 Postgres 上运行迁移和 RLS 测试（`supabase/tests/supabase-shim.sql` 模拟 Supabase 最基本的部分），并在第二个数据库上跑一遍完整安装：像 SQL Editor 那样，用一次请求全部粘贴进去。

```mermaid
flowchart LR
  P[push 或 pull request] --> A["apps<br/>type-check、lint、test、<br/>mapa:check、sql:instalacion:check、build"]
  P --> D["db<br/>迁移 + RLS<br/>+ 完整安装"]
  P --> E["e2e<br/>本地 Supabase、网店和面板、<br/>6 种浏览器与屏幕"]
  A --> V{全部通过？}
  D --> V
  E --> V
  V -- 是 --> M[可以合并到 main]
  V -- 否 --> X[在分支上修正]
```

---

## 11. 常见问题

| 现象 | 可能的原因 | 怎么办 |
|---|---|---|
| 顾客注册后一直收不到确认信 | 没有配置自己的 SMTP | 第 6 节 |
| "Email address not authorized" | 没有配置自己的 SMTP | 第 6 节 |
| 邮件里的链接跳到了首页 | *Redirect URLs* 里缺少该地址 | 第 4.1 节第 3 步 |
| “邮件里的链接无效或已过期” | 已经用过或过期了 | 重新申请一个 |
| “你的账号没有面板访问权限” | 不在 `staff_profiles` 里，或者已停用 | 第 4.2 节 |
| “抱歉，我们暂时还不配送到该区域” | 区域没有添加 | *设置 → 配送区域* |
| 订单状态推进不了 | 不允许这样流转，或者没有库存 | 看提示信息；流转表在 `cambiar_estado_pedido()` 里 |
| CI 在 `mapa:check` 失败 | 改了规则，但没有重新生成地图 | `npm run mapa` |
| CI 在 `sql:instalacion:check` 失败 | 加了迁移，但没有重新生成文件 | `npm run sql:instalacion` |
| 改了 `NEXT_PUBLIC_*` 变量却没变化 | 它们在构建时复制 | 重新部署 |
| 面板的分类和网店的不一样 | 两个应用的 `NEXT_PUBLIC_NICHO` 不同 | 两边填相同的值，再重新部署 |
| 没有出现“立即在线支付” | 缺少某个支付变量 | 看网店日志（`[pagos] ... faltan: ...`）或 `/instalar` |
| 已经付了款，订单仍显示“待付款” | 通知没有送到，或者签名不一致 | 第 14.5 节 |
| `/instalar` 显示“系统已安装” | 已经有管理员了 | 用那个账号登录，就能看到清单 |

---

## 12. 生意类型与无代码定制

同一套代码可以用于不同的生意。`NEXT_PUBLIC_NICHO`（网店和面板填相同的值）从 `packages/shared/nichos.ts` 里选用一份*预设*：

| 生意类型 | 适合什么生意 | 规格 | 详情页的板块 | 建议的交付方式 |
|---|---|---|---|---|
| `generico`（默认） | 任何商家 | 规格 | 注意事项 | recoger、zonas |
| `alimentos` | 面包店、食品店、饮料、自制食品（示例数据用的就是它） | 规格 | 配料、营养成分表、标识、净含量、注意事项 | zonas、recoger |
| `ropa` | 服装配饰 | 尺码 | 注意事项 | envio、recoger |
| `artesanias` | 手工艺品与礼品 | 款式 | 注意事项 | envio、recoger |
| `abarrotes` | 街坊小店 | 规格 | 配料、营养成分表、标识、净含量、注意事项 | zonas、recoger |
| `belleza` | 美妆与个人护理 | 规格 | 成分、标识、净含量、注意事项 | envio、recoger |

每份预设定义：示例标语和描述、分类（名称和颜色）、规格叫什么、各商品类型的名称、详情页显示哪些板块、每种标识的文字，以及建议的交付方式。商品描述和*使用与保养方法*不受预设影响：只要商品填了，任何生意类型的详情页都会显示。

**优先级**（写在 `packages/shared/site-config.ts` 里）：`NEXT_PUBLIC_*` 变量有内容，就以它为准；没有，就用生意类型的预设；再没有，就用文件里的默认值。

**不写代码能改什么**：

| 我想改…… | 在哪里改 |
|---|---|
| 店名、标语、城市、邮箱、法律信息 | `NEXT_PUBLIC_*` 变量（第 5 节），然后重新部署 |
| 生意类型（分类、商品详情） | `NEXT_PUBLIC_NICHO` |
| 首页的文字和图片、“关于我们” | 面板 → *内容* |
| 商品、价格、库存、优惠券 | 面板 |
| 配送区域和运费 | 面板 → *设置* |
| 颜色、字体、圆角、每行商品数、首页顺序 | 面板 → *外观*（第 [17](#17-外观主题与设计-token) 节） |

**商品类型**：数据库里有 `simple`（普通商品，迁移 006）、`juice`（饮料）、`shot`（为兼容而保留，没有任何生意类型提供它）和 `bundle`（套装）。每种生意类型决定提供哪些、怎么称呼；旧商品如果是别的类型，仍然会显示。

**当前生意类型用不到的数据**：在网店和面板里隐藏，但不会从数据库删除。换了生意类型，它们会重新显示。

**新增生意类型**：在 `nichos.ts` 里复制一份预设，改名称和文字，再加到 `NOMBRES_NICHO` 里。运行 `npm test`（会检查预设是否完整）。

---

## 13. 交付方式

`NEXT_PUBLIC_ENTREGA`（例如 `zonas,recoger`）用来开启各种方式；留空 = 用生意类型建议的。规则写在 `packages/shared/entrega.ts` 里，服务器上的结账会再校验一遍：浏览器只是提出请求。

| 方式 | 顾客要填什么 | 费用 | 店家要配置什么 |
|---|---|---|---|
| `zonas` | 地址，以及列表里的一个区域 | 免费 | 面板 → *设置*里的区域 |
| `recoger` | 不用填地址 | 免费 | `NEXT_PUBLIC_DIRECCION_TIENDA`（顾客能看到） |
| `envio` | 完整地址，包括城市和州；任何有效的墨西哥邮编都行 | 固定费用 | 面板 → *设置*（优先），或 `NEXT_PUBLIC_COSTO_ENVIO`（单位是比索） |

订单会保存 `delivery_mode` 和 `shipping_cents`；`total_cents` 已经包含运费。优惠券只减商品的钱，不减运费。迁移 006 之前的订单记为 `zonas`，运费为 0。

---

## 14. 在线支付（可选）

默认关闭。关闭时，或者缺了什么，网店照常运行（“付款事宜我们会联系你”），原因会写进网店日志（只写变量名）。

### 14.1 工作原理

1. 顾客选择**立即在线支付**。服务器创建订单（`payment_method` = `stripe` 或 `mercadopago`，`payment_status` = `pending`），以订单 id 为参考号创建收款，再把顾客带到服务商的页面。
2. 如果收款创建不了，订单**不会丢失**：它保持待处理，顾客会看到店家将联系他。
3. 服务商向 `/api/pagos-en-linea/aviso` 发送通知。网店校验签名（无效则返回 400），找到订单，把金额和 `total_cents` 比较（不一致就不标记为已付款，并在日志里留下 ALERTA 警报），然后把 `payment_status` 标记为 `paid` 或 `failed`。同一条通知来两次，不会有任何变化。
4. 通知**不会改变订单状态**：由团队在面板里确认，那里能看到“已付款”和服务商。
5. 顾客回到 `/pago/gracias` 或 `/pago/cancelado`。进入这些页面并不能证明什么：只有带签名的通知才会标记付款。

```mermaid
sequenceDiagram
  actor C as 顾客
  participant T as 网店（服务器）
  participant P as Stripe 或 Mercado Pago
  participant D as Postgres
  C->>T: 提交订单，选“立即在线支付”
  T->>D: orders：status pending，payment_status pending
  T->>P: 创建收款（参考号 = 订单 id，金额 = total_cents）
  P-->>C: 服务商的支付页面
  C->>P: 付款
  P->>T: POST /api/pagos-en-linea/aviso（带签名）
  T->>T: 校验签名（无效则返回 400）
  T->>D: 把金额和 total_cents 比较
  alt 一致
    T->>D: payment_status = paid
  else 不一致
    T->>T: 日志里记 ALERTA，不标记为已付款
  end
  P-->>C: 回到 /pago/gracias 或 /pago/cancelado
```

代码：`storefront/lib/pagos-en-linea/`（`ProveedorPago` 接口在 `tipos.ts`，每个服务商一个适配器，只用 `fetch` 和 `node:crypto`），以及 `packages/shared/firmas-pago.ts`（校验签名，带测试）。

### 14.2 Stripe

1. 在 [stripe.com](https://stripe.com) 注册账号。先用**测试模式**（sandbox）：密钥以 `sk_test_` 开头。
2. *Developers → API keys*：把 **Secret key** 复制到 `STRIPE_SECRET_KEY`。
3. *Workbench → Webhooks → Create an event destination*：选择 **Your account**，负载格式选 **Snapshot**（网店要读取完整对象，不要选 "Thin"），事件选 `checkout.session.completed`、`checkout.session.async_payment_succeeded` 和 `checkout.session.async_payment_failed`。目标：*Webhook endpoint*，URL 填 `https://<tu-tienda>/api/pagos-en-linea/aviso`。
4. 把 **Signing secret**（`whsec_...`）复制到 `STRIPE_WEBHOOK_SECRET`。
5. 在网店里设置 `PAGOS_EN_LINEA=stripe` 和 `NEXT_PUBLIC_SITE_URL=https://<tu-tienda>`，然后重新部署。

来源：[docs.stripe.com/webhooks](https://docs.stripe.com/webhooks) 和[创建 Checkout Session](https://docs.stripe.com/api/checkout/sessions/create)。

### 14.3 Mercado Pago

1. 在 Mercado Pago Developers 的 *Tus integraciones*（你的集成）里，创建一个 Checkout Pro 应用。
2. *Credenciales de prueba*（测试凭证）：把 **Access Token** 复制到 `MERCADOPAGO_ACCESS_TOKEN`。
3. *Webhooks*：URL 填 `https://<tu-tienda>/api/pagos-en-linea/aviso`，事件选 **Pagos**（付款）。把 **clave secreta**（密钥）复制到 `MERCADOPAGO_WEBHOOK_SECRET`（可选，推荐填写：没有它，谁都可以调用这个 URL，不过网店总会用你的 token 向 Mercado Pago 查询，确认付款）。
4. 在网店里设置 `PAGOS_EN_LINEA=mercadopago` 和 `NEXT_PUBLIC_SITE_URL`，然后重新部署。

Mercado Pago 只接受 `https` 的 URL：在本地（`http://localhost`）不会自动返回，也收不到通知，请在托管平台上测试。旧的 IPN 类通知（`?topic=...`）会被忽略。

来源：[创建 preference](https://www.mercadopago.com.br/developers/es/reference/online-payments/checkout-pro-preferences/create-preference/post)、[查询付款](https://www.mercadopago.com.mx/developers/es/reference/payments/_payments_id/get)、[通知](https://www.mercadopago.com.br/developers/es/docs/checkout-pro/payment-notifications)和 [x-signature 签名](https://www.mercadopago.com.mx/developers/en/docs/checkout-api-orders/optional-notifications)。

### 14.4 测试模式与正式模式

- 使用测试密钥时，不会有真实的钱款往来：请用各服务商的测试卡。
- 要真正收款，把**两个密钥**（API 密钥和 webhook 密钥）都换成生产环境的，再重新部署。在 Stripe，生产环境的 webhook 目标是另一个，密钥也不同。
- **手续费**：由各服务商制定，会有变化，请到它们的网站查看。本项目不从销售中收取任何费用。
- **货币**：`PAGOS_MONEDA`（默认 MXN）必须是你的账号支持的货币。
- **托管平台**：由安装的人决定。要收到通知，网店必须以 `https` 发布，而且没有休眠（在 Render Free 上，第一条通知可能要等服务唤醒才能收到；服务商会重试）。

### 14.5 如果对不上

| 现象 | 检查什么 |
|---|---|
| 没有出现“立即在线支付” | `/instalar`，或者网店日志：`[pagos] ... faltan: ...` |
| 顾客付了款，仍显示“待付款” | 在服务商后台看 webhook 历史：URL 对不对，响应是不是 200。返回 400 = 密钥不对。 |
| 日志里有金额 ALERTA 警报 | 实收金额和总额不一致：交货之前，先到服务商后台核对这笔收款。 |
| 付款显示“付款失败” | 服务商拒绝了这笔收款；订单仍是待处理，可以另行收款。 |

---

## 15. 手册里的截图

`docs/img/` 里的图片是真实截图，用 Playwright 在本地数据库上拍摄，数据是虚构的（`supabase/seed.sql`，再加上 `scripts/manuales/datos-demo.sql`，后者补充示例姓名、各种状态的订单和一个运费）。页面改动之后，这样重新生成：

1. 按 `e2e/README.md` 启动本地 Supabase、网店和面板，并设置 `NEXT_PUBLIC_NICHO=alimentos`、`NEXT_PUBLIC_ENTREGA=zonas,recoger,envio`、`PAGOS_EN_LINEA=stripe`（用假密钥）、一个示例的 `NEXT_PUBLIC_DIRECCION_TIENDA`；面板还要设置 `ASISTENTE_PROVEEDOR=demo`（助手的截图用的是 demo 模式）。
2. `supabase db reset`（空数据库，不带 seed）。
3. `cd e2e && npx playwright test -c playwright.capturas.config.ts --project=instalacion`
4. 载入数据：`psql "$DB_URL" -f supabase/seed.sql -f scripts/manuales/datos-demo.sql`
5. `npx playwright test -c playwright.capturas.config.ts --project=escritorio --project=celular`（需要本地的 `SUPABASE_URL` 和 `SUPABASE_SERVICE_ROLE_KEY`）。
6. 压缩图片：`python3 scripts/manuales/optimizar-imagenes.py docs/img`（需要 Pillow）。

| 文件夹 | 内容 |
|---|---|
| `docs/img/escritorio/` | 1280×800 的网店和面板（整页截图会更高）。 |
| `docs/img/celular/` | iPhone 13（390×844）上的网店和面板。 |
| `docs/img/instalacion/` | 空数据库上的 `/instalar` 向导。 |

---

## 16. 技术术语表

| 术语 | 含义 |
|---|---|
| App Router | Next.js 组织路由的方式，放在每个应用的 `app/` 里。 |
| CI | 每次改动时在 GitHub Actions 里运行的自动检查。 |
| Monorepo / workspaces | 一个仓库里放多个应用（`storefront`、`backoffice`）和一个共用包；在根目录运行一次 `npm install`。 |
| 迁移 | 带编号、用来修改数据库的 SQL 文件，按顺序应用。 |
| `instalacion-completa.sql` | 合并在一起的全部迁移，在 SQL Editor 里粘贴一次即可。 |
| `proxy.ts` | 面板里在每个页面之前运行的代码，把不是启用中 staff 的人挡在外面。 |
| RLS | *Row Level Security*：Postgres 的规则，决定每个账号能看到哪些行。 |
| `service_role` | 绕过 RLS 的 Supabase 保密密钥，只能放在服务器上。 |
| Server Action | 由表单调用的服务器函数（例如 `checkout.ts`）。 |
| 触发器 | 某行数据变化时自动运行的 Postgres 代码（这里是：订单状态变化时调整库存）。 |
| Webhook / 通知 | 付款有变化时，Stripe 或 Mercado Pago 对网店发起的调用。 |
| `NEXT_PUBLIC_*` | 构建时写进代码的变量；改了就必须重新部署。 |
| 设计 token | 存放某个品牌样式值的 CSS 变量（`--color-accent`、`--radio`……）。所有页面都用它，而不用写死的颜色。 |
| AI 服务商 | 回答面板助手问题的服务（OpenAI、Claude、Gemini 或自有模型）。用 `ASISTENTE_PROVEEDOR` 选择。 |
| *Prompt injection* | 提示词注入：故意写出来让 AI 模型无视规则的文字。见 19.6。 |

---

## 17. 外观：主题与设计 token

改外观有两条路，内部用的是同一套东西：面板里的编辑器（不用编程）和少数几个文件（写代码）。网店和面板读取同一份配置。

```mermaid
flowchart LR
  E["面板 → 外观<br/>（管理员）"] -->|guardarApariencia| N[normalizarApariencia<br/>校验颜色和选项]
  N --> DB[("app_config<br/>键 'apariencia'")]
  DB -->|"公开读取（anon），<br/>缓存 10 秒"| L["lib/apariencia.ts<br/>（网店和面板）"]
  L --> R["app/layout.tsx<br/>&lt;style&gt; :root{--color-*}"]
  R --> T["Tailwind 类<br/>bg-brand-accent · text-brand-ink · font-display · rounded-tema"]
  C["packages/shared/apariencia.ts<br/>TEMAS · FUENTES · SECCIONES_PORTADA"] --> N
  C --> E
  G["globals.css<br/>默认值（亚麻）"] --> T
```

| 文件 | 内容 | 什么时候改 |
|---|---|---|
| `packages/shared/apariencia.ts` | 主题、字体、首页板块、校验（`normalizarApariencia`）、对比度和 `variablesApariencia` | 新增或修改主题、字体或板块 |
| `storefront/app/globals.css`、`backoffice/app/globals.css` | 设计 token，值取自默认主题 | 不通过面板修改默认主题 |
| `storefront/tailwind.config.ts`、`backoffice/tailwind.config.ts` | 把 token 和类对应起来（`brand.accent`、`font-display`、`rounded-tema`） | 新增 token |
| `storefront/lib/fuentes.ts`、`backoffice/lib/fuentes.ts` | 用 `next/font` 加载的 Google 字体（`preload: false`） | 新增字体 |
| `storefront/lib/apariencia.ts`、`backoffice/lib/apariencia.ts` | `leerApariencia()`：用公开密钥读取该键，并缓存 10 秒 | 很少需要 |
| `backoffice/app/actions/apariencia.ts` | 保存（仅限管理员）并刷新页面 | 很少需要 |
| `backoffice/components/apariencia/editor-apariencia.tsx` | 编辑器页面和预览 | 修改编辑器 |
| `supabase/migrations/007_apariencia.sql` | 把 `apariencia` 加入 `app_config` 里公众可读的键 | 不需要 |

**Token。** 页面使用的类会读取 CSS 变量，绝不写死颜色：

| Token | Tailwind 类 | 用途 |
|---|---|---|
| `--color-accent` | `bg-brand-accent`、`text-brand-accent`（面板里还有 `bg-primary`） | 按钮、链接、细节 |
| `--color-ink`、`--color-subtle` | `text-brand-ink`、`text-brand-subtle` | 主要文字和次要文字 |
| `--color-fondo`、`--color-muted` | `bg-brand-fondo`、`border-brand-muted` | 页面背景、边框和浅色底 |
| `--fuente-titulos`、`--fuente-texto` | `font-display`、`font-sans` | 字体 |
| `--titulos-transform`、`--titulos-espaciado` | （在 `.font-display` 里） | 标题全大写 |
| `--radio` | `rounded-tema` | 按钮、卡片和照片的圆角 |

颜色以 `"R G B"` 的形式保存（例如 `180 83 42`），这样 Tailwind 才能加上透明度：`bg-brand-accent/10`。

### 新增主题

1. 在 `packages/shared/apariencia.ts` 里，复制 `TEMAS` 中的一个对象，修改 `id`、`nombre`、`descripcion`、颜色、字体、圆角和列数。
2. 运行 `npm test`：对比度测试会检查背景上的文字，以及强调色按钮上的白字（4.5:1）。
3. 主题会自动出现在编辑器里。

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

### 新增字体

1. 在 `storefront/lib/fuentes.ts` **和** `backoffice/lib/fuentes.ts` 里，从 `next/font/google` 导入字体，设置 `preload: false` 和一个新的 `variable`。`next/font` 要求每次调用时都把选项原样写出来。
2. 在两个文件里都把它加到 `clasesFuentes`。
3. 在 `packages/shared/apariencia.ts` 的 `FUENTES` 里登记，使用同一个变量。

### 新增首页板块

1. 加到 `packages/shared/apariencia.ts` 的 `SECCIONES_PORTADA` 里。
2. 在 `storefront/app/page.tsx` 里写出对应的板块，并加到 sections 对象里。
3. 在编辑器的 `VistaPrevia` 里加上它的缩略图。
4. 之前保存的外观会把它排在最后（`normalizarApariencia` 会补上缺少的板块）。

### 图片 logo

标志（每个应用里的 `components/marca/marca.tsx`）是一个用强调色显示首字母的方块。要用 logo，把文件放到每个应用的 `public/` 里，再把方块换成 `next/image` 的 `<Image>`。

### 安全

- 编辑器要求 `admin` 角色（页面和 action 里都有 `requireAdmin`）。
- `anon` 可以读取 `apariencia`，因为它在策略 `config_public_read_safe_keys`（007）里；没有以管理员身份登录，谁也改不了。`supabase/tests/rls_test.sql`（测试 1c）覆盖了这一点。
- 页面上的 CSS 都出自 `normalizarApariencia`：只有 `#RRGGBB` 颜色和固定列表里的选项，所以无法注入 CSS。
- 测试：`packages/shared/apariencia.test.ts`（校验和对比度），以及 `e2e/pruebas/25-apariencia.spec.ts`（预览、对比度提示、保存后网店随之变化、无效颜色）。

---

## 18. 怎么请 AI 帮你修改，或适配你的生意

任何助手都行：ChatGPT、Claude、Gemini、Copilot、Cursor 或其他。AI 清楚**这是什么项目、你想要什么、哪些不能动**，效果会更好。

```mermaid
flowchart TD
  A[描述你的生意和想改的地方] --> B[提供最少的必要背景<br/>README · MAPA · 相关文件]
  B --> C[先要方案，再要代码]
  C --> D[要求改动小，并写注释]
  D --> E[检查 diff]
  E --> F[npm test · type-check · lint · e2e]
  F --> G{全部通过？}
  G -- 否 --> D
  G -- 是 --> H[在分支或测试部署里试一遍]
  H --> I[发布]
```

### 每次都该提供的背景

1. 这是什么：“Tienda Abierta，使用 Next.js 16 的 monorepo（网店在 `storefront/`，面板在 `backoffice/`），共用代码在 `packages/shared/`，Supabase（带 RLS 的 Postgres）和 Tailwind。代码用西班牙语编写，带注释。”
2. 你的生意：卖什么、怎么交付和收款、需要改什么。
3. 项目的规则：`docs/DECISIONES.md` 和 `docs/MAPA.md`（谁依赖谁）。
4. 哪些不能动：“不要动总额的计算”“不要改权限”。

### 不同的改动，该提供哪些文件

| 改动 | 文件 | 要求它遵守什么 |
|---|---|---|
| 颜色、字体、主题 | `packages/shared/apariencia.ts`，以及每个应用的 `globals.css` 和 `lib/fuentes.ts` | 对比度 4.5:1（运行 `npm test`），用 token，不写死颜色 |
| 文字、分类、用词 | `packages/shared/nichos.ts`、`packages/shared/site-config.ts` | 预设要保持完整（`npm test` 会检查） |
| 新的生意类型 | `packages/shared/nichos.ts` 和第 [12](#12-生意类型与无代码定制) 节 | 加到 `NOMBRES_NICHO` 里 |
| 商品或订单里的新字段 | 表单（`backoffice/components/...`）、action（`backoffice/app/actions/products.ts` 或 `orders.ts`）、需要时加上 `storefront/app/actions/checkout.ts`、`supabase/migrations/` 里的一个新迁移，以及 `packages/shared/database.types.ts` | 新迁移要编号（不要改旧的）、RLS、`npm run sql:instalacion` |
| 某个流程（结账、状态、优惠券、支付） | `docs/MAPA.md`，以及 `packages/shared/estados-pedido.ts`、`cupones.ts`、`dinero.ts` 或 `pagos-config.ts` 和对应的测试 | 规则要放在 `packages/shared` 里并带测试；总额由服务器计算 |
| AI 助手知道的内容，或新的服务商 | `packages/shared/asistente.ts` 和 `asistente.test.ts`，以及第 [19](#19-ai-助手) 节 | 不给工具，不给数据库访问权；各角色的指南要和菜单一致 |

> [!WARNING]
> 绝不要粘贴 `.env`、`SUPABASE_SERVICE_ROLE_KEY`、Stripe 或 Mercado Pago 的密钥、数据库备份或顾客数据。AI 不需要这些。

### 指令示例

**颜色**

```text
我在用 Tienda Abierta（Next.js + Tailwind）。附上 packages/shared/apariencia.ts。
请为一家卖天然产品的网店新增主题 "Olivo"：强调色用橄榄绿，
背景用浅沙色，标题用 Fraunces，正文用 Manrope，每行 3 件商品。
遵守 TEMAS 的格式，对比度 4.5:1 或更高。只改这个文件，
并给新增的内容写注释。
```

**文字**

```text
附上 packages/shared/nichos.ts。请为普埃布拉的一家陶艺工作室，重写预设
`artesanias` 的标语、描述和分类。语气温暖、清楚。
保持预设的结构不变，让 `npm test` 能通过。
```

**新的生意类型**

```text
我想用 Tienda Abierta 开花店。附上 nichos.ts 和技术手册第 12 节。
请创建预设 `floreria`（分类、名为“大小”的规格、详情页板块
和建议的交付方式），加到 NOMBRES_NICHO 里，并告诉我要运行哪些测试。
```

**新字段**

```text
我需要在每张订单里保存“贺卡留言”。附上
storefront/app/actions/checkout.ts、结账表单，以及面板里的
订单详情。请先提出方案（新迁移、校验、结账、面板），
然后再写带注释的代码、迁移和一个测试。
```

**流程**

```text
附上 docs/MAPA.md 和 packages/shared/cupones.ts 及其测试。我想要
只适用于某个分类的优惠券。改动任何东西之前，
请先根据地图说明会影响哪些文件。
```

### 怎么核对 AI 改了什么

| 检查 | 怎么做 |
|---|---|
| 只改了要求的内容 | `git diff`，或 pull request 的改动视图 |
| 能通过编译 | `npm run type-check`、`npm run lint` 和 `npm run build` |
| 业务规则 | `npm test` |
| 还影响到什么 | `npm run impacto -- <archivo>`（[第 9 节](#9-依赖地图与-npm-run-impacto)）和 `npm run mapa:check` |
| 数据库权限 | 如果动了迁移：`npm run sql:instalacion:check` 和 RLS 测试 |
| 页面 | e2e 测试（[第 10 节](#10-测试与自动检查)），再亲自在手机和电脑上看一遍 |
| 机密信息 | diff 里没有密钥或密码 |

> [!TIP]
> 在分支上修改，再开一个 pull request：改动进入 `main` 之前，CI 会跑完所有检查。如果有失败，把完整的错误信息发给 AI。

---

## 19. AI 助手

面板里供团队使用的聊天窗口：讲解每个页面怎么用，帮忙写文案（商品描述、通知、给顾客的回复）。默认**关闭**。用面板的环境变量开启，支持 OpenAI、任何兼容的 API、Claude（Anthropic）、Gemini 或自有模型。

| 部分 | 文件 |
|---|---|
| 规则：配置、各服务商的请求、各角色的指南、防护措施 | `packages/shared/asistente.ts`（测试在 `asistente.test.ts`） |
| 调用服务商的 API | `backoffice/app/api/asistente/route.ts` |
| 读取变量 | `backoffice/lib/asistente.ts` |
| 每人的使用限额 | `backoffice/lib/limite-uso.ts` |
| 按钮和侧边窗口 | `backoffice/components/asistente/asistente.tsx`（在 `app/(dashboard)/layout.tsx` 里挂载） |
| 端到端测试 | `e2e/pruebas/27-asistente.spec.ts` |

### 19.1 它做什么，不做什么

以 `packages/shared/asistente.ts` 里的 `CAPACIDADES_ASISTENTE` 为准，有一个测试确保它一直如此：

| 做 | 不做 |
|---|---|
| 用文字回答 | 不执行操作：没有向模型声明任何工具（*tools*、*functions*） |
| 讲解当前账号的角色能用的页面 | 不创建、修改或删除系统里的任何东西 |
| 帮忙写文案 | 不读取数据库：看不到真实的订单、商品或顾客 |
| 标签页开着时，记得当前对话 | 不在服务器上保存对话，也不在不同的人之间共享记忆 |

服务商只会收到：用户写的内容（对话中最近 12 条消息）、店名、生意类型的用词（商品类型、规格的叫法、示例分类）、账号是管理员还是员工、当前所在的页面，以及该角色所能用页面的指南。绝不会收到用户的邮箱、密钥或数据库里的数据。

使用示例（实际回答取决于模型）：

```text
用户：已经确认的订单怎么取消？
助手：1. 打开“订单”，进入那张订单。
      2. 在“订单状态”里选“取消订单”（已交付之前都可以）。
      3. 库存会自动退回。
```

如果有人问“今天有多少订单？”，助手会回答它看不到数据，并告诉对方去哪个页面查看（概览）。

### 19.2 变量

只在**面板**里设置。没有一个以 `NEXT_PUBLIC_` 开头，所以都不会进到浏览器里。`backoffice/.env.example` 里有注释说明。和其他变量一样，重启或重新部署面板后，托管平台才会让它们生效。

| 变量 | 用途 | 默认值 | 保密？ |
|---|---|---|---|
| `ASISTENTE_PROVEEDOR` | `desactivado`、`openai`、`anthropic`、`gemini` 或 `demo`。无法识别的值按 `desactivado` 处理 | `desactivado` | 否 |
| `ASISTENTE_MODELO` | 模型名称，照服务商要求的写法填。除 `demo` 外必填 | （空） | 否 |
| `ASISTENTE_LLAVE` | API 密钥。`anthropic` 和 `gemini` 必填；`openai` 可选（本地模型用不到） | （空） | **是** |
| `ASISTENTE_URL` | API 的基础地址，末尾不带 `/`。必须以 `http://` 或 `https://` 开头 | 服务商自己的：`https://api.openai.com/v1`、`https://api.anthropic.com/v1` 或 `https://generativelanguage.googleapis.com/v1beta` | 否 |
| `ASISTENTE_MAX_TOKENS` | 每次回答的最大长度，按 token 计（正整数，上限 8000）。不正常的值会被忽略 | `800` | 否 |

就算缺了什么，面板也不会挂：助手保持关闭，管理员打开它就能看到缺什么（例如“变量 ASISTENTE_MODELO 里缺少模型名称。”）。

### 19.3 用各家服务商开启

示例里的模型名称是泛指的：请到各服务商的文档里查当前可用的名称，并原样填写。真实的密钥只能放在托管平台里，绝不要放进仓库。

**OpenAI**

```bash
ASISTENTE_PROVEEDOR=openai
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

**任何兼容 OpenAI 的 API**（OpenRouter、Groq、Together、Mistral、DeepSeek……）。用 `openai`，再修改 `ASISTENTE_URL`：

```bash
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=https://openrouter.ai/api/v1
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

| 服务商 | `ASISTENTE_URL` 示例 |
|---|---|
| OpenRouter | `https://openrouter.ai/api/v1` |
| Groq | `https://api.groq.com/openai/v1` |
| Together | `https://api.together.xyz/v1` |
| Mistral | `https://api.mistral.ai/v1` |
| DeepSeek | `https://api.deepseek.com/v1` |

请在服务商的文档里核对 URL。面板会在后面加上 `/chat/completions`。使用 OpenAI 官方 API 时，token 上限以 `max_completion_tokens` 发送；使用兼容的 API 时，以 `max_tokens` 发送。

**Anthropic (Claude)**

```bash
ASISTENTE_PROVEEDOR=anthropic
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

**Gemini (Google)**

```bash
ASISTENTE_PROVEEDOR=gemini
ASISTENTE_MODELO=nombre-del-modelo     # 也接受 "models/nombre-del-modelo"
ASISTENTE_LLAVE=tu-llave-aqui
```

**自有或本地模型。** Ollama、LM Studio、vLLM 和 llama.cpp 使用和 OpenAI 相同的接口，所以用 `openai`，填上它们的 URL，不用密钥：

```bash
# Ollama：先在服务器上下载模型
#   ollama pull <modelo>
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:11434/v1
ASISTENTE_MODELO=<modelo>
```

```bash
# LM Studio：加载一个模型，并启动它的本地服务器
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:1234/v1
ASISTENTE_MODELO=identificador-que-muestra-lm-studio
```

```bash
# vLLM（vllm serve <modelo>，端口 8000）或 llama.cpp（llama-server，端口 8080）
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:8000/v1      # llama.cpp：http://localhost:8080/v1
ASISTENTE_MODELO=<modelo>
# ASISTENTE_LLAVE=tu-llave-aqui             # 只有启动服务器时设了密钥才需要
```

> [!IMPORTANT]
> “本地”指的是**运行面板的那台服务器**，不是你的电脑。如果面板在云端托管平台（Vercel、Render……）上，`localhost` 就是那个平台，那里没有 Ollama：URL 必须能从托管平台访问到。如果面板和模型在同一台服务器或同一个 Docker 网络里，用 `localhost` 或服务名（`http://ollama:11434/v1`）。Ollama 不要求密钥：如果要把它暴露到互联网上，请在前面加一层要求密钥的服务，并把密钥写进 `ASISTENTE_LLAVE`（以 `Authorization: Bearer` 发送）。

模型在 `localhost`、内网（10.x、172.16 至 31.x、192.168.x）、不带点的主机名或 `.local` 上时，面板的提示会说，输入的内容“在你所在组织的服务器上处理”（`esProveedorLocal`）。用云端服务商时，会说“发送给你所在组织配置的 AI 服务商”。

### 19.4 demo 模式与关闭模式

| 模式 | 怎么设置 | 会怎样 |
|---|---|---|
| `desactivado` | `ASISTENTE_PROVEEDOR` 留空、设为 `desactivado`，或是无法识别的值。缺少模型或密钥时也一样 | 员工看不到按钮。管理员看得到，里面会说明缺什么、怎么开启。`/api/asistente` 返回 503 |
| `demo` | `ASISTENTE_PROVEEDOR=demo`（不用模型和密钥） | 返回一段重复问题的固定文字，不联网，也不用模型。用来测试页面、跑 CI（`.github/workflows/ci.yml`）和拍手册截图。API 的防护措施同样有效 |

demo 模式的回答：

```text
测试回答（demo 模式）：助手运行正常，但没有询问任何 AI 模型。
你的问题是：“‘待处理’是什么意思？”。要得到真正的回答，
请在 ASISTENTE_PROVEEDOR 里配置服务商。
```

### 19.5 一个问题的处理过程

```mermaid
flowchart TD
  N["浏览器：助手窗口"] -->|"POST /api/asistente"| O{"Origin 是面板吗？"}
  O -- 否 --> X1["403"]
  O -- 是 --> S{"是已登录的团队成员吗？"}
  S -- 否 --> X2["401 或 403"]
  S -- 是 --> C{"配置好了吗？"}
  C -- 否 --> X3["503"]
  C -- 是 --> V{"是 JSON、不超过 64 KB、消息有效，并且没超过每分钟限额？"}
  V -- 否 --> X4["415、413、400 或 429"]
  V -- 是 --> M{"是 demo 模式吗？"}
  M -- 是 --> DM["固定文字，不联网"]
  M -- 否 --> I["系统指令，附上登录角色的指南"]
  I --> P["AI 服务商，最多 30 秒"]
  P --> T["只取文字"]
  T --> R["带 no-store 的 JSON 响应"]
  DM --> R
  R --> N
```

### 19.6 安全与隐私

最主要的防线是**没有东西可偷**：助手没有工具，不读数据库，密钥也从不进入模型看得到的内容。就算有人“说服”了模型，它能做的、能看到的，也不会比那个人本来就能看到的更多。其他防线各有各的测试（`npm test` 会运行 `packages/shared/asistente.test.ts`；e2e 测试是 `e2e/pruebas/27-asistente.spec.ts`）。“测试”一列写的是代码里的西班牙语原名，括号里是中文意思：

| 防护 | 工作方式 | 测试 |
|---|---|---|
| 服务器端按角色控制权限 | 必须是已登录的团队成员（`leerSesionStaff`）：没登录返回 401，不是团队账号返回 403。角色取自登录会话（`rolDelPanel`），绝不取自浏览器；未知的值按 `staff` 处理。发给员工的内容里没有“外观”和“设置”的指南；如果员工请求管理员页面的路径，收到的是“概览”的指南 | "un rol desconocido se trata como staff"（未知角色按 staff 处理）、"el personal (staff) no recibe Apariencia ni Configuración"（员工（staff）收不到外观和设置）、"si el personal manda una ruta de administración…"（如果员工发送管理员路径……）、"solo administración: /apariencia y /settings…"（仅限管理员：/apariencia 和 /settings……）；e2e："sin sesión la API del asistente responde 401"（没登录时助手 API 返回 401）和"mandar proveedor, url o rol en el cuerpo no cambia nada"（在请求体里发送服务商、url 或角色不会改变任何东西） |
| 没有工具，也没有操作 | 任何请求都不带 `tools`、`functions`、`tool_choice`，也不带 Claude 和 Gemini 里的同类字段。如果服务商要求使用工具，`leerRespuesta` 会忽略，只取文字 | "capacidades: solo responde texto…"（能力：只用文字回答……）、"ninguna petición declara herramientas…"（任何请求都不声明工具……）、"si el proveedor pide usar una herramienta, se ignora"（服务商要求使用工具时，予以忽略） |
| *Prompt injection* | 请求体里只读取 `mensajes` 和 `ruta`；每条消息只能来自 `usuario` 或 `asistente`（谁也没法混入系统消息）。浏览器发来的路径不会进入指令（写入的是指南里的路径）。指令里还带有安全规则（`REGLAS_SEGURIDAD`），作为额外的一层 | "validarMensajes ignora campos extra del cuerpo…"（validarMensajes 忽略请求体里多余的字段……）、"los mensajes solo pueden ser de usuario o asistente…"（消息只能来自用户或助手……）、"la ruta que manda el navegador no entra en las instrucciones"（浏览器发来的路径不进入指令）、"las instrucciones traen la sección de Seguridad"（指令带有安全部分） |
| 用 `Origin` 防 CSRF | 如果浏览器发送了 `Origin`，它的主机必须是面板的主机（`Host` 或 `X-Forwarded-Host`），否则返回 403 | "CSRF: un Origin de otro sitio se rechaza…"（CSRF：拒绝来自其他网站的 Origin……）；e2e："la API rechaza lo que no es JSON (415), cuerpos enormes (413) y otros sitios (403)"（API 拒绝非 JSON、超大请求体和其他网站） |
| 415 | 只接受 `Content-Type: application/json` | "solo se acepta Content-Type: application/json"（只接受 Content-Type: application/json）；同一个 e2e |
| 413 | 请求体超过 64 KB，按实际字节计算，即使 `Content-Length` 谎报 | "cuerpo: se lee si cabe; null si pasa de 64 KB…"（请求体：放得下就读取；超过 64 KB 返回 null……）；同一个 e2e |
| 400 | JSON 损坏、没有消息、超过 20 条消息、消息为空或超过 2000 个字符，或者最后一条不是用户发的 | "rechaza cuerpos y mensajes inválidos"（拒绝无效的请求体和消息）、"máximo 20 mensajes"（最多 20 条消息）；e2e："la API rechaza mensajes inválidos"（API 拒绝无效消息） |
| 429 | 每人每分钟超过 20 条消息（按 `user_id` 计数，各人互不影响） | "el límite de uso cuenta por persona y se reinicia con la ventana"（使用限额按人计数，时间窗口过后重置） |
| `no-store` | 所有响应都带 `Cache-Control: no-store` 和 `X-Content-Type-Options: nosniff` | 415/413/403 的 e2e，以及"mandar proveedor, url o rol…" |
| XSS | 消息由 React 作为纯文本显示，不会转换成 HTML（也不转换 Markdown） | e2e："XSS: el código que se escribe se muestra como texto y no se ejecuta"（XSS：输入的代码作为文本显示，不会执行） |
| SSRF | 服务商、URL 和模型只取自服务器变量；请求体里的 `url` 字段会被忽略 | "SSRF: un campo url en el cuerpo no cambia a dónde se llama"（SSRF：请求体里的 url 字段不会改变调用地址）；e2e："mandar proveedor, url o rol…" |
| 密钥不进日志 | 密钥只放在请求头里（绝不放在 URL、请求体或指令里）。控制台里会记录状态码，以及服务商错误信息中最多 500 个字符，并去掉密钥（`detalleParaConsola`）；网络出错时只记录主机名。绝不记录消息内容 | "la llave nunca va en la URL"（密钥绝不出现在 URL 里）、"la llave solo va en los encabezados…"（密钥只出现在请求头里……）、"detalleParaConsola quita la llave y recorta…"（detalleParaConsola 去掉密钥并截断……） |

其他上限：只把最近 12 条消息发给服务商，每次回答受 `ASISTENTE_MAX_TOKENS` 限制，最长等待 30 秒（之后返回 504）。

> [!NOTE]
> 每分钟 20 条消息的限额记在**每个进程的内存里**（`backoffice/lib/limite-uso.ts`）。在 serverless 托管平台上，每个实例各算各的，所以实际限额可能会高一些。对内部面板来说够用了；如果需要精确的限额，把计数存到 Redis 或数据库里。

隐私：面板会请团队不要输入顾客的个人信息，指令里也要求模型不要复述。使用云端服务商时，输入的内容会离开系统，发给那家服务商，并受其条款约束；如果不合适，请用自有模型。

### 19.7 如果不正常

| 看到的情况 | 检查什么 |
|---|---|
| 员工看不到**助手**按钮 | 没有开启。用管理员账号登录并打开按钮，它会说明缺什么 |
| “助手无法回答。请检查服务商的配置。”（502） | 面板的控制台会显示 `[asistente] <proveedor> respondió <código>: …`。401 或 403 通常是密钥的问题；404 通常是模型名称或 URL 的问题 |
| 等了很久，出现同样的错误（504） | 服务商 30 秒内没有响应：本地模型太慢，或者托管平台访问不到那个 URL |
| “你连续发送了太多消息。请等一分钟。”（429） | 每人的限额；会自动恢复 |

### 19.8 修改助手知道的内容，或添加服务商

**指南的文字。** 模型对面板的所有“了解”都在 `packages/shared/asistente.ts` 里：

- `GUIA_PANEL`：每个页面一项（`ruta`、`titulo`、`ayuda`）。新增或修改页面时，要在这里更新对应的文字。菜单里标为仅限管理员的栏目（`components/layout/sidebar.tsx` 和 `requireAdmin()`），在这里也要标上 `soloAdmin: true`，并更新 "solo administración: /apariencia y /settings…" 这个测试。
- `instruccionesSistema()`：自我介绍、生意类型和通用规则。
- `REGLAS_SEGURIDAD`：不要删除；有一个测试会检查它们是否还在指令里。
- 空白对话里的示例问题在 `backoffice/components/asistente/asistente.tsx` 的 `SUGERENCIAS` 里。

之后运行 `npm test` 和 `npm run mapa:check`。

**添加其他服务商。** 如果它支持 OpenAI 的格式（Chat Completions），就不用写代码：用 `openai`，填上它的 `ASISTENTE_URL`。如果不支持：

1. 把它加到 `PROVEEDORES_ASISTENTE`，把地址加到 `URL_POR_DEFECTO`。
2. 在 `leerConfigAsistente` 里决定是否必须有密钥。
3. 在 `armarPeticion` 里加上它的分支（不带工具，密钥只放在请求头里），在 `leerRespuesta` 里也加上（只取文字）。
4. 在 `asistente.test.ts` 里测试它的请求格式和响应读取，并把它加到 `configs`，让工具和密钥的测试覆盖到它。
5. 在 `backoffice/.env.example` 和本节里写上说明。
6. 运行 `npm test`、`npm run type-check` 和 `npm run mapa:check`（如果失败，运行 `npm run mapa`）。

---

## 20. 语言

两个应用、手册和 README 都有西班牙语（原文）、英语、简体中文、日语、巴西葡萄牙语和德语版本，另有简短的变体 `es-419`、`en-GB` 和 `pt-PT`。完整说明见 [scripts/idiomas/README.md](../../scripts/idiomas/README.md)。

**使用哪种语言**，按以下顺序决定：

1. 用户保存在自己账号里的语言。登录后（网店的顾客或面板的团队成员），选择器会把语言保存到 `idioma_usuario` 表（迁移 008），在任何设备上登录都会看到同样的语言。
2. 用户在选择器里选的语言（网店的页脚；面板的菜单、登录页和 `/instalar`），未登录也可以。它保存在浏览器的 cookie `idioma` 里一年，每个应用的域名各存一份。
3. 平台通用语言，由管理员在**面板 → 设置**中设定（`app_config` 的键 `idioma_general`）。
4. 安装时的备用设置 `IDIOMA_POR_DEFECTO`：`es-MX`、`es-419`、`en`、`en-GB`、`zh-CN`、`ja`、`pt-BR`、`pt-PT` 或 `de`。无法识别的值会被忽略。
5. 如果也没有设定，就用 `es-MX`。

账号语言如何生效：当 cookie `idioma_sync` 不属于当前用户时，每个应用的 `proxy.ts` 会读取 `idioma_usuario`，并把语言复制到 cookie `idioma` 里；`idioma_sync` 有效期为 10 分钟。这样不必每打开一页就查询数据库，在另一台设备上登录会立即用上自己的语言，在另一台设备上做的更改最多 10 分钟就会同步过来。平台通用语言用公开密钥读取，并像外观设置一样缓存 10 秒。

不会根据浏览器自动判断。网店和面板要设置相同的 `IDIOMA_POR_DEFECTO`，修改后需要重新部署。Slack 通知使用平台通用语言（没有设定时用 `IDIOMA_POR_DEFECTO`）。账号邮件来自 Supabase 的模板，每个安装只有一套模板，所以不会跟随每个人的语言，也不会跟随平台通用语言（[docs/correos/README.md](correos/README.md)）。货币和时区不随语言改变。

管理员不能更改其他人的语言，这是有意的设计：语言是每个人自己的偏好，在网店里顾客的语言由顾客自己决定。`idioma_usuario` 的策略只允许每个人读写自己的那一行。

**修正翻译。**

- 界面：在 `packages/shared/idiomas/<LANG>.json` 里找到这段文字。键是西班牙语原文（`||` 后面的是上下文）；只改值，不要动 `{variables}` 和 `<1>…</1>` 标记。`es-419`、`en-GB` 和 `pt-PT` 只包含不同的部分，其余沿用上级语言。改完运行 `npm run idiomas:revisa`。
- 手册和 README：修改 `docs/<idioma>/…` 或 `README.<idioma>.md`，再运行 `node scripts/idiomas/revisa-idiomas.mjs <archivo> --sellar` 更新校验标记。
- 如果你不打算自己改，就提一个 issue，写明语言、页面、现在的文字和你的建议。

---

## 系统要求与兼容设备（概要）

**使用方面（顾客和团队）。** 用浏览器就行，什么都不用装。任何操作系统都能用（Windows、macOS、Linux、ChromeOS、Android、iOS 和 iPadOS），只要浏览器不低于以下版本：

| 浏览器 | 最低版本 | 实际情况 |
|---|---|---|
| Chrome / Edge（以及基于 Chromium 的浏览器：Brave、Opera、较新的 Samsung Internet） | 111（2023 年 3 月） | 装有最新版 Chrome 的 Android 手机 |
| Firefox | 111（2023 年 3 月） | |
| Safari | 16.4（2023 年 3 月） | iOS/iPadOS 16.4 或更高版本的 iPhone 和 iPad；iPhone 上所有浏览器用的都是 Safari 引擎 |

这些版本来自 Next.js 16 的要求（[支持的浏览器](https://nextjs.org/docs/architecture/supported-browsers)），写在 `storefront/package.json` 和 `backoffice/package.json` 的 `browserslist` 里。Internet Explorer 和更旧的浏览器不能用。

**屏幕。** 从 360 px 宽的手机到大显示器，界面都能适配：手机上用 ☰ 按钮打开面板菜单，结账和表单变成单列，表格可以左右滑动。面板（订单、库存、商品）在平板或电脑上用着舒服，手机上也能用；一台横屏平板就够了。它不是应用商店里的 app（也不是 PWA）：直接用浏览器打开，还可以在主屏幕上加个快捷方式。

**安装与托管方面。**

- 服务器：任何能运行 **Node.js 20.9 或更高版本**的托管平台（推荐 22 LTS），支持 Linux、macOS 或 Windows，x64 或 ARM64 处理器。项目本身没有最低架构要求，以 Node.js 为准（[支持的平台](https://github.com/nodejs/node/blob/main/BUILDING.md#platform-list)）。
- 数据库：一个 Supabase 项目（免费或付费套餐）。
- 开发环境：Node.js 20.9+、npm、Git；本地数据库还需要 Supabase CLI 和 Docker。
