<!-- fuente: README.md 1963ec06b7e4 -->
# Tienda Abierta

[Español](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md) · [Português](README.pt-BR.md) · [Deutsch](README.de.md)

> Tienda Abierta 是西班牙语，意思是“开放商店”。应用界面，以及文中链接的手册和截图目前仍是西班牙语，正在翻译中。如果哪里读起来别扭，欢迎提 issue 告诉我们怎么改。

![一家街坊小店，手机上显示着它的商品目录，旁边是带示例数据的订单面板](./docs/img/portada.png)

**你的网店和管理面板，装好就能开卖。** 商品目录、购物车、支持优惠券的结账、顾客账号，再加一个管理订单、库存和商品的面板。安装不用写代码，能适配你的生意类型，在线支付可开可不开。

> **30 秒了解**
> - **这是什么**：一个开源网店，自带管理面板（订单、库存、商品、优惠券）。
> - **给谁用**：在 WhatsApp 或社交网络上卖货、想有自己网店的小商家，以及帮他们安装的人。
> - **怎么装**：在 Supabase 里粘贴一个 SQL 文件，再点按钮发布两个应用（[无需编程](#无需编程店主)）。
> - **如果你写代码，或者你是 AI 代理**：从 [AGENTS.md](./AGENTS.md) 开始（还有 [llms.txt](./llms.txt)）。

| 顾客看到的网店 | 你处理订单的面板 |
|---|---|
| ![网店首页](./docs/img/escritorio/tienda-inicio.png) | ![管理面板](./docs/img/escritorio/panel-inicio.png) |

> [Strivark](https://strivark.com) 的开源项目，作者 [Azahid García](https://github.com/AzahidGarcia)（MIT 许可证）。截图都是真实界面，使用示例数据和虚构姓名。

**目录**：[适合谁用](#适合谁用) · [包含哪些功能](#包含哪些功能) · [界面截图](#界面截图) · [外观](#打造你自己的外观) · [AI 助手](#ai-助手可选) · [借助 AI](#借助-ai-进行定制) · [工作原理](#一分钟看懂工作原理) · [无需编程的安装方法](#无需编程店主) · [开发者指南](#开发者指南) · [系统要求](#系统要求与兼容设备) · [手册](#手册) · [许可证](#许可证)

---

## 适合谁用

| 如果你是…… | 可以用它来…… |
|---|---|
| 在 WhatsApp 或社交网络上卖货的小商家 | 把商品目录、购物车和订单放在一处，井井有条。 |
| 在附近送货的店 | 只接你配送范围内街区的送货订单。 |
| 发货到全国的品牌 | 收取固定运费，愿意的话还可以在线收款。 |
| 开发者或外包公司 | 从一个经过测试的底子出发，客户缺什么再加什么。 |

**自带的生意类型**（用一个变量选择，不用动代码）：

| 类型 | 分类示例 | 规格的叫法 |
|---|---|---|
| 通用 | 新品、热销、优惠、套装 | 规格 |
| 食品饮料 | 烘焙、食材、饮料、套装 | 规格 |
| 服装配饰 | 女装、男装、童装、配饰 | 尺码 |
| 手工艺品与礼品 | 纺织、陶瓷、木器、礼品 | 款式 |
| 杂货 | 食材、饮料、清洁用品、零食 | 规格 |
| 美妆 | 护肤、护发、彩妆、套盒 | 规格 |

---

## 包含哪些功能

| 给顾客 | 给你的团队 |
|---|---|
| 带分类和商品详情页的目录 | 管理面板：当天的订单和收入、库存预警 |
| 保存在浏览器里的购物车 | 可按状态筛选的订单，带完整详情 |
| 结账时有三种交付方式：按区域送货上门、到店自提或全国邮寄 | 一步步推进订单状态；库存自动扣减和退回 |
| 按百分比或固定金额优惠的优惠券 | 商品字段随你的生意类型变化 |
| 用 Stripe 或 Mercado Pago 在线支付（可选），或者“付款事宜我们会联系你” | 库存调整有记录，售罄可自动隐藏 |
| 可选的顾客账号：历史订单、订单详情，还能取消待处理的订单 | 优惠券、顾客、首页文字和配送区域 |
| 填入你自己信息的隐私声明 | `/instalar`：检查安装情况，并创建第一个账号 |
| 属于你自己的外观：颜色、字体和首页 | 带预览和 5 个主题的外观编辑器 |
| | 可选的 AI 助手：讲解面板用法，帮忙写文案（OpenAI、Claude、Gemini 或自有模型） |

手机、平板和电脑都能用，操作系统不限，只要浏览器够新（[系统要求](#系统要求与兼容设备)）。已在 Chromium、Firefox 和 Safari 上做过端到端测试，覆盖手机、平板和电脑（[测试](./e2e/README.md)）。

---

## 界面截图

**购物**

| 商品目录（Catálogo） | 商品页与购物车（Carrito） | 结账（Checkout）：交付与付款 |
|---|---|---|
| ![商品目录](./docs/img/escritorio/tienda-catalogo.png) | ![购物车](./docs/img/escritorio/tienda-carrito.png) | ![结账](./docs/img/escritorio/checkout-6-pago-en-linea.png) |

**接单**

| 订单（Pedidos） | 订单详情 | 库存（Inventario） |
|---|---|---|
| ![订单](./docs/img/escritorio/panel-pedidos.png) | ![订单详情](./docs/img/escritorio/panel-pedido-detalle.png) | ![调整库存](./docs/img/escritorio/panel-inventario-ajustar.png) |

**手机端**

| 网店 | 结账 | 我的订单（Mis pedidos） | 面板（Panel） |
|---|---|---|---|
| <img src="./docs/img/celular/tienda-catalogo.png" width="180" alt="手机端商品目录"> | <img src="./docs/img/celular/checkout-4-recoger.png" width="180" alt="手机端结账"> | <img src="./docs/img/celular/cuenta-pedidos.png" width="180" alt="手机端我的订单"> | <img src="./docs/img/celular/panel-pedido-detalle.png" width="180" alt="手机端面板"> |

所有页面的分步说明都在[用户手册](./docs/manual-usuario.md)里。

---

## 打造你自己的外观

网店不带任何人的品牌：在**面板 → 外观**（Panel → Apariencia）里选一个主题，再调成你自己的风格，不用写代码。保存前就能看到效果，保存后网店几秒内更新。

| 亚麻 Lino（默认） | 石墨 Grafito | 森林 Bosque | 珊瑚 Coral |
|---|---|---|---|
| ![Lino 主题](./docs/img/escritorio/tienda-inicio.png) | ![Grafito 主题](./docs/img/escritorio/tema-grafito.png) | ![Bosque 主题](./docs/img/escritorio/tema-bosque.png) | ![Coral 主题](./docs/img/escritorio/tema-coral.png) |

![带预览的外观编辑器](./docs/img/escritorio/apariencia-1-tema.png)

| 谁来改 | 能改什么 | 在哪里改 |
|---|---|---|
| 不写代码 | 主题、5 种颜色、标题和正文字体、字母大写、圆角、每行商品数、首页板块的顺序和显示 | 面板 → 外观（[手册](./docs/manual-usuario.md#apariencia-solo-administración)） |
| 写代码 | 新主题、新字体、新的首页板块、设计 token | `packages/shared/apariencia.ts`，以及每个应用的 `globals.css` 和 `lib/fuentes.ts`（[技术手册](./docs/manual-tecnico.md#17-apariencia-temas-y-tokens-de-diseño)） |

颜色看不清时（对比度低于 4.5:1），编辑器会提醒；颜色值写错了，它会拒绝。只有管理员能保存修改。

---

## AI 助手（可选）

面板里的聊天窗口，会告诉团队每个页面怎么用，也能帮忙写商品描述、通知和回复。默认关闭，用面板应用的变量开启：可以接 OpenAI 或任何兼容的 API、Claude、Gemini，也可以用自有模型（Ollama、LM Studio）。它只回复文字：不读取数据库，不做任何改动，也只了解各账号角色能用的那些页面。

![面板里的 AI 助手（测试模式）](./docs/img/escritorio/asistente.png)

变量、服务商和防护措施：[技术手册第 19 节](./docs/manual-tecnico.md#19-asistente-de-ia)。

---

## 借助 AI 进行定制

任何 AI 助手（ChatGPT、Claude、Gemini、Copilot 等）都能帮你改文字、颜色、生意类型、字段或流程。把背景讲清楚，效果会更好：你卖什么、想改什么，再附上相关文件。

| 我想改…… | 要发给 AI 的文件 |
|---|---|
| 颜色和字体 | `packages/shared/apariencia.ts`、`storefront/app/globals.css` |
| 文字、分类或生意类型 | `packages/shared/nichos.ts`、`packages/shared/site-config.ts` |
| 商品或订单里的某个字段 | 对应的表单、它在 `backoffice/app/actions/` 里的 action，以及一个新的迁移文件 |
| 某个流程（结账、状态、优惠券） | `docs/MAPA.md`，以及 `packages/shared/` 里的规则和测试 |

发布 AI 的改动之前：检查 diff，运行 `npm test`、`npm run type-check` 和 e2e 测试，再开一个分支试一遍。完整指南附有可以直接复制的指令示例：不写代码的看[用户手册](./docs/manual-usuario.md#cómo-pedirle-a-una-ia-que-te-ayude-a-editarlo-o-adaptarlo-a-tu-negocio)，写代码的看[技术手册](./docs/manual-tecnico.md#18-cómo-pedirle-a-una-ia-que-te-ayude-a-editarlo-o-adaptarlo-a-tu-negocio)。

---

## 一分钟看懂工作原理

```mermaid
flowchart LR
  A["顾客挑选商品"] --> B["结账：交付与付款"]
  B -- "我们联系你" --> C["面板中的待处理订单（Pendiente）"]
  B -- "在线支付" --> P["Stripe 或 Mercado Pago"]
  P -- "带签名的通知：已付款" --> C
  C --> D["团队确认：扣减库存"]
  D --> E["备货中（Preparando）"] --> F["已备好（Listo）"] --> G["已交付（Entregado）"]
```

---

## 手册

| 手册 | 写给谁 | 内容 |
|---|---|---|
| [用户手册](./docs/manual-usuario.md) | 顾客、团队和店主 | 每个页面的截图、流程图、角色与权限、各生意类型的示例、故障排查、常见问题和术语表。 |
| [技术手册](./docs/manual-tecnico.md) | 负责安装或维护的人 | 架构图、带截图的安装步骤、变量、邮件、备份、在线支付、AI 助手、测试和技术术语表。 |
| [默认设置的理由](./docs/DECISIONES.md) | 负责定制的人 | 为什么默认这样配置。 |
| [运维](./docs/OPERACION.md) | 负责维护的人 | 备份、监控和恢复。 |

---

## 安装

有两种方式，选适合你的：

| 方式 | 适合谁 | 需要什么 |
|---|---|---|
| [无需编程](#无需编程店主) | 店主：全程在浏览器里点按钮 | GitHub、Supabase 和一家托管平台的账号 |
| [开发者指南](#开发者指南) | 会用终端和 Git 的人 | Node.js 20.9+、Supabase CLI 和 Docker |

---

## 无需编程（店主）

你需要 GitHub、Supabase 和一家托管平台（Vercel 或 Render）的账号。它们都有免费套餐可以起步；开卖之前，请先看[托管平台](#发布到哪里托管平台)的说明。

1. **复制一份项目。** 在 GitHub 上点本仓库的 **Fork** 按钮。下面的部署按钮在本仓库公开时才能用。如果你想从自己的副本部署，把按钮地址里的 `AzahidGarcia` 换成你的 GitHub 用户名。
2. **在 Supabase 创建项目**（免费）：打开 [supabase.com](https://supabase.com)。把数据库密码保存在安全的地方。
3. **创建数据库。** 打开文件 [`supabase/instalacion-completa.sql`](./supabase/instalacion-completa.sql)，全部复制，粘贴到 Supabase > **SQL Editor**，点一次 **Run**，只点一次。应该会显示“Success”。
4. **复制 Supabase 密钥**，位置在 *Project Settings > API*：项目 URL、`anon` 密钥和 `service_role` 密钥（这个要保密）。
5. **发布网店和面板**：点按钮，然后填写表单要求的变量（各变量的含义见[变量](./docs/manual-tecnico.md#5-variables-de-entorno)）。

   | Vercel（每个应用一个按钮） | Render（两个应用一起） |
   |---|---|
   | [![把网店部署到 Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1&root-directory=storefront&project-name=tienda&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_NICHO,NEXT_PUBLIC_NOMBRE_NEGOCIO&envDefaults=%7B%22NEXT_PUBLIC_NICHO%22%3A%22generico%22%7D&envDescription=Llaves%20de%20tu%20proyecto%20de%20Supabase%2C%20el%20tipo%20de%20negocio%20y%20su%20nombre.&envLink=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1%2Fblob%2Fmain%2Fdocs%2Fmanual-tecnico.md%235-variables-de-entorno) 网店<br><br>[![把面板部署到 Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1&root-directory=backoffice&project-name=panel&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_NICHO,NEXT_PUBLIC_NOMBRE_NEGOCIO,CLAVE_INSTALACION&envDefaults=%7B%22NEXT_PUBLIC_NICHO%22%3A%22generico%22%7D&envDescription=Las%20mismas%20llaves%20de%20Supabase%20que%20la%20tienda%20y%20una%20clave%20para%20crear%20la%20primera%20cuenta%20en%20%2Finstalar.&envLink=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1%2Fblob%2Fmain%2Fdocs%2Fmanual-tecnico.md%235-variables-de-entorno) 面板 | [![部署到 Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/AzahidGarcia/tienda-abierta-v1) |

   在面板的表单里，自己编一个**安装密钥**（`CLAVE_INSTALACION`），比如四个随机的词。后面创建账号时会用到。
6. **打开 `/instalar`**，就在你的面板上（例如 `https://tu-panel.vercel.app/instalar`）。你会看到一份带 ✓ 和 ✗ 的清单：变量、数据库、管理员账号、生意类型、交付方式、在线支付和邮件。把标 ✗ 的都改好。
7. **创建管理员账号**，在同一个页面填写：安装密钥、你的姓名、邮箱，以及一个 12 个字符以上的密码。然后从托管平台删除 `CLAVE_INSTALACION`。

   | 6. `/instalar` 检查页 | 7. 第一个账号 |
   |---|---|
   | ![安装检查](./docs/img/instalacion/instalar-1-revision.png) | ![创建第一个账号](./docs/img/instalacion/instalar-2-formulario.png) |
8. **上架商品**，在面板里操作（*商品 > 添加商品*，即 Productos > Agregar producto），再调整*库存*、*内容*（Contenido，首页文字）和*设置*（Configuración，配送区域和运费）。
9. **配置邮件**，让顾客能收到账号确认信（[技术手册第 6 节](./docs/manual-tecnico.md#6-correo-confirmar-cuenta-y-recuperar-contraseña)）。
10. **（可选）开启在线支付**，用 Stripe 或 Mercado Pago：见[在线支付](#在线支付可选)。

开卖之前，请填好隐私声明的信息（`NEXT_PUBLIC_RAZON_SOCIAL`、`NEXT_PUBLIC_DOMICILIO`、`NEXT_PUBLIC_CORREO_PRIVACIDAD`），并**请律师审核**：`/aviso-de-privacidad` 只是模板。

### 发布到哪里（托管平台）

发布到哪里由你决定；任何支持 Node.js 的托管平台都能用。下面是各免费套餐目前的说法（查阅日期：2026 年 12 月 18 日）：

| 托管平台 | 官网的说法 | 来源 |
|---|---|---|
| Vercel Hobby（免费） | 条款写明 Hobby 套餐仅限个人或非商业用途。真正卖货的网店需要 Vercel Pro 或其他平台。 | [Vercel 条款，第 4 节](https://vercel.com/terms) |
| Render Free | 15 分钟没人访问就会休眠，唤醒大约要一分钟；每月免费 750 小时。Render 的原话是：“Do not use them for production applications”。 | [render.com/docs/free](https://render.com/docs/free) |
| Netlify Free | 每月 300 点额度，上限固定，不会自动充值；官方说它适合小型实验。价格页没有提到商业用途。 | [价格](https://netlify.com/pricing)和[额度制套餐](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) |

Netlify 没有一键按钮：用同一个仓库建两个站点，*Base directory* 一个填 `storefront`，另一个填 `backoffice`（[技术手册 4.3](./docs/manual-tecnico.md#43-tienda-y-panel)）。

---

## 系统要求与兼容设备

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

---

## 开发者指南

### 项目结构

| 文件夹 | 是什么 |
|---|---|
| `storefront/` | Next.js 16：公开网店、购物车、结账和顾客账号（端口 3000）。 |
| `backoffice/` | Next.js 16：团队面板，包括订单、库存、商品、优惠券、设置、AI 助手和 `/instalar`（端口 3001）。 |
| `packages/shared/` | 两个应用共用的业务规则（见*代码组织*）。 |
| `supabase/migrations/` | 两个应用共用的表结构、RLS、函数和存储桶。 |
| `supabase/instalacion-completa.sql` | 合并成一个文件的全部迁移（自动生成），不用 CLI 也能安装。 |
| `supabase/seed.sql` | 本地开发用的虚构示例数据（`alimentos` 类型）。 |
| `render.yaml` | 包含两个服务的 Render Blueprint。 |

### 一张订单是怎么走的

1. 购物车存在浏览器里（`localStorage`）。
2. 结账是一个 *server action*：在服务器上重新计算价格、库存、优惠券和**交付方式及其费用**，再用服务密钥创建订单。浏览器从不直接写入订单。
3. 订单进入 `pending` 状态。如果顾客选了**立即在线支付**（Pagar en línea ahora），而且有启用的服务商，服务器就创建收款，并把顾客带到 Stripe 或 Mercado Pago 的页面。只有签名有效且金额一致，服务商的通知（`/api/pagos-en-linea/aviso`）才会标记 `payment_status = paid`。
4. 团队在面板里确认订单并往下推进。每次状态变化（包括顾客取消）都经过数据库里的同一个函数 `cambiar_estado_pedido()`（迁移 004），由它按状态流转表校验；库存自动扣减和退回。

### 代码组织：packages/shared 是规则的唯一来源

每条业务规则只写在**一个文件**里，两个应用都引用它，就像 WMS 里存好的命令：改了规则，网店和面板同时生效。

| 模块（`@tienda/shared/...`） | 里面的规则 |
|---|---|
| `site-config` | 品牌、文字、联系方式、启用的交付方式。优先级：`NEXT_PUBLIC_*` 变量 > 生意类型预设 > 默认值。 |
| `nichos` | 各生意类型的预设：分类、规格、类型、商品板块、标识和建议的交付方式。 |
| `entrega` | `zonas` / `recoger` / `envio` 三种方式、运费和地址校验。 |
| `pagos-config` | 启用了哪个支付服务商，还缺哪些变量（只列名称）。 |
| `firmas-pago` | 校验 Stripe 和 Mercado Pago 的签名（仅服务器端，`node:crypto`）。 |
| `database.types` | 数据库的表、枚举和函数类型。 |
| `dinero` | 分 ↔ 比索换算、`formatCurrency`、折扣。 |
| `cupones` | 优惠券的有效期、使用次数和折扣计算。 |
| `estados-pedido` | 订单状态，以及面板里显示哪些选项。 |
| `rutas` | 邮件链接的安全跳转地址，以及密码最短长度。 |

在线支付的代码在 `storefront/lib/pagos-en-linea/`（通用接口在 `tipos.ts`，每个服务商一个适配器，只用 `fetch`）。订单状态怎么流转，**最终以** SQL 函数 `cambiar_estado_pedido()` 为准。

### 生意类型

`NEXT_PUBLIC_NICHO`（两个应用都要设）用来选择预设。所有内容都可以用变量覆盖（`NEXT_PUBLIC_NOMBRE_NEGOCIO`、`NEXT_PUBLIC_ESLOGAN`、`NEXT_PUBLIC_ENTREGA`……）。

| 生意类型 | 分类示例 | 规格 | 商品详情 | 建议的交付方式 |
|---|---|---|---|---|
| `generico`（默认） | 新品、热销、优惠、套装 | 规格 | 描述、使用方法、注意事项 | 自提、按区域配送 |
| `alimentos` | 烘焙、食材、饮料、套装 | 规格 | 以上内容，外加配料、营养成分表、标识（自家制作、不额外加糖、无防腐剂）和净含量 | 按区域配送、自提 |
| `ropa` | 女装、男装、童装、配饰 | 尺码 | 描述、保养方法、注意事项 | 邮寄、自提 |
| `artesanias` | 纺织、陶瓷、木器、礼品 | 款式 | 描述、保养方法、注意事项 | 邮寄、自提 |
| `abarrotes` | 食材、饮料、清洁用品、零食 | 规格 | 以上内容，外加配料、营养成分表、标识（无糖、无防腐剂）和净含量 | 按区域配送、自提 |
| `belleza` | 护肤、护发、彩妆、套盒 | 规格 | 以上内容，外加成分、“无防腐剂”标识和净含量 | 邮寄、自提 |

要新增一种，在 `packages/shared/nichos.ts` 里复制一份预设就行，不用动数据库（[技术手册第 12 节](./docs/manual-tecnico.md#12-nichos-y-personalización-sin-código)）。

### 命令

在根目录运行（npm workspaces，只有一个 `package-lock.json`）：

```bash
npm install                # 安装全部依赖，并链接 @tienda/shared
npm run dev:tienda         # storefront :3000
npm run dev:panel          # backoffice :3001
npm run build              # 构建两个应用
npm run lint               # 对两个应用运行 ESLint
npm run type-check         # 对两个应用和 packages/shared 运行 TypeScript 检查
npm test                   # packages/shared 的纯函数测试（node --test）
npm run mapa               # 重新生成 docs/MAPA.md
npm run impacto -- <fn>    # 改动某个函数会影响到谁
npm run sql:instalacion    # 重新生成 supabase/instalacion-completa.sql
psql "$DB_URL" -f supabase/tests/rls_test.sql   # 在本地数据库上测试权限（RLS）
```

### 本地启动

环境要求：Node.js ≥ 20.9、[Supabase CLI](https://supabase.com/docs/guides/cli) 和 Docker。

```bash
git clone <este-repo> && cd tienda-abierta-v1
supabase init && supabase start
supabase db reset                        # 迁移 + 示例数据

npm install                              # 只在根目录运行一次
cp storefront/.env.example storefront/.env.local
cp backoffice/.env.example backoffice/.env.local
# 示例数据是一家面包店：在两个 .env.local 里都设置 NEXT_PUBLIC_NICHO=alimentos
npm run dev:tienda                       # storefront 在 :3000
npm run dev:panel                        # backoffice 在 :3001（另开一个终端）
```

示例员工账号：`admin@example.org` / `dev-password-123`（**仅限本地开发**）。

### 业务规则与可追溯性

修改规则之前：

```bash
npm run impacto -- <nombreDeLaFuncion>   # 完整调用链：谁在调用，哪些页面/API 要重新测试
npm run mapa                              # 重新生成 docs/MAPA.md（也列出 SQL 函数、触发器、策略和 .rpc()）
```

[docs/MAPA.md](./docs/MAPA.md) 自动生成，过期了 CI 就会失败；`supabase/instalacion-completa.sql` 也一样。

---

## 在线支付（可选）

默认关闭。要开启的话，在**网店**应用里设置：

```
PAGOS_EN_LINEA=stripe          # 或 mercadopago
NEXT_PUBLIC_SITE_URL=https://tu-tienda.mx
STRIPE_SECRET_KEY=...           # 或 MERCADOPAGO_ACCESS_TOKEN=...
STRIPE_WEBHOOK_SECRET=...       # 或 MERCADOPAGO_WEBHOOK_SECRET=...（推荐）
```

然后在服务商后台登记通知地址：`<url-de-tu-tienda>/api/pagos-en-linea/aviso`。就算漏了什么，网店也不会挂：它会继续运行，只是没有在线支付，并把问题记到日志里。测试密钥、正式模式和手续费：[技术手册第 14 节](./docs/manual-tecnico.md#14-pago-en-línea-opcional)。

## 运维

备份、监控、恢复和数据保留：[docs/OPERACION.md](./docs/OPERACION.md)。

## 安全

见迁移 `003_oss_security_hardening.sql`（对 RLS、函数和 Storage 的加固）和 [SECURITY.md](./SECURITY.md)。

## 许可证

[MIT](./LICENSE)

### 支持这个项目

如果它对你有帮助，可以点本仓库的 **Sponsor** 按钮支持一下（[GitHub Sponsors](https://github.com/sponsors/AzahidGarcia)）。需要定制实施或技术支持，请访问 [strivark.com](https://strivark.com)。
