<!-- fuente: README.md 1963ec06b7e4 -->
# Tienda Abierta

[Español](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · **日本語** · [Português](README.pt-BR.md) · [Deutsch](README.de.md)

> アプリ本体と、リンク先のマニュアル・スクリーンショットは現在スペイン語で、順次翻訳を進めています。不自然な日本語を見つけたら、修正案を添えてissueでお知らせください。

![スマートフォンに商品一覧を表示した街のお店と、サンプルデータが入った注文管理画面](./docs/img/portada.png)

**すぐに販売を始められるネットショップと管理画面**です。Tienda Abierta（スペイン語で「開かれたお店」）には、商品一覧、カート、クーポンが使える購入手続き、お客様アカウントと、注文・在庫・商品の管理画面がそろっています。プログラミングなしでインストールでき、業種に合わせて調整できます。オンライン決済を使うかどうかも自由です。

> **30秒でわかる概要**
> - **どんなもの**：管理画面（注文、在庫、商品、クーポン）つきの、オープンソースのネットショップです。
> - **対象**：WhatsAppやSNSで販売していて、自分のネットショップを持ちたい小さなお店と、その導入を手伝う方。
> - **インストール方法**：SupabaseにSQLファイルを貼り付け、2つのアプリをボタンで公開します（[プログラミングなし](#プログラミングなしでインストールするお店の方向け)）。
> - **開発者やAIエージェントは**：[AGENTS.md](./AGENTS.md)（と[llms.txt](./llms.txt)）から読み始めてください。

| お客様に見えるショップ | 注文に対応する管理画面 |
|---|---|
| ![ショップのトップページ](./docs/img/escritorio/tienda-inicio.png) | ![ダッシュボード](./docs/img/escritorio/panel-inicio.png) |

> [Strivark](https://strivark.com)のオープンソースプロジェクトで、[Azahid García](https://github.com/AzahidGarcia)が開発しています（MITライセンス）。スクリーンショットは実際の画面で、架空の名前のサンプルデータを使っています。

**目次**：[こんな方に](#こんな方に) · [主な機能](#主な機能) · [ギャラリー](#ギャラリー) · [外観](#お店らしい外観に) · [AIアシスタント](#aiアシスタント任意) · [AIの活用](#aiを使ったカスタマイズ) · [仕組み](#1分でわかる仕組み) · [プログラミング不要のインストール](#プログラミングなしでインストールするお店の方向け) · [開発者向け](#開発者向け) · [要件](#動作要件と対応デバイス) · [マニュアル](#マニュアル) · [ライセンス](#ライセンス)

---

## こんな方に

| こんな方なら… | こんなことに役立ちます |
|---|---|
| WhatsAppやSNSで販売している小さなお店 | 商品一覧、カート、注文を1か所で整理。 |
| 近隣に配達しているお店 | 対応できる地区からだけ配達の注文を受け付け。 |
| 全国に発送しているブランド | 送料を一律に設定。希望すればオンライン決済も可能。 |
| 開発者や制作会社 | テスト済みの土台に、クライアントが必要とする機能を追加。 |

**用意されている業種**（環境変数1つで選べます。コードの変更は不要です）：

| 業種 | カテゴリーの例 | バリエーションの呼び方 |
|---|---|---|
| 汎用 | 新着、人気商品、セール、セット | 規格（Presentación） |
| 食品・飲料 | パン、保存食品、飲料、セット | 規格 |
| 衣類・アクセサリー | レディース、メンズ、キッズ、アクセサリー | サイズ（Talla） |
| 工芸品・ギフト | 織物、陶器、木工品、ギフト | モデル（Modelo） |
| 食料品・日用品 | 保存食品、飲料、洗剤・掃除用品、スナック菓子 | 規格 |
| 美容 | スキンケア、ヘアケア、メイク、キット | 規格 |

---

## 主な機能

| お客様向け | スタッフ向け |
|---|---|
| カテゴリーと商品ページのある商品一覧 | ダッシュボード：今日の注文と売上、在庫のアラート |
| ブラウザーに保存されるカート | 状態で絞り込める注文一覧と詳しい注文内容 |
| 3つの受け取り方法を選べる購入手続き：地区別の近隣配達、店頭受け取り、全国配送 | 段階を追った注文状態の変更。在庫は自動で引き落とされ、自動で戻る |
| 割引率または定額のクーポン | 業種に合わせて項目が変わる商品登録 |
| StripeまたはMercado Pagoでのオンライン決済（任意）、または「お支払いについてこちらからご連絡します」 | 調整の記録が残る在庫管理。売り切れたら非表示にする設定も可 |
| 任意のアカウント：注文履歴、注文の詳細、確認待ちの注文のキャンセル | クーポン、お客様、トップページの文言、配達地区の管理 |
| お店の情報を載せたプライバシーポリシー | `/instalar`：インストール状態のチェックと最初のアカウント作成 |
| お店らしい外観：色、フォント、トップページ | プレビューと5つのテーマがある外観エディター |
| | AIアシスタント（任意）：管理画面の使い方の説明と文章づくりの手伝い（OpenAI、Claude、Gemini、または自前のモデル） |

最新のブラウザーがあれば、OSを問わずスマートフォン、タブレット、パソコンで使えます（[要件](#動作要件と対応デバイス)）。Chromium、Firefox、Safariで、スマートフォン、タブレット、パソコンのエンドツーエンドテストを行っています（[テスト](./e2e/README.md)）。

---

## ギャラリー

**買う**

| 商品一覧 | 商品ページとカート | 購入手続き：受け取り方法と支払い |
|---|---|---|
| ![商品一覧](./docs/img/escritorio/tienda-catalogo.png) | ![カート](./docs/img/escritorio/tienda-carrito.png) | ![購入手続き](./docs/img/escritorio/checkout-6-pago-en-linea.png) |

**対応する**

| 注文 | 注文の詳細 | 在庫 |
|---|---|---|
| ![注文](./docs/img/escritorio/panel-pedidos.png) | ![注文の詳細](./docs/img/escritorio/panel-pedido-detalle.png) | ![在庫の調整](./docs/img/escritorio/panel-inventario-ajustar.png) |

**スマートフォンで**

| ショップ | 購入手続き | 自分の注文 | 管理画面 |
|---|---|---|---|
| <img src="./docs/img/celular/tienda-catalogo.png" width="180" alt="スマートフォンで見た商品一覧"> | <img src="./docs/img/celular/checkout-4-recoger.png" width="180" alt="スマートフォンで見た購入手続き"> | <img src="./docs/img/celular/cuenta-pedidos.png" width="180" alt="スマートフォンで見た自分の注文"> | <img src="./docs/img/celular/panel-pedido-detalle.png" width="180" alt="スマートフォンで見た管理画面"> |

すべての画面の使い方は、[ユーザーマニュアル](./docs/manual-usuario.md)で手順を追って説明しています。

---

## お店らしい外観に

ショップに特定のブランドは付いていません。**管理画面 → 外観**（Panel → Apariencia）でテーマを選び、自分のブランドに合わせて調整できます。プログラミングは不要です。保存前に仕上がりを確認でき、ショップには数秒で反映されます。

| リネン（Lino、デフォルト） | グラファイト（Grafito） | フォレスト（Bosque） | コーラル（Coral） |
|---|---|---|---|
| ![リネンのテーマ](./docs/img/escritorio/tienda-inicio.png) | ![グラファイトのテーマ](./docs/img/escritorio/tema-grafito.png) | ![フォレストのテーマ](./docs/img/escritorio/tema-bosque.png) | ![コーラルのテーマ](./docs/img/escritorio/tema-coral.png) |

![プレビューつきの外観エディター](./docs/img/escritorio/apariencia-1-tema.png)

| 方法 | 変更できるもの | 場所 |
|---|---|---|
| プログラミングなし | テーマ、5つの色、見出しと本文のフォント、大文字表示、角の丸み、1行に並べる商品数、トップページの各セクションの順番と表示・非表示 | 管理画面 → 外観（[マニュアル](./docs/manual-usuario.md#apariencia-solo-administración)） |
| プログラミングあり | 新しいテーマ、新しいフォント、トップページの新しいセクション、デザイントークン | `packages/shared/apariencia.ts`、各アプリの`globals.css`と`lib/fuentes.ts`（[技術マニュアル](./docs/manual-tecnico.md#17-apariencia-temas-y-tokens-de-diseño)） |

読みにくい配色（コントラスト比4.5:1未満）にはエディターが警告を出し、書式の正しくない色は受け付けません。変更を保存できるのは管理者だけです。

---

## AIアシスタント（任意）

管理画面の中のチャットで、スタッフに各画面の使い方を説明し、商品説明、お知らせ、返信の文章づくりを手伝います。初期状態では無効で、管理画面アプリの環境変数で有効にします。OpenAIや互換API、Claude、Gemini、または自前のモデル（Ollama、LM Studio）が使えます。返すのは文章だけです。データベースは読まず、変更も行わず、各アカウントのロールで使える画面のことしか知りません。

![管理画面のAIアシスタント（テストモード）](./docs/img/escritorio/asistente.png)

環境変数、対応サービス、安全対策：[技術マニュアル、第19節](./docs/manual-tecnico.md#19-asistente-de-ia)

---

## AIを使ったカスタマイズ

ChatGPT、Claude、Gemini、Copilotなど、どのAIアシスタントでも、文言、色、業種、入力項目、業務フローの変更を手伝ってくれます。何を売っているか、何を変えたいかを説明し、下の表のファイルを渡すと、よりよい結果が得られます。

| 変えたいもの | AIに渡すファイル |
|---|---|
| 色とフォント | `packages/shared/apariencia.ts`、`storefront/app/globals.css` |
| 文言、カテゴリー、業種 | `packages/shared/nichos.ts`、`packages/shared/site-config.ts` |
| 商品や注文の項目 | そのフォーム、`backoffice/app/actions/`にある対応するアクション、新しいマイグレーション |
| 業務フロー（購入手続き、注文状態、クーポン） | `docs/MAPA.md`と、`packages/shared/`のルールとそのテスト |

AIが変更した内容を公開する前に、差分を確認し、`npm test`、`npm run type-check`、e2eテストを実行して、別ブランチで試してください。コピーして使える指示の例も載せた完全なガイドは、[ユーザーマニュアル](./docs/manual-usuario.md#cómo-pedirle-a-una-ia-que-te-ayude-a-editarlo-o-adaptarlo-a-tu-negocio)（プログラミングなし）と[技術マニュアル](./docs/manual-tecnico.md#18-cómo-pedirle-a-una-ia-que-te-ayude-a-editarlo-o-adaptarlo-a-tu-negocio)（プログラミングあり）にあります。

---

## 1分でわかる仕組み

```mermaid
flowchart LR
  A[お客様が商品を選ぶ] --> B["購入手続き: 受け取り方法と支払い"]
  B -- "こちらからご連絡" --> C["管理画面に「確認待ち」（Pendiente）の注文"]
  B -- "オンラインで支払う" --> P[StripeまたはMercado Pago]
  P -- "署名つき通知: 支払い済み（Pagado）" --> C
  C --> D["スタッフが注文を確定: 在庫を引き落とし"]
  D --> E["準備中（Preparando）"] --> F["準備完了（Listo）"] --> G["お渡し済み（Entregado）"]
```

---

## マニュアル

| マニュアル | 対象者 | 内容 |
|---|---|---|
| [ユーザーマニュアル](./docs/manual-usuario.md) | お客様、スタッフ、オーナー | 全画面のスクリーンショット、フロー図、ロールと権限、業種別の例、トラブルシューティング、よくある質問、用語集。 |
| [技術マニュアル](./docs/manual-tecnico.md) | インストールや保守をする人 | 図で見るアーキテクチャ、スクリーンショットつきのインストール手順、環境変数、メール、バックアップ、オンライン決済、AIアシスタント、テスト、技術用語集。 |
| [デフォルト設定の理由](./docs/DECISIONES.md) | カスタマイズする人 | なぜ今の初期設定になっているか。 |
| [運用](./docs/OPERACION.md) | 保守をする人 | バックアップ、監視、復旧。 |

---

## インストール

方法は2つあります。合うほうを選んでください。

| 方法 | 対象者 | 必要なもの |
|---|---|---|
| [プログラミングなし](#プログラミングなしでインストールするお店の方向け) | お店のオーナー：すべてブラウザー上のボタン操作 | GitHub、Supabase、ホスティングのアカウント |
| [開発者向け](#開発者向け) | ターミナルとGitを使う方 | Node.js 20.9以降、Supabase CLI、Docker |

---

## プログラミングなしでインストールする（お店の方向け）

GitHub、Supabase、ホスティング（VercelまたはRender）のアカウントが必要です。どれも無料プランで始められますが、販売を始める前に[ホスティング](#公開先を選ぶホスティング)の注意事項を読んでください。

1. **プロジェクトを自分用にコピーする**：GitHubで、このリポジトリの**Fork**ボタンを押します。下のデプロイボタンは、このリポジトリが公開されているときに使えます。自分のコピーからデプロイする場合は、ボタンのURLにある`AzahidGarcia`を自分のGitHubユーザー名に変えてください。
2. **Supabaseでプロジェクトを作成する**（無料）：[supabase.com](https://supabase.com)で作成します。データベースのパスワードは安全な場所に保管してください。
3. **データベースを作成する**：[`supabase/instalacion-completa.sql`](./supabase/instalacion-completa.sql)を開いて全文をコピーし、Supabaseの**SQL Editor**に貼り付けて、**Run**を一度だけ押します。「Success」と表示されれば成功です。
4. **Supabaseのキーをコピーする**：*Project Settings > API*から、プロジェクトのURL、`anon`キー、`service_role`キー（こちらは秘密の情報です）をコピーします。
5. **ショップと管理画面を公開する**：ボタンを押し、フォームで求められる環境変数を入力します（それぞれの意味は[環境変数](./docs/manual-tecnico.md#5-variables-de-entorno)を参照）。

   | Vercel（アプリごとにボタン1つ） | Render（2つのアプリをまとめて） |
   |---|---|
   | [![ショップをVercelにデプロイ](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1&root-directory=storefront&project-name=tienda&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_NICHO,NEXT_PUBLIC_NOMBRE_NEGOCIO&envDefaults=%7B%22NEXT_PUBLIC_NICHO%22%3A%22generico%22%7D&envDescription=Llaves%20de%20tu%20proyecto%20de%20Supabase%2C%20el%20tipo%20de%20negocio%20y%20su%20nombre.&envLink=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1%2Fblob%2Fmain%2Fdocs%2Fmanual-tecnico.md%235-variables-de-entorno) ショップ<br><br>[![管理画面をVercelにデプロイ](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1&root-directory=backoffice&project-name=panel&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_NICHO,NEXT_PUBLIC_NOMBRE_NEGOCIO,CLAVE_INSTALACION&envDefaults=%7B%22NEXT_PUBLIC_NICHO%22%3A%22generico%22%7D&envDescription=Las%20mismas%20llaves%20de%20Supabase%20que%20la%20tienda%20y%20una%20clave%20para%20crear%20la%20primera%20cuenta%20en%20%2Finstalar.&envLink=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1%2Fblob%2Fmain%2Fdocs%2Fmanual-tecnico.md%235-variables-de-entorno) 管理画面 | [![Renderにデプロイ](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/AzahidGarcia/tienda-abierta-v1) |

   管理画面のほうでは、**インストールキー**（`CLAVE_INSTALACION`）を自分で決めて入力します。無作為に選んだ4つの単語などがよいでしょう。この後、アカウントを作成するときに使います。
6. **`/instalar`を開く**：管理画面のURLで開きます（例：`https://tu-panel.vercel.app/instalar`）。環境変数、データベース、管理者アカウント、業種、受け取り方法、オンライン決済、メールの各項目が✓または✗で表示されます。✗の項目を修正してください。
7. **管理者アカウントを作成する**：同じページで、インストールキー、氏名、メールアドレス、12文字以上のパスワードを入力します。終わったら、ホスティングから`CLAVE_INSTALACION`を削除してください。

   | 6. `/instalar`のチェック | 7. 最初のアカウント |
   |---|---|
   | ![インストールのチェック](./docs/img/instalacion/instalar-1-revision.png) | ![最初のアカウントの作成](./docs/img/instalacion/instalar-2-formulario.png) |
8. **商品を登録する**：管理画面の*商品 > 商品を追加*（Productos > Agregar producto）で登録し、*在庫*（Inventario）、*コンテンツ*（Contenido。トップページの文言）、*設定*（Configuración。配達地区と送料）を調整します。
9. **メールを設定する**：お客様にアカウント確認メールが届くようになります（[技術マニュアル、第6節](./docs/manual-tecnico.md#6-correo-confirmar-cuenta-y-recuperar-contraseña)）。
10. **オンライン決済を有効にする**（任意）：StripeまたはMercado Pagoが使えます。[オンライン決済](#オンライン決済任意)をご覧ください。

販売を始める前に、プライバシーポリシーの情報（`NEXT_PUBLIC_RAZON_SOCIAL`、`NEXT_PUBLIC_DOMICILIO`、`NEXT_PUBLIC_CORREO_PRIVACIDAD`）を入力し、**必ず弁護士に確認してもらってください**。`/aviso-de-privacidad`はひな形です。

### 公開先を選ぶ（ホスティング）

どこに公開するかは自由です。Node.jsが動くホスティングならどこでも動作します。無料プランの現在の案内は次のとおりです（2026年12月18日に確認）。

| ホスティング | 公式ページの記載 | 出典 |
|---|---|---|
| Vercel Hobby（無料） | 規約によると、Hobbyプランは個人利用または非営利の利用に限られる。販売をするショップにはVercel Proか別のホスティングが必要。 | [Vercelの規約、第4条](https://vercel.com/terms) |
| Render Free | 15分間アクセスがないとスリープし、復帰に約1分かかる。月750時間まで無料。Renderは"Do not use them for production applications"（本番アプリケーションには使わないこと）と記載している。 | [render.com/docs/free](https://render.com/docs/free) |
| Netlify Free | 月300クレジットの固定上限で、自動追加はなし。小規模な実験に最適と説明されている。料金ページに商用利用についての記載はない。 | [料金](https://netlify.com/pricing)と[クレジット制プラン](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) |

Netlifyにはボタンがありません。同じリポジトリからサイトを2つ作成し、*Base directory*を一方は`storefront`、もう一方は`backoffice`にしてください（[技術マニュアル、4.3](./docs/manual-tecnico.md#43-tienda-y-panel)）。

---

## 動作要件と対応デバイス

**使うために必要なもの（お客様とスタッフ）**：ブラウザーで動くので、何もインストールする必要はありません。ブラウザーが次のバージョン以降であれば、OS（Windows、macOS、Linux、ChromeOS、Android、iOS、iPadOS）を問わず使えます。

| ブラウザー | 最低バージョン | 目安 |
|---|---|---|
| Chrome / Edge（およびBrave、Opera、最近のSamsung InternetなどChromium系） | 111（2023年3月） | 最新のChromeが入ったAndroidスマートフォン |
| Firefox | 111（2023年3月） | |
| Safari | 16.4（2023年3月） | iOS/iPadOS 16.4以降のiPhoneとiPad。iPhoneではどのブラウザーもSafariのエンジンを使用 |

これらのバージョンはNext.js 16の要件（[対応ブラウザー](https://nextjs.org/docs/architecture/supported-browsers)）によるもので、`storefront/package.json`と`backoffice/package.json`の`browserslist`で指定しています。Internet Explorerや、これより古いブラウザーでは動きません。

**画面サイズ**：幅360pxのスマートフォンから大型モニターまで、レイアウトが自動で切り替わります。スマートフォンでは管理画面のメニューを☰ボタンで開き、購入手続きとフォームは1列に、表は横スクロールになります。管理画面（注文、在庫、商品）はタブレットやパソコンなら快適で、スマートフォンでも使えます。横向きのタブレットがあれば十分です。アプリストアのアプリではなく、PWAでもありません。ブラウザーで使い、ホーム画面にショートカットを追加できます。

**インストールとホスティングに必要なもの**

- サーバー：**Node.js 20.9以降**（22 LTSを推奨）が動くホスティング。OSはLinux、macOS、Windows、CPUはx64またはARM64。独自のアーキテクチャ要件はなく、Node.jsの要件に従います（[対応プラットフォーム](https://github.com/nodejs/node/blob/main/BUILDING.md#platform-list)）。
- データベース：Supabaseのプロジェクト（無料または有料プラン）。
- 開発用：Node.js 20.9以降、npm、Git。ローカルのデータベースにはSupabase CLIとDocker。

---

## 開発者向け

### フォルダー構成

| フォルダー | 内容 |
|---|---|
| `storefront/` | Next.js 16：公開ショップ、カート、購入手続き、お客様アカウント（ポート3000）。 |
| `backoffice/` | Next.js 16：スタッフ用の管理画面。注文、在庫、商品、クーポン、設定、AIアシスタント、`/instalar`（ポート3001）。 |
| `packages/shared/` | 2つのアプリで共有する業務ルール（*構成*の項を参照）。 |
| `supabase/migrations/` | 2つのアプリで共有するスキーマ、RLS、関数、バケット。 |
| `supabase/instalacion-completa.sql` | 全マイグレーションを1つにまとめたファイル（自動生成）。CLIなしのインストール用。 |
| `supabase/seed.sql` | ローカル開発用の架空のサンプルデータ（業種は`alimentos`）。 |
| `render.yaml` | 2つのサービスを含むRenderのBlueprint。 |

### 注文処理の流れ

1. カートはブラウザー内（`localStorage`）にあります。
2. 購入手続きは*server action*です。価格、在庫、クーポン、**受け取り方法と送料**をサーバー側で計算し直し、サービスキーで注文を作成します。ブラウザーが注文を直接書き込むことはありません。
3. 注文は`pending`の状態になります。お客様が**今すぐオンラインで支払う**（Pagar en línea ahora）を選び、有効な決済サービスがあれば、サーバーが請求を作成し、StripeまたはMercado Pagoのページへ移動させます。決済サービスからの通知（`/api/pagos-en-linea/aviso`）で`payment_status = paid`になるのは、署名が正しく、金額が一致した場合だけです。
4. スタッフが管理画面で注文を確定し、次の状態へ進めます。状態の変更は（お客様によるキャンセルも含めて）すべて、データベースの1つの関数`cambiar_estado_pedido()`（マイグレーション004）を通り、遷移表に照らして検証されます。在庫は自動で引き落とされ、自動で戻ります。

### 構成：ルールの定義元はpackages/sharedだけ

業務ルールはそれぞれ**1つのファイルだけ**に置き、2つのアプリがそれを読み込みます。WMSの登録済みコマンドと同じ考え方で、ルールを変えれば、ショップと管理画面の両方に同時に反映されます。

| モジュール（`@tienda/shared/...`） | 定義しているルール |
|---|---|
| `site-config` | ブランド、文言、連絡先、有効な受け取り方法。優先順位：環境変数`NEXT_PUBLIC_*` > 業種のプリセット > デフォルト値。 |
| `nichos` | 業種別のプリセット：カテゴリー、バリエーション、種類、商品ページのセクション、表示ラベル、推奨の受け取り方法。 |
| `entrega` | `zonas` / `recoger` / `envio`の各方法、送料、住所の検証。 |
| `pagos-config` | 有効な決済サービスと、不足している環境変数（名前のみ）。 |
| `firmas-pago` | StripeとMercado Pagoの署名の検証（サーバーのみ、`node:crypto`）。 |
| `database.types` | データベースのテーブル、enum、関数の型。 |
| `dinero` | センタボ ↔ ペソの換算（メキシコの通貨単位）、`formatCurrency`、割引。 |
| `cupones` | クーポンの有効期間、使用回数、割引額の計算。 |
| `estados-pedido` | 注文の状態と、管理画面に表示する選択肢。 |
| `rutas` | メール内リンクの安全な移動先と、パスワードの最小文字数。 |

オンライン決済は`storefront/lib/pagos-en-linea/`にあります（共通インターフェースは`tipos.ts`、決済サービスごとにアダプターが1つ、使うのは`fetch`だけ）。注文状態の遷移を**最終的に決める**のは、SQL関数`cambiar_estado_pedido()`です。

### 業種

`NEXT_PUBLIC_NICHO`（両方のアプリで設定）でプリセットを選びます。すべて環境変数で上書きできます（`NEXT_PUBLIC_NOMBRE_NEGOCIO`、`NEXT_PUBLIC_ESLOGAN`、`NEXT_PUBLIC_ENTREGA`など）。

| 業種 | カテゴリーの例 | バリエーション | 商品ページ | 推奨の受け取り方法 |
|---|---|---|---|---|
| `generico`（デフォルト） | 新着、人気商品、セール、セット | 規格 | 説明、使い方、注意事項 | recoger（店頭受け取り）、zonas（地区別の配達） |
| `alimentos` | パン、保存食品、飲料、セット | 規格 | 上記に加えて、原材料、栄養成分表、表示ラベル（手作り、砂糖無添加、保存料不使用）、内容量 | zonas、recoger |
| `ropa` | レディース、メンズ、キッズ、アクセサリー | サイズ | 説明、お手入れ方法、注意事項 | envio（配送）、recoger |
| `artesanias` | 織物、陶器、木工品、ギフト | モデル | 説明、お手入れ方法、注意事項 | envio、recoger |
| `abarrotes` | 保存食品、飲料、洗剤・掃除用品、スナック菓子 | 規格 | 上記に加えて、原材料、栄養成分表、表示ラベル（無糖、保存料不使用）、内容量 | zonas、recoger |
| `belleza` | スキンケア、ヘアケア、メイク、キット | 規格 | 上記に加えて、成分、「保存料不使用」の表示ラベル、内容量 | envio、recoger |

業種を追加するには、`packages/shared/nichos.ts`のプリセットをコピーします。データベースの変更は不要です（[技術マニュアル、第12節](./docs/manual-tecnico.md#12-nichos-y-personalización-sin-código)）。

### コマンド

ルートディレクトリで実行します（npm workspaces。`package-lock.json`は1つだけ）。

```bash
npm install                # すべてインストールし、@tienda/sharedをリンク
npm run dev:tienda         # storefront :3000
npm run dev:panel          # backoffice :3001
npm run build              # 2つのアプリをビルド
npm run lint               # 2つのアプリでESLintを実行
npm run type-check         # 2つのアプリとpackages/sharedのTypeScriptチェック
npm test                   # packages/sharedの純粋なテスト（node --test）
npm run mapa               # docs/MAPA.mdを再生成
npm run impacto -- <fn>    # 関数を変更した場合の影響範囲
npm run sql:instalacion    # supabase/instalacion-completa.sqlを再生成
psql "$DB_URL" -f supabase/tests/rls_test.sql   # ローカルのデータベースに対する権限（RLS）
```

### ローカルでの起動

必要なもの：Node.js 20.9以降、[Supabase CLI](https://supabase.com/docs/guides/cli)、Docker。

```bash
git clone <este-repo> && cd tienda-abierta-v1
supabase init && supabase start
supabase db reset                        # マイグレーション + サンプルデータ

npm install                              # ルートで一度だけ
cp storefront/.env.example storefront/.env.local
cp backoffice/.env.example backoffice/.env.local
# サンプルデータはパン屋のもの: 両方の.env.localにNEXT_PUBLIC_NICHO=alimentosを設定
npm run dev:tienda                       # storefrontは:3000
npm run dev:panel                        # backofficeは:3001（別のターミナルで）
```

サンプルのスタッフユーザー：`admin@example.org` / `dev-password-123`（**ローカル開発専用**）。

### 業務ルールと影響範囲の追跡

ルールを変更する前に、次を実行してください。

```bash
npm run impacto -- <nombreDeLaFuncion>   # 呼び出し元の全経路と、再テストが必要な画面・API
npm run mapa                              # docs/MAPA.mdを再生成（SQL関数、トリガー、ポリシー、.rpc()も一覧化）
```

[docs/MAPA.md](./docs/MAPA.md)は自動で生成され、内容が古いとCIが失敗します。`supabase/instalacion-completa.sql`も同様です。

---

## オンライン決済（任意）

デフォルトでは無効です。有効にするには、**ショップ**側で次のように設定します。

```
PAGOS_EN_LINEA=stripe          # またはmercadopago
NEXT_PUBLIC_SITE_URL=https://tu-tienda.mx
STRIPE_SECRET_KEY=...           # またはMERCADOPAGO_ACCESS_TOKEN=...
STRIPE_WEBHOOK_SECRET=...       # またはMERCADOPAGO_WEBHOOK_SECRET=...（推奨）
```

あわせて、決済サービスに通知用のURL`<url-de-tu-tienda>/api/pagos-en-linea/aviso`を登録してください。設定が足りなくてもショップは止まりません。オンライン決済なしで動き続け、その内容をログに残します。テスト用のキー、本番モード、手数料については[技術マニュアル、第14節](./docs/manual-tecnico.md#14-pago-en-línea-opcional)をご覧ください。

## 運用

バックアップ、監視、復旧、データの保存期間：[docs/OPERACION.md](./docs/OPERACION.md)

## セキュリティ

マイグレーション`003_oss_security_hardening.sql`（RLS、関数、Storageのセキュリティ強化）と[SECURITY.md](./SECURITY.md)をご覧ください。

## ライセンス

[MIT](./LICENSE)

### プロジェクトを支援する

お役に立ちましたら、このリポジトリの**Sponsor**ボタンからご支援いただけます（[GitHub Sponsors](https://github.com/sponsors/AzahidGarcia)）。個別の導入やサポートのご相談は[strivark.com](https://strivark.com)へどうぞ。
