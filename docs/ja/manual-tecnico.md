<!-- fuente: docs/manual-tecnico.md 6f977760892b -->
# 技術マニュアル · Tienda Abierta

[Español](../manual-tecnico.md) · [English](../en/manual-tecnico.md) · [简体中文](../zh-CN/manual-tecnico.md) · **日本語** · [Português](../pt-BR/manual-tecnico.md) · [Deutsch](../de/manual-tecnico.md)

> スクリーンショットの画面はスペイン語で表示されています。不自然な日本語を見つけたら、修正案を添えてissueでお知らせください。

Tienda Abiertaのインストール、デプロイ、保守をする方向けのマニュアルです。アーキテクチャと処理の流れの図、ガイド付きインストールの実際のスクリーンショットを載せています。第4節、第5節、第12〜14節、第19節は、プログラミングをしない方にも役立ちます。それ以外の節は、ターミナルとGitを使えることを前提にしていますが、このコードの知識は必要ありません。日々の使い方（ショップと管理画面）は[ユーザーマニュアル](manual-usuario.md)をご覧ください。

**目次**

1. [全体の構成](#1-全体の構成)
2. [無料で使える構成とその制限](#2-無料で使える構成とその制限)
3. [ローカル環境へのインストール](#3-ローカル環境へのインストール)
4. [本番環境へのインストール手順](#4-本番環境へのインストール手順)
5. [環境変数](#5-環境変数)
6. [メール：アカウントの確認とパスワードの再設定](#6-メールアカウントの確認とパスワードの再設定)
7. [2段階認証](#7-2段階認証)
8. [バックアップと復旧](#8-バックアップと復旧)
9. [依存関係マップと`npm run impacto`](#9-依存関係マップとnpm-run-impacto)
10. [テストと自動チェック](#10-テストと自動チェック)
11. [よくあるトラブル](#11-よくあるトラブル)
12. [業種とコードなしのカスタマイズ](#12-業種とコードなしのカスタマイズ)
13. [受け取り方法](#13-受け取り方法)
14. [オンライン決済（任意）](#14-オンライン決済任意)
15. [マニュアルのスクリーンショット](#15-マニュアルのスクリーンショット)
16. [技術用語集](#16-技術用語集)
17. [外観：テーマとデザイントークン](#17-外観テーマとデザイントークン)
18. [編集やお店に合わせた調整をAIに手伝ってもらうには](#18-編集やお店に合わせた調整をaiに手伝ってもらうには)
19. [AIアシスタント](#19-aiアシスタント)
20. [言語](#20-言語)
21. [動作要件と対応デバイス](#動作要件と対応デバイスまとめ)

### 早見図：どこから始める？

```mermaid
flowchart TD
  A[Tienda Abiertaを使いたい] --> B{"ターミナルとGitを使える？"}
  B -- いいえ --> C["プログラミングなしの方法（README）<br/>Supabase + ボタンでホスティング"]
  C --> D["4.0 Supabaseにinstalacion-completa.sqlを貼り付ける"]
  D --> E["4.3 ホスティングのボタンでショップと管理画面をデプロイ"]
  E --> F["4.0 /instalarを開いて最初のアカウントを作成"]
  B -- はい --> G{"試すため？本番のため？"}
  G -- 試す --> H["3. Supabase CLIとDockerでローカルにインストール"]
  G -- 本番 --> I["4.1〜4.3 CLIでインストール"]
  F --> J["その後: 12. 業種 · 13. 受け取り方法 · 6. メール · 14. オンライン決済"]
  I --> J
```

> [!WARNING]
> 本番環境では、絶対に`supabase/seed.sql`を実行しないでください（パスワードが公開されているサンプルアカウントが作成されます）。また、`service_role`キーは、ブラウザー側や公開リポジトリに絶対に置かないでください。

---

## 1. 全体の構成

```mermaid
flowchart LR
  C["お客様<br/>スマートフォンまたはPC"] --> SF
  E["スタッフ<br/>スマートフォン、タブレット、PC"] --> BO
  subgraph SF["storefront/ · Next.js 16 · :3000"]
    SF1["商品一覧、商品ページ、カート"]
    SF2["checkout.ts<br/>価格、在庫、クーポンを再計算"]
    SF3["/api/pagos-en-linea/aviso"]
    SF4["マイアカウント"]
  end
  subgraph BO["backoffice/ · Next.js 16 · :3001"]
    BO1["proxy.ts<br/>有効なスタッフのみ"]
    BO2["注文、在庫、商品、<br/>クーポン、コンテンツ、設定"]
    BO3["/instalar"]
  end
  SH["packages/shared<br/>金額、クーポン、状態、<br/>受け取り方法、業種、決済の署名"]
  SF -.-> SH
  BO -.-> SH
  subgraph SB["Supabase（プロジェクトは1つ）"]
    DB[("Postgres + RLS<br/>cambiar_estado_pedido()")]
    AU["Auth: お客様とスタッフ"]
    ST["Storage: 画像"]
  end
  SF --> SB
  BO --> SB
  PAY["StripeまたはMercado Pago<br/>（任意）"]
  SF2 -. "請求を作成" .-> PAY
  PAY -. "署名つき通知" .-> SF3
  BO2 -. "新しい注文" .-> SL["Slack（任意）"]
```

**注文の始まりから終わりまで：**

```mermaid
sequenceDiagram
  participant N as ブラウザー
  participant A as checkout.ts（サーバー）
  participant D as Postgres
  participant L as 管理画面
  N->>A: カート、連絡先、受け取り方法、クーポン、支払い方法
  A->>D: 価格、在庫、クーポン、地区を読み取る（ブラウザーの値は信用しない）
  A->>D: サービスキーでorders + order_itemsを登録
  A-->>N: 「注文を受け付けました」または決済サービスのページ
  L->>D: cambiar_estado_pedido(id, 'confirmed')
  D->>D: 遷移を検証し、トリガーで在庫を引き落とす
  L->>D: preparing, ready, delivered（cancelledならトリガーが在庫を戻す）
```

**主なテーブル：**

```mermaid
erDiagram
  customers ||--o{ orders : "注文する"
  customers ||--o{ addresses : "保存する"
  addresses ||--o{ orders : "お届け先"
  coupons ||--o{ orders : "割引する"
  orders ||--|{ order_items : "含む"
  product_variants ||--o{ order_items : "販売される"
  products ||--|{ product_variants : "持つ"
  product_variants ||--|| inventory : "在庫数"
  product_variants ||--o{ inventory_adjustments : "履歴"
  products ||--o{ bundle_items : "セット"
  products ||--o{ reviews : "レビュー"
  staff_profiles }o--|| AUTH_USERS : "対応する"
  customers }o--|| AUTH_USERS : "対応する"
```

このほかに、`delivery_zones`（配達地区）、`app_config`（送料などの設定）、`cms_content`（トップページの文言）、`product_images`、`notification_log`と、定期購入用のテーブル（無効）があります。

- **npm workspacesを使ったモノレポ**：`npm install`はルートで1回だけ実行します。
- **購入手続きはブラウザーを信用しません。** `storefront/app/actions/checkout.ts`が、価格、在庫、クーポンをサーバー側で計算し直し、サービスキーで注文を作成します。
- **注文の状態を最終的に決めるのは1か所だけ**です。SQL関数`cambiar_estado_pedido()`（マイグレーション004）がすべての遷移を検証します。在庫は、確定時にトリガーが引き落とし、キャンセル時に戻します。`packages/shared/estados-pedido.ts`は画面用の写しで、両者が一致していることをテストで確かめています。
- **スタッフ**：`staff_profiles`テーブルで管理します（ロールは`admin`と`staff`）。`backoffice/proxy.ts`が、有効なスタッフでない人を管理画面から締め出します。さらに、ページとアクションのそれぞれで`requireStaff()`または`requireAdmin()`（`backoffice/lib/auth.ts`）による確認をもう一度行います。
- **オンライン決済は任意で、デフォルトでは無効**です（第14節）。使わない場合、注文は*確認待ち*のままになり、お店は別の方法で代金を受け取ります。使う場合は、StripeまたはMercado Pagoが請求を行い、その通知によって支払い済みになります。注文の状態を進めるのは、どちらの場合もスタッフです。
- **同じコードをさまざまなお店で使えます**：業種（`NEXT_PUBLIC_NICHO`）によって、カテゴリー、サンプルの文言、表示する商品情報が決まります（第12節）。
- 定期購入はテーブルだけがあり、機能は無効です（`packages/shared/site-config.ts`の`features.subscriptions`）。

---

## 2. 無料で使える構成とその制限

数字は、2026年12月18日に公式ページで確認したものです。予告なく変わるので、決める前に必ず見直してください。

| 役割 | サービス | 無料で使える範囲 | 知っておきたいこと |
|---|---|---|---|
| データベース、認証、ファイル | Supabase Free | データベース500 MB、ファイル1 GB、転送量5 GB、月間アクティブユーザー50,000人、有効なプロジェクト2つ | **自動バックアップはありません**（第8節）。**1週間使われないとプロジェクトが一時停止します**。 |
| アカウント関連のメール | 自前のSMTP（Resend、Brevo、Gmail） | Resend：ドメインの認証後、月3,000通・1日100通。Brevo：1日300通。個人のGmail：1日最大500通。 | Supabase標準のメールは**お客様に届きません**（第6節）。 |
| ショップと管理画面 | Vercel Hobby | 月ごとの上限がある無料プラン | 規約（第4条）で、Hobbyは**個人利用または非営利の利用**に限られています（[vercel.com/terms](https://vercel.com/terms)）。販売をするショップは商用利用なので、Vercel Proか別のホスティングを使ってください。 |
| ショップと管理画面（代わりの選択肢） | Render Free | ワークスペースごとに月750時間 | 15分間アクセスがないとスリープし、復帰に約1分かかります。Renderは"Do not use them for production applications"（本番アプリケーションには使わないこと）と記載しています（[render.com/docs/free](https://render.com/docs/free)）。 |
| ショップと管理画面（代わりの選択肢） | Netlify Free | 月300クレジット。固定の上限で、自動追加なし | 公式ページでは、小規模な実験に最適と説明されています。料金ページにもプランのページにも、商用利用についての記載はありません（[料金](https://netlify.com/pricing)、[プラン](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/)）。 |
| ショップと管理画面（代わりの選択肢） | Cloudflare Workers Free（OpenNextを使用） | 1日100,000リクエスト | 1リクエストあたりのCPU時間は10 msです。移行する前に、購入手続きを最後まで試してください。 |
| 注文の通知 | Slack（Incoming Webhook） | 無料のSlackに含まれます | 任意です。 |
| ドメイン | 任意のドメイン登録業者 | — | 年間費用がかかります。メールを確実に届けるために必要です。 |

正直に書いておくと、100%無料の構成でも、テストや少量の販売なら動きます。ただし、販売をするショップはVercelの無料プランの対象外で、Render Freeはスリープします。今のところ、費用を払うか慎重に選ぶ必要があるのはこの部分です。**ホスティングを決めるのは**、ショップをインストールする人です。コードは特定のホスティングに依存していません。

オンライン決済（第14節）について、このプロジェクトとしての月額料金はありません。販売ごとの手数料は各決済サービスが定めていて、時期によって変わります。

---

## 3. ローカル環境へのインストール

必要なもの：Node.js 20.9以降、[Supabase CLI](https://supabase.com/docs/guides/cli)、Docker。

```bash
git clone <este-repo> && cd tienda-abierta-v1
supabase init && supabase start          # ローカルのURLとキーを表示
supabase db reset                        # マイグレーション + 架空のサンプルデータ

npm install                              # ルートで1回だけ
cp storefront/.env.example storefront/.env.local
cp backoffice/.env.example backoffice/.env.local   # 両方にURLとキーを貼り付ける
npm run dev:tienda                       # http://localhost:3000
npm run dev:panel                        # http://localhost:3001（別のターミナルで）
```

サンプルのスタッフ：`admin@example.org` / `dev-password-123`（ローカル専用）。ローカルのメールはInbucket/Mailpitで確認できます。アドレスは`supabase start`の実行時に表示されます。

サンプルデータ（`seed.sql`）は、食料品と飲料も扱うパン屋のものです。カテゴリーと商品ページが合うように、2つの`.env.local`に`NEXT_PUBLIC_NICHO=alimentos`を設定してください。

---

## 4. 本番環境へのインストール手順

**Supabaseのプロジェクトは2つ**用意してください。テスト用と本番用です。

### 4.0 ガイド付きインストール（ターミナル不要）

CLIもターミナルも使わない近道です（READMEの方法と同じです）。

1. Supabaseのプロジェクトを作成します。
2. *SQL Editor*に`supabase/instalacion-completa.sql`の全文を貼り付け、**Run**を押します。新しいプロジェクトで、一度だけ実行してください。このファイルは、すべてのマイグレーションを順番どおりに1つにまとめたものです。`npm run sql:instalacion`で再生成され、最新かどうかをCIが確認します。
3. 第5節の環境変数を設定して、ショップと管理画面をデプロイします（READMEのボタン、または4.3）。管理画面には`CLAVE_INSTALACION`を追加します。
4. `https://<tu-panel>/instalar`を開きます。

**`/instalar`のチェックリスト**。各行に、✓（準備完了）、✗（不足）、!（要確認）のいずれかが付きます。表示されるのは「ある・なし」と環境変数の名前だけで、値は決して表示されません。

![作成したばかりのデータベースに対する/instalarのチェック](../img/instalacion/instalar-1-revision.png)

| 項目 | 確認する内容 |
|---|---|
| Supabaseの環境変数 | 管理画面に`NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`があるか。 |
| データベース | テーブルと、マイグレーション006の列があるか。 |
| 管理者アカウント | `staff_profiles`に有効な`admin`アカウントがすでにあるか。 |
| インストールキー | 管理者がいない間は`CLAVE_INSTALACION`があるか。管理者ができた後は、削除されているか。 |
| 業種 | 有効な業種（`NEXT_PUBLIC_NICHO`）。 |
| 受け取り方法 | 有効な方法と、配達地区の登録漏れがないか。 |
| オンライン決済 | どの決済サービスが設定され、どの環境変数が足りないかをショップに問い合わせます（`<NEXT_PUBLIC_SITE_URL>/api/pagos-en-linea/estado`）。 |
| メール（SMTP） | 注意書きのみ。ここからは確認できません（第6節）。 |
| プライバシーポリシー | ひな形のままになっていないか。 |

**最初のアカウント**：管理者が1人もいない間、`/instalar`にはフォームが表示されます（インストールキー、氏名、メールアドレス、12文字以上のパスワード）。使えるのは、管理画面に`CLAVE_INSTALACION`が設定されていて、入力したキーと一致する場合だけです。試せるのは、1つのIPにつき15分間に5回までです。確認済みのユーザーをSupabase Authに作成し、`staff_profiles`にロール`admin`の行を追加します。管理者ができるとフォームは表示されなくなります。ログインしていなければ、システムがインストール済みであることだけが表示され、管理者としてログインしていれば、チェックリスト全体が表示されます。

| 最初のアカウントのフォーム | 結果 |
|---|---|
| ![最初のアカウントのフォーム](../img/instalacion/instalar-2-formulario.png) | ![作成された管理者アカウント](../img/instalacion/instalar-3-listo.png) |

> [!IMPORTANT]
> アカウントを作成したら、管理画面のホスティングから`CLAVE_INSTALACION`を削除し、もう一度デプロイしてください。残っている間は、`/instalar`に **!** が表示されます。

### 4.1 Supabase

1. [supabase.com](https://supabase.com)でプロジェクトを作成し、データベースのパスワードをパスワードマネージャーに保存します。
2. CLIでマイグレーションを適用します。
   ```bash
   supabase login
   supabase link --project-ref <ID-del-proyecto>
   supabase db push
   ```
   ターミナルを使わない場合は、*SQL Editor*に`supabase/instalacion-completa.sql`を貼り付けます（4.0）。**本番環境では`seed.sql`を実行しないでください。**
3. *Authentication → URL Configuration*：
   - **Site URL**：`https://tu-tienda.mx`
   - **Redirect URLs**：`https://tu-tienda.mx/**`と`https://panel.tu-tienda.mx/**`
4. *Authentication*：Emailプロバイダーで**Confirm email**と**Secure password change**を有効にします。新規登録は許可したままにしてください（お客様が自分でアカウントを作成します）。
5. メールを設定し（第6節）、`docs/correos/`のテンプレートを入れます。
6. *Project Settings → API*：URL、`anon`キー、`service_role`をコピーします。

### 4.2 管理画面の最初のアカウント

いちばん簡単なのは`/instalar`です（4.0）。Supabaseから手作業で行う場合は、次のとおりです。

1. *Authentication → Users → Add user*：メールアドレスとパスワードを入力し、**Auto Confirm User**を有効にします。
2. そのユーザーの`UID`を使い、*SQL Editor*で次を実行します。
   ```sql
   INSERT INTO public.staff_profiles (id, full_name, role, is_active)
   VALUES ('<UID>', 'Nombre Apellido', 'admin', true);
   ```
3. ほかのスタッフも、`role = 'staff'`（*設定*を開く必要がある人は`'admin'`）で同じように登録します。アクセスを止めるには`is_active = false`にします。

### 4.3 ショップと管理画面

ホスティングにプロジェクトを2つ作り、どちらも同じSupabaseにつなぎます。

| プロジェクト | Root Directory | おすすめのドメイン |
|---|---|---|
| ショップ | `storefront/` | `tu-tienda.mx` |
| 管理画面 | `backoffice/` | `panel.tu-tienda.mx` |

Vercelでは、*Include files outside the root directory*を有効のままにしてください（デフォルトで有効です）。2つのアプリが`packages/shared`を読み込むためです。第5節の環境変数は、それぞれのプロジェクトに設定します。

**Render**：`render.yaml`（Blueprint）が2つのWebサービスを作成します。ビルドは`npm ci && npm run build -w storefront` / `-w backoffice`、起動は`npm run start -w storefront` / `-w backoffice`です。READMEのボタンはこれを使っていて、作成時に秘密の環境変数を1つずつ尋ねます。

**Netlify**：`netlify.toml`は、1つのリポジトリに2つのアプリがある構成では簡単に使えないため、含めていません。同じリポジトリからサイトを2つ作成し、*Base directory*を一方は`storefront`、もう一方は`backoffice`にして、それぞれに第5節の環境変数を設定してください。

`NEXT_PUBLIC_*`の環境変数は、ビルド時にコードへ書き込まれます。変更するたびに、もう一度デプロイしてください。

### 4.4 開店の前に

- `NEXT_PUBLIC_RAZON_SOCIAL`、`NEXT_PUBLIC_DOMICILIO`、`NEXT_PUBLIC_CORREO_PRIVACIDAD`を入力し、プライバシーポリシーを**弁護士に確認してもらってください**。これはひな形で、お店の情報が入るまでは、ページ自体にもその旨が表示されます。
- `zonas`の方法を使う場合は、*設定*で配達地区を登録します。
- 管理者としてログインして`/instalar`を開き、✗が残っていないことを確認します。
- テスト購入を行い、*お渡し済み*まで進めて、在庫を確認します。
- 実在するメールアドレスでお客様アカウントを作成します。確認メールがスペイン語で届き、リンクから*マイアカウント*が開くはずです。

---

## 5. 環境変数

それぞれの値をどこで取得するかは、各`.env.example`（ショップと管理画面）に1行ずつ説明があります。まとめると次のとおりです。

| 環境変数 | ショップ | 管理画面 | 用途 | 秘密の情報？ |
|---|:-:|:-:|---|---|
| **必須** | | | | |
| `NEXT_PUBLIC_SUPABASE_URL` | ✓ | ✓ | プロジェクトのURL | いいえ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✓ | ✓ | 公開キー。データはRLSで保護されます | いいえ |
| `SUPABASE_SERVICE_ROLE_KEY` | ✓ | ✓ | RLSを通さないキー。ショップ：注文の作成とクーポンの検証。管理画面：`requireStaff()`の後と`/instalar` | **はい** |
| `CLAVE_INSTALACION` | | ✓ | `/instalar`で最初の管理者アカウントを作成するためのキー。作成後は削除してください | **はい** |
| **ブランドと業種**（2つのアプリに同じ値を設定） | | | | |
| `NEXT_PUBLIC_NICHO` | ✓ | ✓ | `generico`（デフォルト）、`alimentos`、`ropa`、`artesanias`、`abarrotes`、`belleza` | いいえ |
| `NEXT_PUBLIC_NOMBRE_NEGOCIO` | ✓ | ✓ | 店名 | いいえ |
| `NEXT_PUBLIC_ESLOGAN` | ✓ | | 店名の下に出る一文（空欄 = 業種のもの） | いいえ |
| `NEXT_PUBLIC_CIUDAD` | ✓ | | ページ下部に出る街の名前 | いいえ |
| `NEXT_PUBLIC_CORREO_CONTACTO` | ✓ | | 公開するメールアドレス | いいえ |
| `NEXT_PUBLIC_RAZON_SOCIAL`、`NEXT_PUBLIC_DOMICILIO`、`NEXT_PUBLIC_CORREO_PRIVACIDAD` | ✓ | ✓ | プライバシーポリシー（管理画面では入力済みかどうかの確認だけに使用） | いいえ |
| **受け取り方法** | | | | |
| `NEXT_PUBLIC_ENTREGA` | ✓ | ✓ | 有効にする方法をコンマで区切って指定：`zonas,recoger,envio`（空欄 = 業種の推奨） | いいえ |
| `NEXT_PUBLIC_DIRECCION_TIENDA` | ✓ | | 「店頭受け取り」の住所 | いいえ |
| `NEXT_PUBLIC_COSTO_ENVIO` | ✓ | | 全国配送の送料（ペソ）。管理画面でも変更でき、そちらが優先されます | いいえ |
| **オンライン決済**（第14節） | | | | |
| `PAGOS_EN_LINEA` | ✓ | | `desactivado`（デフォルト）、`stripe`、`mercadopago` | いいえ |
| `NEXT_PUBLIC_SITE_URL` | ✓ | ✓ | ショップの公開URL（管理画面のURLではありません）。ショップ側：戻り先のページと通知。管理画面側：`/instalar`からのオンライン決済の確認 | いいえ |
| `PAGOS_MONEDA` | ✓ | | 請求に使う通貨（デフォルトはMXN） | いいえ |
| `STRIPE_SECRET_KEY`、`STRIPE_WEBHOOK_SECRET` | ✓ | | Stripe | **はい** |
| `MERCADOPAGO_ACCESS_TOKEN`、`MERCADOPAGO_WEBHOOK_SECRET` | ✓ | | Mercado Pago（Webhookのシークレットは任意ですが、設定を推奨） | **はい** |
| **任意** | | | | |
| `SLACK_WEBHOOK_URL` | ✓ | ✓ | Slackへの注文の通知。空欄 = 送信しない | **はい** |
| `NEXT_PUBLIC_APP_URL` | | ✓ | 管理画面の公開URL | いいえ |
| **AIアシスタント**（第19節、任意） | | | | |
| `ASISTENTE_PROVEEDOR` | | ✓ | `desactivado`（デフォルト）、`openai`、`anthropic`、`gemini`、`demo` | いいえ |
| `ASISTENTE_MODELO` | | ✓ | モデル名（`demo`以外では必須） | いいえ |
| `ASISTENTE_LLAVE` | | ✓ | AIサービスのキー（`anthropic`と`gemini`では必須。ローカルのモデルでは不要） | **はい** |
| `ASISTENTE_URL` | | ✓ | APIのベースURL（空欄 = AIサービス標準のもの。互換APIやローカルのモデルで使用） | いいえ |
| `ASISTENTE_MAX_TOKENS` | | ✓ | 1回の回答の最大の長さ（空欄 = 800） | いいえ |

秘密のキーに`NEXT_PUBLIC_`の接頭辞を付けないでください。これが付いたものは、すべてブラウザーに渡ります。また、`NEXT_PUBLIC_*`はビルド時に書き込まれるので、変更した後はもう一度デプロイが必要です。

---

## 6. メール：アカウントの確認とパスワードの再設定

**結論：どちらの機能も実装済みで、無料プランでも動きます。ただし、自前のメールサーバー（SMTP）をつないだ後に限ります。SMTPも無料で用意できます。**

### なぜ必要か

Supabaseの公式ドキュメントによると、標準のメール機能は**本番用ではありません**。届くのは、Supabaseでそのプロジェクトのチームに入っているアドレスだけで、送れるのは1時間に2通までです。これでは、登録したお客様に確認メールが届かず、ログインもできません。Supabaseの管理画面で自前のSMTPを設定すると、上限は1時間に30通になります（*Authentication → Rate Limits*で調整できます）。

### 無料の選択肢

| サービス | 無料の上限 | 必要なもの |
|---|---|---|
| Resend | 月3,000通、1日100通 | 認証済みの独自ドメイン（DNSレコード） |
| Brevo | 1日300通 | 送信元の認証。独自ドメインがあると届きやすくなります |
| Gmail | 1日500通（個人アカウント） | Googleの2段階認証とアプリパスワード。始めるときの選択肢です。ショップなら独自ドメインの利用をおすすめします。 |

1日の登録者が多いショップでは、キャンペーンのときに1日100通（Resend）では足りなくなるかもしれません。無料の範囲ではBrevoのほうが余裕があります。

### 設定方法（Resendの例）

1. アカウントを作成し、ドメインを追加して、求められたDNSレコードを作成します。
2. APIキーを作成します。
3. Supabase → *Authentication → Emails → SMTP Settings*：ホスト`smtp.resend.com`、ポート`465`、ユーザー`resend`、パスワードはAPIキー。送信元は`no-responder@tu-tienda.mx`です。
4. `docs/correos/`のテンプレートを入れます（そのREADMEを参照）。

### コードでの仕組み

| 処理 | ファイル |
|---|---|
| `signUp`による登録（氏名はメタデータに保存、移動先は`/auth/confirm?next=/account`） | `storefront/components/account/storefront-login-form.tsx` |
| 再設定の依頼（`resetPasswordForEmail`） | `storefront/components/account/recuperar-form.tsx`、`backoffice/components/auth/recuperar-form.tsx` |
| リンクの検証：`token_hash`と`verifyOtp`（どの端末でも可）、または`code`（同じブラウザーのみ） | `storefront/app/auth/confirm/route.ts`、`backoffice/app/auth/confirm/route.ts` |
| 確認時に`customers`の行を作成 | `storefront/lib/cliente.ts` |
| 新しいパスワードの設定 | `/account/nueva-contrasena`と`/login/nueva-contrasena` |
| 共通のルール（安全な移動先、最小文字数） | `packages/shared/rutas.ts` |

`/auth/callback`は、以前のメールのために`/auth/confirm`の別名として残してあります。

---

## 7. 2段階認証

SupabaseのTOTP（認証アプリのコード）は、どのプランでも無料で使えます。**Tienda Abiertaではまだ使っていません。** 管理画面では、導入する価値があります。ログインした人はお客様の情報を見て、注文を変更できるからです。Consultorio Abiertoではすでに実装しています（`lib/mfa.ts`、`/seguridad`、`/verificar-2fa`、マイグレーション047）。同じ方法を、ここでは`staff_profiles`に適用できます。お客様向けにはおすすめしません。購入の手間が増えるためです。

---

## 8. バックアップと復旧

Supabaseの無料プランには**自動バックアップがありません**。手順の全体（バックアップ、暗号化、復元テスト、障害対応、データの保存期間）は[OPERACION.md](OPERACION.md)にあります。

```bash
pg_dump "$DB_URL" --schema=public --data-only -Fc -f "respaldo_datos_$(date +%F).dump"
```

Storageの画像は別に保存する必要があります。

---

## 9. 依存関係マップと`npm run impacto`

- **`docs/MAPA.md`** は自動で生成されます。中心となるモジュール（一覧は`scripts/mapa/config.json`）ごとに、エクスポートされた各関数、使われている回数、呼び出し元のファイルと関数（ページ、API、アクション、コンポーネント、モジュール、インフラ）を示します。最後に、SQL関数とそのトリガー、ポリシー、呼び出し関係の一覧があります。
- **`npm run impacto -- <función>`** は、呼び出し元を最後までたどり、もう一度テストが必要な画面とAPIを一覧にします。

```bash
npm install                      # マップはプロジェクトのTypeScriptを使用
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

ルールを変更するときの流れ：

1. `npm run impacto -- <función>`を実行し、テストする対象を書き留めます。
2. 変更を加え、その画面をテストします。
3. `npm run mapa`を実行し、同じコミットに`docs/MAPA.md`を含めます。

CIは`npm run mapa:check`を実行し、マップが古いと失敗します。中心となるモジュールを新しく加えたときは、`scripts/mapa/config.json`に追加してください。

---

## 10. テストと自動チェック

| 対象 | 方法 |
|---|---|
| 共通のルール（金額、クーポン、状態、パス、業種、受け取り方法、決済の署名、AIアシスタント） | `npm test` |
| 型 | `npm run type-check` |
| Lint | `npm run lint` |
| 権限（RLS） | `psql "$DB_URL" -f supabase/tests/rls_test.sql` |
| 最後の1点（同時に100件の注文） | `max_connections`が150以上のテスト用データベースで`bash supabase/tests/ultima_pieza.sh` |
| マップが最新か | `npm run mapa:check` |
| インストール用ファイルが最新か | `npm run sql:instalacion:check` |
| 実際のブラウザーでのエンドツーエンドテスト（Playwright） | `e2e/README.md` |

CI（`.github/workflows/ci.yml`）は、プッシュのたびにこのすべてを実行します。さらに、まっさらなPostgresに対してマイグレーションとRLSのテストを行い（`supabase/tests/supabase-shim.sql`がSupabaseの必要最小限の部分を再現します）、もう1つのデータベースには、SQL Editorと同じように1回のリクエストで一括インストールを実行します。

```mermaid
flowchart LR
  P[pushまたはpull request] --> A["apps<br/>type-check, lint, test,<br/>mapa:check, sql:instalacion:check, build"]
  P --> D["db<br/>マイグレーション + RLS<br/>+ 一括インストール"]
  P --> E["e2e<br/>ローカルのSupabase、ショップと管理画面、<br/>6種類のブラウザーと画面"]
  A --> V{"すべて成功？"}
  D --> V
  E --> V
  V -- はい --> M[mainにマージできる]
  V -- いいえ --> X[ブランチで修正する]
```

---

## 11. よくあるトラブル

| 症状 | 考えられる原因 | 対処法 |
|---|---|---|
| お客様が登録したのに、確認メールが届かない | 自前のSMTPがない | 第6節 |
| "Email address not authorized" | 自前のSMTPがない | 第6節 |
| メールのリンクを開くとトップページに移動する | *Redirect URLs*にアドレスがない | 4.1の手順3 |
| 「メールのリンクが無効か、有効期限が切れています」 | すでに使ったか、期限が切れた | 新しいリンクを取得する |
| 「このアカウントでは管理画面を利用できません」 | `staff_profiles`に登録されていないか、無効になっている | 4.2 |
| 「申し訳ございません。この地区への配達にはまだ対応していません」 | 地区が登録されていない | *設定 → 配達地区* |
| 注文の状態が進まない | 許可されていない遷移か、在庫不足 | メッセージを確認する。遷移表は`cambiar_estado_pedido()`にある |
| CIが`mapa:check`で失敗する | ルールを変えた後、マップを再生成していない | `npm run mapa` |
| CIが`sql:instalacion:check`で失敗する | マイグレーションを追加した後、ファイルを再生成していない | `npm run sql:instalacion` |
| `NEXT_PUBLIC_*`の環境変数を変えたのに反映されない | ビルド時に書き込まれるため | もう一度デプロイする |
| 管理画面とショップでカテゴリーが違う | 2つのアプリで`NEXT_PUBLIC_NICHO`が異なる | 両方に同じ値を設定し、もう一度デプロイする |
| 「今すぐオンラインで支払う」が表示されない | 決済の環境変数が足りない | ショップのログ（`[pagos] ... faltan: ...`）または`/instalar` |
| 支払ったのに、支払いの状態が「確認待ち」のまま | 通知が届いていないか、署名が一致しない | 14.5 |
| `/instalar`に「システムはすでにインストールされています」と表示される | 管理者がすでにいる | そのアカウントでログインすると、一覧が表示される |

---

## 12. 業種とコードなしのカスタマイズ

1つのコードを、さまざまなお店で使えます。`NEXT_PUBLIC_NICHO`（ショップと管理画面に同じ値を設定）で、`packages/shared/nichos.ts`の*プリセット*を選びます。

| 業種 | 対象のお店 | バリエーション | 商品ページのセクション | 推奨の受け取り方法 |
|---|---|---|---|---|
| `generico`（デフォルト） | あらゆるお店 | 規格 | 注意事項 | recoger（店頭受け取り）、zonas（地区別の配達） |
| `alimentos` | パン、保存食品、飲料、手作りの食品（サンプルデータの業種） | 規格 | 原材料、栄養成分表、表示ラベル、内容量、注意事項 | zonas、recoger |
| `ropa` | 衣類・アクセサリー | サイズ | 注意事項 | envio（配送）、recoger |
| `artesanias` | 工芸品・ギフト | モデル | 注意事項 | envio、recoger |
| `abarrotes` | 街の食料品店 | 規格 | 原材料、栄養成分表、表示ラベル、内容量、注意事項 | zonas、recoger |
| `belleza` | 美容・パーソナルケア | 規格 | 成分、表示ラベル、内容量、注意事項 | envio、recoger |

各プリセットで決めているのは、キャッチフレーズと説明の例、カテゴリー（名前と色）、バリエーションの呼び方、商品の種類の表示名、商品ページに表示するセクション、各表示ラベルの文言、推奨の受け取り方法です。説明と*使い方とお手入れ*はプリセットに左右されず、商品に入力されていれば、どの業種でも商品ページに表示されます。

**優先順位**（`packages/shared/site-config.ts`に記載）：`NEXT_PUBLIC_*`の環境変数に値があれば、それが優先されます。なければ業種のプリセット、それもなければファイル内のデフォルト値が使われます。

**コードなしで変えられるもの**：

| 変えたいもの | 場所 |
|---|---|
| 店名、キャッチフレーズ、街、メールアドレス、法的な情報 | `NEXT_PUBLIC_*`の環境変数（第5節）を変えて、もう一度デプロイ |
| 業種（カテゴリー、商品ページ） | `NEXT_PUBLIC_NICHO` |
| トップページの文言と画像、「私たちについて」 | 管理画面 → *コンテンツ* |
| 商品、価格、在庫、クーポン | 管理画面 |
| 配達地区と送料 | 管理画面 → *設定* |
| 色、フォント、角の形、1行の商品数、トップページの順番 | 管理画面 → *外観*（[第17節](#17-外観テーマとデザイントークン)） |

**商品の種類**：データベースには、`simple`（通常の商品、マイグレーション006）、`juice`（飲料）、`shot`（互換性のために残してあり、どの業種でも選べません）、`bundle`（セット）があります。どれを選べるようにし、どう呼ぶかは業種ごとに決まります。別の種類で登録された以前の商品も、引き続き表示されます。

**業種で使わないデータ**：ショップと管理画面では非表示になりますが、データベースからは削除されません。業種を変えると、また表示されます。

**業種を追加する**：`nichos.ts`のプリセットをコピーし、名前と文言を変えて、`NOMBRES_NICHO`に追加します。`npm test`を実行すると、プリセットに抜けがないか確認できます。

---

## 13. 受け取り方法

`NEXT_PUBLIC_ENTREGA`（例：`zonas,recoger`）で、使う方法を有効にします。空欄なら、業種の推奨が使われます。ルールは`packages/shared/entrega.ts`にあり、サーバー側の購入手続きでもう一度適用されます。ブラウザーから届く値は、希望として扱うだけです。

| 方法 | お客様が入力するもの | 料金 | お店が設定するもの |
|---|---|---|---|
| `zonas` | 住所と、一覧から選ぶ地区 | 無料 | 管理画面 → *設定*の地区 |
| `recoger` | 住所の入力は不要 | 無料 | `NEXT_PUBLIC_DIRECCION_TIENDA`（お客様に表示されます） |
| `envio` | 市と州を含む住所全体。メキシコの有効な郵便番号ならどこでも可 | 定額 | 管理画面 → *設定*（優先）、または`NEXT_PUBLIC_COSTO_ENVIO`（ペソ） |

注文には`delivery_mode`と`shipping_cents`が保存されます。`total_cents`には送料が含まれています。クーポンの割引は商品だけが対象で、送料は対象外です。マイグレーション006より前の注文は、`zonas`、送料0として扱われます。

---

## 14. オンライン決済（任意）

デフォルトでは無効です。無効のとき、または設定が足りないときも、ショップは通常どおり動きます（「お支払いについてご連絡します」）。理由はショップのログに残ります（環境変数の名前だけです）。

### 14.1 仕組み

1. お客様が**今すぐオンラインで支払う**を選びます。サーバーは注文を作成し（`payment_method` = `stripe`または`mercadopago`、`payment_status` = `pending`）、注文のidを参照番号にして請求を作成し、お客様を決済サービスのページへ移動させます。
2. 請求を作成できなくても、注文は**失われません**。確認待ちのまま残り、お客様には、お店から連絡がある旨が表示されます。
3. 決済サービスが`/api/pagos-en-linea/aviso`に通知を送ります。ショップは署名を検証し（無効なら400）、注文を探して、金額を`total_cents`と比べます。一致しなければ支払い済みにはせず、ログに「ALERTA」（警告）を残します。そのうえで、`payment_status`を`paid`または`failed`にします。同じ通知が2回届いても、何も変わりません。
4. 通知によって**注文の状態が変わることはありません**。スタッフが管理画面で「支払い済み」の表示と決済サービスを確認し、注文を確定します。
5. お客様は`/pago/gracias`または`/pago/cancelado`に戻ります。このページに着いたことは、支払いの証明にはなりません。支払い済みになるのは、署名つきの通知が届いたときだけです。

```mermaid
sequenceDiagram
  actor C as お客様
  participant T as ショップ（サーバー）
  participant P as StripeまたはMercado Pago
  participant D as Postgres
  C->>T: 「今すぐオンラインで支払う」を選んで注文を送信
  T->>D: orders: status pending, payment_status pending
  T->>P: 請求を作成（参照番号 = 注文のid、金額 = total_cents）
  P-->>C: 決済サービスの支払いページ
  C->>P: 支払う
  P->>T: POST /api/pagos-en-linea/aviso（署名つき）
  T->>T: 署名を検証（無効なら400）
  T->>D: 金額をtotal_centsと比較
  alt 一致する
    T->>D: payment_status = paid
  else 一致しない
    T->>T: ログにALERTAを残し、支払い済みにしない
  end
  P-->>C: /pago/graciasまたは/pago/canceladoに戻る
```

コードは、`storefront/lib/pagos-en-linea/`（インターフェース`ProveedorPago`は`tipos.ts`、決済サービスごとにアダプターが1つ、使うのは`fetch`と`node:crypto`だけ）と、`packages/shared/firmas-pago.ts`（署名の検証、テストつき）にあります。

### 14.2 Stripe

1. [stripe.com](https://stripe.com)でアカウントを作成します。まずは**テストモード**（サンドボックス）で始めてください。キーは`sk_test_`で始まります。
2. *Developers → API keys*：**Secret key**を`STRIPE_SECRET_KEY`にコピーします。
3. *Workbench → Webhooks → Create an event destination*：**Your account**を選び、ペイロードの形式は**Snapshot**にします（ショップはオブジェクト全体を読むので、"Thin"は選ばないでください）。イベントは`checkout.session.completed`、`checkout.session.async_payment_succeeded`、`checkout.session.async_payment_failed`です。送信先は*Webhook endpoint*、URLは`https://<tu-tienda>/api/pagos-en-linea/aviso`にします。
4. **Signing secret**（`whsec_...`）を`STRIPE_WEBHOOK_SECRET`にコピーします。
5. ショップに`PAGOS_EN_LINEA=stripe`と`NEXT_PUBLIC_SITE_URL=https://<tu-tienda>`を設定し、もう一度デプロイします。

参考：[docs.stripe.com/webhooks](https://docs.stripe.com/webhooks)、[Checkout Sessionの作成](https://docs.stripe.com/api/checkout/sessions/create)。

### 14.3 Mercado Pago

1. Mercado Pago Developersの*Tus integraciones*（連携アプリの一覧）で、Checkout Proのアプリケーションを作成します。
2. *Credenciales de prueba*（テスト用の認証情報）：**Access Token**を`MERCADOPAGO_ACCESS_TOKEN`にコピーします。
3. *Webhooks*：URLは`https://<tu-tienda>/api/pagos-en-linea/aviso`、イベントは**Pagos**（支払い）です。**clave secreta**（シークレットキー）を`MERCADOPAGO_WEBHOOK_SECRET`にコピーします。任意ですが、設定をおすすめします。設定しないと、誰でもこのURLを呼び出せてしまいます。その場合でも、ショップは必ずトークンを使ってMercado Pagoに問い合わせ、支払いを確認します。
4. ショップに`PAGOS_EN_LINEA=mercadopago`と`NEXT_PUBLIC_SITE_URL`を設定し、もう一度デプロイします。

Mercado Pagoが受け付けるのは`https`のURLだけです。ローカル（`http://localhost`）では、自動で戻る動作も通知もないので、ホスティング上で試してください。古いIPN形式の通知（`?topic=...`）は無視されます。

参考：[preferenceの作成](https://www.mercadopago.com.br/developers/es/reference/online-payments/checkout-pro-preferences/create-preference/post)、[支払いの照会](https://www.mercadopago.com.mx/developers/es/reference/payments/_payments_id/get)、[通知](https://www.mercadopago.com.br/developers/es/docs/checkout-pro/payment-notifications)、[x-signatureの署名](https://www.mercadopago.com.mx/developers/en/docs/checkout-api-orders/optional-notifications)。

### 14.4 テストモードと本番モード

- テスト用のキーでは、お金は動きません。各決済サービスのテスト用カードを使ってください。
- 実際に請求するには、**2つのキー**（シークレットキーとWebhookのシークレット）を両方とも本番用に差し替え、もう一度デプロイします。Stripeでは、本番用のWebhookの送信先は別に作成し、シークレットも別になります。
- **手数料**：各決済サービスが定めていて、変わることがあります。各社のサイトで確認してください。このプロジェクトが販売ごとに料金を取ることはありません。
- **通貨**：`PAGOS_MONEDA`（デフォルトはMXN）には、お使いのアカウントで使える通貨を指定します。
- **ホスティング**：決めるのはインストールする人です。通知を受け取るには、ショップが`https`で公開されていて、スリープしていない必要があります（Render Freeでは、サービスが復帰するまで最初の通知が遅れることがあります。その場合は、決済サービスが再送します）。

### 14.5 うまくいかないとき

| 症状 | 確認すること |
|---|---|
| 「今すぐオンラインで支払う」が表示されない | `/instalar`、またはショップのログ：`[pagos] ... faltan: ...` |
| お客様が支払ったのに「確認待ち」のまま | 決済サービス側のWebhookの履歴：URLが正しいか、応答が200か。400なら、シークレットが間違っています。 |
| ログに金額の「ALERTA」がある | 請求された金額が合計と一致していません。商品を渡す前に、決済サービス側で請求の内容を確認してください。 |
| 支払いが「失敗」になっている | 決済サービスが請求を拒否しました。注文は確認待ちのままなので、別の方法で代金を受け取れます。 |

---

## 15. マニュアルのスクリーンショット

`docs/img/`の画像は、ローカルのデータベースに架空のデータを入れ、Playwrightで撮影した実際の画面です。データは`supabase/seed.sql`に、サンプルの名前、各状態の注文、送料を加える`scripts/manuales/datos-demo.sql`を合わせたものです。画面を変更した後に撮り直すには、次のようにします。

1. `e2e/README.md`のとおりに、ローカルのSupabase、ショップ、管理画面を起動します。設定は、`NEXT_PUBLIC_NICHO=alimentos`、`NEXT_PUBLIC_ENTREGA=zonas,recoger,envio`、`PAGOS_EN_LINEA=stripe`（ダミーのキー）、サンプルの`NEXT_PUBLIC_DIRECCION_TIENDA`です。管理画面には`ASISTENTE_PROVEEDOR=demo`も設定します（アシスタントのスクリーンショットはデモモードで撮影します）。
2. `supabase db reset`（空のデータベース。seedなし）。
3. `cd e2e && npx playwright test -c playwright.capturas.config.ts --project=instalacion`
4. データを読み込みます：`psql "$DB_URL" -f supabase/seed.sql -f scripts/manuales/datos-demo.sql`
5. `npx playwright test -c playwright.capturas.config.ts --project=escritorio --project=celular`（ローカルの`SUPABASE_URL`と`SUPABASE_SERVICE_ROLE_KEY`が必要）。
6. 画像を軽くします：`python3 scripts/manuales/optimizar-imagenes.py docs/img`（Pillowが必要）。

| フォルダー | 内容 |
|---|---|
| `docs/img/escritorio/` | 1280×800で撮影したショップと管理画面（ページ全体のものは縦長）。 |
| `docs/img/celular/` | iPhone 13（390×844）で撮影したショップと管理画面。 |
| `docs/img/instalacion/` | 空のデータベースに対する`/instalar`のガイド画面。 |

---

## 16. 技術用語集

| 用語 | 意味 |
|---|---|
| App Router | 各アプリの`app/`でルートを構成する、Next.jsの仕組み。 |
| CI | 変更のたびにGitHub Actionsで行われる自動チェック。 |
| モノレポ / workspaces | 複数のアプリ（`storefront`、`backoffice`）と共有パッケージを1つのリポジトリにまとめたもの。`npm install`はルートで1回だけ。 |
| マイグレーション | データベースを変更する番号つきのSQLファイル。順番に適用します。 |
| `instalacion-completa.sql` | SQL Editorに一度貼り付けるだけで済むように、すべてのマイグレーションをまとめたファイル。 |
| `proxy.ts` | 管理画面の各ページの前に動き、有効なスタッフでない人を締め出すコード。 |
| RLS | *Row Level Security*（行レベルセキュリティ）：各アカウントがどの行を見られるかを決めるPostgresのルール。 |
| `service_role` | RLSを通さないSupabaseの秘密のキー。サーバーだけで使います。 |
| Server Action | フォームから呼び出されるサーバー側の関数（例：`checkout.ts`）。 |
| トリガー | 行が変わると自動で動くPostgresのコード（ここでは、注文の状態が変わったときの在庫の増減）。 |
| Webhook / 通知 | 支払いの状況が変わったときに、StripeやMercado Pagoがショップに行う呼び出し。 |
| `NEXT_PUBLIC_*` | ビルド時にコードへ書き込まれる環境変数。変更したら、もう一度デプロイが必要です。 |
| デザイントークン | ブランドの値を持つCSS変数（`--color-accent`、`--radio`など）。すべての画面で、固定の色の代わりに使います。 |
| AIサービス | 管理画面のアシスタントへの質問に答えるサービス（OpenAI、Claude、Gemini、または自前のモデル）。`ASISTENTE_PROVEEDOR`で選びます。 |
| *プロンプトインジェクション* | AIモデルにルールを無視させようとして書かれた文章。19.6を参照。 |

---

## 17. 外観：テーマとデザイントークン

外観を変える入口は2つあり、内部の仕組みは共通です。管理画面のエディター（プログラミングなし）と、いくつかのファイル（プログラミングあり）です。ショップと管理画面は、同じ設定を読み込みます。

```mermaid
flowchart LR
  E["管理画面 → 外観<br/>（admin）"] -->|guardarApariencia| N["normalizarApariencia<br/>色と選択肢を検証"]
  N --> DB[("app_config<br/>キー 'apariencia'")]
  DB -->|"公開読み取り（anon）、<br/>10秒間キャッシュ"| L["lib/apariencia.ts<br/>（ショップと管理画面）"]
  L --> R["app/layout.tsx<br/>&lt;style&gt; :root{--color-*}"]
  R --> T["Tailwindのクラス<br/>bg-brand-accent · text-brand-ink · font-display · rounded-tema"]
  C["packages/shared/apariencia.ts<br/>TEMAS · FUENTES · SECCIONES_PORTADA"] --> N
  C --> E
  G["globals.css<br/>デフォルト値（リネン）"] --> T
```

| ファイル | 内容 | 変更するとき |
|---|---|---|
| `packages/shared/apariencia.ts` | テーマ、フォント、トップページのセクション、検証（`normalizarApariencia`）、コントラスト、`variablesApariencia` | テーマ、フォント、セクションを追加・変更する |
| `storefront/app/globals.css`、`backoffice/app/globals.css` | デフォルトのテーマの値が入ったトークン | 管理画面を使わずにデフォルトのテーマを変える |
| `storefront/tailwind.config.ts`、`backoffice/tailwind.config.ts` | トークンとクラス（`brand.accent`、`font-display`、`rounded-tema`）を結び付ける | トークンを追加する |
| `storefront/lib/fuentes.ts`、`backoffice/lib/fuentes.ts` | `next/font`（`preload: false`）で読み込むGoogleフォント | フォントを追加する |
| `storefront/lib/apariencia.ts`、`backoffice/lib/apariencia.ts` | `leerApariencia()`：公開キーで設定を読み取り、10秒間保持する | ほとんどなし |
| `backoffice/app/actions/apariencia.ts` | 保存（管理者のみ）とページの更新 | ほとんどなし |
| `backoffice/components/apariencia/editor-apariencia.tsx` | エディターの画面とプレビュー | エディターを変える |
| `supabase/migrations/007_apariencia.sql` | 一般に公開して読み取れる`app_config`のキーに`apariencia`を加える | 変更は不要 |

**トークン。** 画面では、固定の色を使わず、CSS変数を読み取るクラスを使います。

| トークン | Tailwindのクラス | 用途 |
|---|---|---|
| `--color-accent` | `bg-brand-accent`、`text-brand-accent`（管理画面では`bg-primary`も） | ボタン、リンク、細かな部分 |
| `--color-ink`、`--color-subtle` | `text-brand-ink`、`text-brand-subtle` | メインの文字と補助の文字 |
| `--color-fondo`、`--color-muted` | `bg-brand-fondo`、`border-brand-muted` | ページの背景、枠線、淡い背景 |
| `--fuente-titulos`、`--fuente-texto` | `font-display`、`font-sans` | フォント |
| `--titulos-transform`、`--titulos-espaciado` | （`.font-display`の中） | 見出しの大文字表示 |
| `--radio` | `rounded-tema` | ボタン、カード、写真の角 |

色は`"R G B"`の形で保存します（例：`180 83 42`）。こうすると、Tailwindで`bg-brand-accent/10`のように不透明度を指定できます。

### テーマを追加する

1. `packages/shared/apariencia.ts`で`TEMAS`のオブジェクトを1つコピーし、`id`、`nombre`、`descripcion`、色、フォント、角の形、列数を変えます。
2. `npm test`を実行します。コントラストのテストが、背景に対する文字と、アクセントカラーに対するボタンの白い文字を確認します（4.5:1）。
3. テーマは自動でエディターに表示されます。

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

### フォントを追加する

1. `storefront/lib/fuentes.ts`と`backoffice/lib/fuentes.ts`の**両方**で、`next/font/google`からフォントを読み込みます。`preload: false`と、新しい`variable`を指定します。`next/font`では、呼び出しごとにオプションを直接書く必要があります。
2. 2つのファイルの`clasesFuentes`に追加します。
3. 同じ変数を使って、`packages/shared/apariencia.ts`の`FUENTES`に登録します。

### トップページにセクションを追加する

1. `packages/shared/apariencia.ts`の`SECCIONES_PORTADA`に追加します。
2. `storefront/app/page.tsx`でブロックを作り、セクションのオブジェクトに加えます。
3. エディターの`VistaPrevia`に、縮小表示を追加します。
4. 以前に保存された外観では、新しいセクションが最後に付きます（足りないものは`normalizarApariencia`が補います）。

### 画像のロゴを使う

ブランドの表示（各アプリの`components/marca/marca.tsx`）は、アクセントカラーの四角に頭文字を入れたものです。ロゴにするには、各アプリの`public/`にファイルを置き、四角を`next/image`の`<Image>`に置き換えます。

### セキュリティ

- エディターを使うには`admin`ロールが必要です（ページとアクションの両方で`requireAdmin`）。
- `anon`が`apariencia`を読み取れるのは、ポリシー`config_public_read_safe_keys`（007）に含まれているためです。管理者としてログインしない限り、誰も変更できません。これは`supabase/tests/rls_test.sql`（テスト1c）で確かめています。
- ページに届くCSSは`normalizarApariencia`から出力されます。`#RRGGBB`形式の色と、決まった一覧にある選択肢だけなので、CSSを注入することはできません。
- テスト：`packages/shared/apariencia.test.ts`（検証とコントラスト）と`e2e/pruebas/25-apariencia.spec.ts`（プレビュー、コントラストの注意、保存後にショップが変わること、無効な色）。

---

## 18. 編集やお店に合わせた調整をAIに手伝ってもらうには

ChatGPT、Claude、Gemini、Copilot、Cursorなど、どのアシスタントでも使えます。AIは、**どんなプロジェクトか、何をしたいか、何に触れてはいけないか**がわかっているほど、よい仕事をします。

```mermaid
flowchart TD
  A[お店と変更内容を説明する] --> B["必要最小限の情報を渡す<br/>README · MAPA · 変更に関わるファイル"]
  B --> C[コードの前に計画を頼む]
  C --> D[小さな変更とコメントを頼む]
  D --> E[差分を確認する]
  E --> F[npm test · type-check · lint · e2e]
  F --> G{"すべて成功？"}
  G -- いいえ --> D
  G -- はい --> H[ブランチかテスト用のデプロイで試す]
  H --> I[公開する]
```

### いつも伝えておきたいこと

1. どんなものか：「Tienda Abierta。Next.js 16のモノレポ（ショップは`storefront/`、管理画面は`backoffice/`）で、共有コードは`packages/shared/`、ほかにSupabase（RLSを使ったPostgres）とTailwind。コードはスペイン語で、コメントつき。」
2. お店のこと：何を売っているか、受け取り方法と支払い方法、何を変えたいか。
3. プロジェクトのルール：`docs/DECISIONES.md`と`docs/MAPA.md`（何が何に依存しているか）。
4. 変えてはいけないもの：「合計の計算には触らないで」「権限は変えないで」。

### 変更の内容ごとに渡すファイル

| 変更 | ファイル | 守るように頼むこと |
|---|---|---|
| 色、フォント、テーマ | `packages/shared/apariencia.ts`、各アプリの`globals.css`と`lib/fuentes.ts` | コントラスト比4.5:1（`npm test`を実行）、固定の色ではなくトークンを使うこと |
| 文言、カテゴリー、言葉 | `packages/shared/nichos.ts`、`packages/shared/site-config.ts` | プリセットに抜けがないこと（`npm test`が確認） |
| 新しい業種 | `packages/shared/nichos.ts`と[第12節](#12-業種とコードなしのカスタマイズ) | `NOMBRES_NICHO`に追加すること |
| 商品や注文の新しい項目 | フォーム（`backoffice/components/...`）、アクション（`backoffice/app/actions/products.ts`または`orders.ts`）、必要なら`storefront/app/actions/checkout.ts`、`supabase/migrations/`の新しいマイグレーション、`packages/shared/database.types.ts` | 番号つきの新しいマイグレーションを作ること（以前のものは編集しない）、RLS、`npm run sql:instalacion` |
| 業務フロー（購入手続き、状態、クーポン、決済） | `docs/MAPA.md`、`packages/shared/estados-pedido.ts`、`cupones.ts`、`dinero.ts`、`pagos-config.ts`のうち該当するものと、そのテスト | ルールは`packages/shared`に置き、テストを付けること。合計はサーバーが計算すること |
| AIアシスタントが知っていること、新しいAIサービス | `packages/shared/asistente.ts`と`asistente.test.ts`、[第19節](#19-aiアシスタント) | ツールもデータベースへのアクセスも持たせないこと。各ロールのガイドをメニューと一致させること |

> [!WARNING]
> `.env`、`SUPABASE_SERVICE_ROLE_KEY`、StripeやMercado Pagoのキー、データベースのバックアップ、お客様のデータは、絶対に貼り付けないでください。AIには必要ありません。

### 指示の例

**色**

```text
Tienda Abierta（Next.js + Tailwind）を使っています。packages/shared/apariencia.tsを渡します。
自然派商品のお店向けに、「Olivo」（オリーブ）というテーマを追加してください。アクセントはオリーブグリーン、
背景は明るい砂色、見出しはFraunces、本文はManrope、1行に3商品です。
TEMASの形式に合わせ、コントラスト比は4.5:1以上にしてください。変更するのはこのファイルだけにし、
追加した部分にはコメントを付けてください。
```

**文言**

```text
packages/shared/nichos.tsを渡します。`artesanias`プリセットのキャッチフレーズ、説明、カテゴリーを、
プエブラにある陶芸工房向けに書き直してください。温かみがあり、わかりやすい文章にしてください。
`npm test`が通るように、プリセットの構造はそのままにしてください。
```

**新しい業種**

```text
Tienda Abiertaを花屋で使いたいです。nichos.tsと技術マニュアルの第12節を渡します。
`floreria`というプリセットを作り（カテゴリー、バリエーション「大きさ」、商品ページのセクション、
推奨の受け取り方法）、NOMBRES_NICHOに追加して、どのテストを実行すればよいか教えてください。
```

**新しい項目**

```text
注文ごとに「カードに添えるメッセージ」を保存したいです。
storefront/app/actions/checkout.tsと、購入手続きのフォーム、管理画面の注文の詳細を渡します。
まず計画を提案してください（新しいマイグレーション、検証、購入手続き、管理画面）。
その後で、コメントつきのコード、マイグレーション、テストを1つ書いてください。
```

**業務フロー**

```text
docs/MAPA.mdと、packages/shared/cupones.tsとそのテストを渡します。
1つのカテゴリーだけに使えるクーポンを作りたいです。何かを変更する前に、
マップをもとに、どのファイルに影響が出るかを説明してください。
```

### AIが変更した内容を確認する方法

| 確認すること | 方法 |
|---|---|
| 頼んだ部分だけが変わっているか | `git diff`、またはpull requestの変更画面 |
| ビルドできるか | `npm run type-check`、`npm run lint`、`npm run build` |
| 業務ルール | `npm test` |
| ほかに影響が出るところ | `npm run impacto -- <archivo>`（[第9節](#9-依存関係マップとnpm-run-impacto)）と`npm run mapa:check` |
| データベースの権限 | マイグレーションが変わった場合：`npm run sql:instalacion:check`とRLSのテスト |
| 画面 | e2eテスト（[第10節](#10-テストと自動チェック)）と、スマートフォンとパソコンでの自分の目による確認 |
| 秘密の情報 | 差分にキーやパスワードが含まれていないこと |

> [!TIP]
> ブランチで作業し、pull requestを作成してください。変更が`main`に入る前に、CIがすべてのチェックを実行します。何かが失敗したら、エラーメッセージの全文をAIに渡してください。

---

## 19. AIアシスタント

管理画面の中にある、スタッフ向けのチャットです。各画面の使い方を説明し、文章づくり（商品説明、お知らせ、お客様への返信）を手伝います。初期状態では**無効**です。管理画面の環境変数で有効にすると、OpenAI、互換API、Claude（Anthropic）、Gemini、自前のモデルで動きます。

| 部分 | ファイル |
|---|---|
| ルール：設定、AIサービスごとのリクエスト、ロール別のガイド、防御策 | `packages/shared/asistente.ts`（テストは`asistente.test.ts`） |
| AIサービスを呼び出すAPI | `backoffice/app/api/asistente/route.ts` |
| 環境変数の読み取り | `backoffice/lib/asistente.ts` |
| 1人あたりの利用上限 | `backoffice/lib/limite-uso.ts` |
| ボタンとサイドパネル | `backoffice/components/asistente/asistente.tsx`（`app/(dashboard)/layout.tsx`で組み込み） |
| エンドツーエンドテスト | `e2e/pruebas/27-asistente.spec.ts` |

### 19.1 できること、しないこと

内容は`packages/shared/asistente.ts`の`CAPACIDADES_ASISTENTE`で定めていて、そのとおりであることをテストで確かめています。

| すること | しないこと |
|---|---|
| 文章で回答する | 操作を実行しない：モデルにツール（*tools*、*functions*）を一切宣言しない |
| アカウントのロールで使える画面を説明する | システム内のものを作成、変更、削除しない |
| 文章づくりを手伝う | データベースを読まない：実際の注文、商品、お客様の情報は見えない |
| タブを開いている間、会話を覚えている | 会話をサーバーに保存せず、利用者どうしで記憶を共有しない |

AIサービスに送られるのは、次のものだけです。利用者が入力した内容（会話の直近12件のメッセージ）、店名、業種の言葉（商品の種類、バリエーションの呼び方、カテゴリーの例）、アカウントが管理者かスタッフか、今開いている画面、そのロールで使える画面のガイド。利用者のメールアドレス、キー、データベースの内容が送られることはありません。

使用例（実際の回答はモデルによって異なります）：

```text
利用者: 確定済みの注文をキャンセルするには？
アシスタント: 1. 「注文」を開き、対象の注文を選びます。
              2. 「注文の状態」で「注文をキャンセル」を選びます（「お渡し済み」になる前ならできます）。
              3. 在庫は自動で戻ります。
```

「今日の注文は何件ありましたか？」と聞かれると、アシスタントはデータを見られないと答え、どの画面で確認できるか（ダッシュボード）を案内します。

### 19.2 環境変数

設定するのは**管理画面**だけです。`NEXT_PUBLIC_`で始まるものはないので、ブラウザーには渡りません。`backoffice/.env.example`にコメントつきで載っています。ほかの環境変数と同じように、管理画面を再起動するか、もう一度デプロイすると反映されます。

| 環境変数 | 用途 | デフォルト | 秘密の情報？ |
|---|---|---|---|
| `ASISTENTE_PROVEEDOR` | `desactivado`、`openai`、`anthropic`、`gemini`、`demo`のいずれか。認識できない値は`desactivado`とみなします | `desactivado` | いいえ |
| `ASISTENTE_MODELO` | AIサービスが指定するとおりのモデル名。`demo`以外では必須 | （空欄） | いいえ |
| `ASISTENTE_LLAVE` | APIのキー。`anthropic`と`gemini`では必須、`openai`では任意（ローカルのモデルでは不要） | （空欄） | **はい** |
| `ASISTENTE_URL` | APIのベースURL。末尾に`/`は付けません。`http://`または`https://`で始まる必要があります | AIサービス標準のもの：`https://api.openai.com/v1`、`https://api.anthropic.com/v1`、`https://generativelanguage.googleapis.com/v1beta` | いいえ |
| `ASISTENTE_MAX_TOKENS` | 1回の回答の最大の長さ（トークン数。正の整数で、上限は8000）。おかしな値は無視されます | `800` | いいえ |

設定が足りなくても、管理画面は止まりません。アシスタントが無効のままになり、管理者が開くと足りないものが表示されます（例：「環境変数ASISTENTE_MODELOにモデル名が設定されていません。」）。

### 19.3 AIサービスごとの有効化

例のモデル名は仮のものです。現在使えるモデルを各AIサービスのドキュメントで確認し、そのとおりに入力してください。本物のキーは必ずホスティングだけに設定し、リポジトリには絶対に入れないでください。

**OpenAI**

```bash
ASISTENTE_PROVEEDOR=openai
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

**OpenAIと互換性のあるAPI**（OpenRouter、Groq、Together、Mistral、DeepSeekなど）。`openai`を指定し、`ASISTENTE_URL`を変えます。

```bash
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=https://openrouter.ai/api/v1
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

| AIサービス | `ASISTENTE_URL`の例 |
|---|---|
| OpenRouter | `https://openrouter.ai/api/v1` |
| Groq | `https://api.groq.com/openai/v1` |
| Together | `https://api.together.xyz/v1` |
| Mistral | `https://api.mistral.ai/v1` |
| DeepSeek | `https://api.deepseek.com/v1` |

URLはAIサービスのドキュメントで確認してください。管理画面が末尾に`/chat/completions`を付けます。トークンの上限は、OpenAIの公式APIには`max_completion_tokens`、互換APIには`max_tokens`として送ります。

**Anthropic（Claude）**

```bash
ASISTENTE_PROVEEDOR=anthropic
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

**Gemini（Google）**

```bash
ASISTENTE_PROVEEDOR=gemini
ASISTENTE_MODELO=nombre-del-modelo     # "models/nombre-del-modelo"の形でも可
ASISTENTE_LLAVE=tu-llave-aqui
```

**自前のモデル、ローカルのモデル。** Ollama、LM Studio、vLLM、llama.cppはOpenAIと同じ形式でやり取りできるので、`openai`を指定してURLを設定します。キーは不要です。

```bash
# Ollama: 先にサーバーでモデルをダウンロードする
#   ollama pull <modelo>
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:11434/v1
ASISTENTE_MODELO=<modelo>
```

```bash
# LM Studio: モデルを読み込み、ローカルサーバーを起動する
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:1234/v1
ASISTENTE_MODELO=identificador-que-muestra-lm-studio
```

```bash
# vLLM（vllm serve <modelo>、ポート8000）またはllama.cpp（llama-server、ポート8080）
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:8000/v1      # llama.cpp: http://localhost:8080/v1
ASISTENTE_MODELO=<modelo>
# ASISTENTE_LLAVE=tu-llave-aqui             # キーを指定してサーバーを起動した場合のみ
```

> [!IMPORTANT]
> 「ローカル」とは、**管理画面が動いているサーバー**のことで、お使いのパソコンのことではありません。管理画面がクラウドのホスティング（Vercel、Renderなど）にある場合、`localhost`はそのホスティングを指し、そこにOllamaはありません。URLは、ホスティングからつながるものでなければなりません。管理画面とモデルが同じサーバー、または同じDockerネットワークで動いている場合は、`localhost`かサービス名（`http://ollama:11434/v1`）を使います。Ollamaはキーを求めません。インターネットに公開するなら、キーを求める仕組みを手前に置き、そのキーを`ASISTENTE_LLAVE`に設定してください（`Authorization: Bearer`として送られます）。

モデルが`localhost`、内部ネットワーク（10.x、172.16〜31.x、192.168.x）、ドットのない名前、`.local`のいずれかにある場合、管理画面には、入力した内容が「組織のサーバーで処理されます」と表示されます（`esProveedorLocal`）。クラウドのAIサービスの場合は、「組織が設定したAIサービスに送信されます」と表示されます。

### 19.4 デモモードと無効の状態

| モード | 設定方法 | 動作 |
|---|---|---|
| `desactivado` | `ASISTENTE_PROVEEDOR`が空欄、`desactivado`、または認識できない値。モデルやキーが足りない場合も同じです | スタッフにはボタンが表示されません。管理者には、足りないものと有効にする方法とともに表示されます。`/api/asistente`は503を返します |
| `demo` | `ASISTENTE_PROVEEDOR=demo`（モデルもキーも不要） | ネットワークもモデルも使わず、質問を繰り返す決まった文章を返します。画面の確認、CI（`.github/workflows/ci.yml`）、マニュアルのスクリーンショットに使います。APIの防御策は同じように働きます |

デモモードの回答：

```text
テスト用の回答（デモモード）：アシスタントは動いていますが、AIモデルへの問い合わせは
行っていません。ご質問：「確認待ちとはどういう意味ですか？」。実際の回答を得るには、
ASISTENTE_PROVEEDORでAIサービスを設定してください。
```

### 19.5 質問が処理される流れ

```mermaid
flowchart TD
  N["ブラウザー: アシスタントのパネル"] -->|"POST /api/asistente"| O{"Originは管理画面？"}
  O -- いいえ --> X1["403"]
  O -- はい --> S{"スタッフとしてログイン中？"}
  S -- いいえ --> X2["401または403"]
  S -- はい --> C{"設定済み？"}
  C -- いいえ --> X3["503"]
  C -- はい --> V{"JSONで64 KB以内、メッセージが有効で、1分あたりの上限以内？"}
  V -- いいえ --> X4["415、413、400、429のいずれか"]
  V -- はい --> M{"デモモード？"}
  M -- はい --> DM["決まった文章、ネットワークなし"]
  M -- いいえ --> I["ログイン中のロールのガイドを含む指示"]
  I --> P["AIサービス、最長30秒"]
  P --> T["テキストだけを取り出す"]
  T --> R["no-storeつきのJSONレスポンス"]
  DM --> R
  R --> N
```

### 19.6 セキュリティとプライバシー

いちばんの防御は、**引き出せるものが何もない**ことです。アシスタントはツールを持たず、データベースを読まず、モデルに見える内容にキーが入ることもありません。誰かがモデルをうまく「説得」しても、その人がもともと見られる範囲を超えて、何かをしたり見たりすることはできません。そのほかの層にも、それぞれテストがあります（`npm test`は`packages/shared/asistente.test.ts`を実行し、e2eは`e2e/pruebas/27-asistente.spec.ts`です）。テスト名はコードのとおりスペイン語で書き、かっこ内に意味を添えています。

| 防御策 | 仕組み | テスト（コード上の名前） |
|---|---|---|
| サーバー側でのロール別の権限 | スタッフとしての有効なログインが必要です（`leerSesionStaff`）。未ログインなら401、スタッフでないアカウントなら403。ロールはログイン情報から取得し（`rolDelPanel`）、ブラウザーからは決して受け取りません。不明な値は`staff`とみなします。スタッフには外観と設定のガイドを送らず、管理者用のパスを指定されたらダッシュボードのガイドを使います | "un rol desconocido se trata como staff"（不明なロールはstaffとして扱う）、"el personal (staff) no recibe Apariencia ni Configuración"（スタッフには外観と設定を送らない）、"si el personal manda una ruta de administración…"（スタッフが管理者用のパスを送ると…）、"solo administración: /apariencia y /settings…"（管理者専用：/aparienciaと/settings…）、e2e "sin sesión la API del asistente responde 401"（未ログインならアシスタントのAPIは401を返す）と"mandar proveedor, url o rol en el cuerpo no cambia nada"（本文でサービス、url、ロールを送っても何も変わらない） |
| ツールも操作もなし | どのリクエストにも、`tools`、`functions`、`tool_choice`や、ClaudeとGeminiでそれにあたるものを含めません。AIサービスがツールの使用を求めてきても、`leerRespuesta`が無視し、テキストだけを取り出します | "capacidades: solo responde texto…"（できること：テキストで答えるだけ…）、"ninguna petición declara herramientas…"（どのリクエストもツールを宣言しない…）、"si el proveedor pide usar una herramienta, se ignora"（AIサービスがツールの使用を求めても無視する） |
| *プロンプトインジェクション* | リクエスト本文から読み取るのは`mensajes`と`ruta`だけです。各メッセージの送り手は`usuario`か`asistente`に限られます（システムメッセージを紛れ込ませることはできません）。ブラウザーから届いたパスは指示に入れず、ガイド側のパスを書き込みます。さらにもう一層の備えとして、指示にはセキュリティのルール（`REGLAS_SEGURIDAD`）を含めます | "validarMensajes ignora campos extra del cuerpo…"（validarMensajesは本文の余分なフィールドを無視する…）、"los mensajes solo pueden ser de usuario o asistente…"（メッセージの送り手は利用者かアシスタントだけ…）、"la ruta que manda el navegador no entra en las instrucciones"（ブラウザーから届いたパスは指示に入らない）、"las instrucciones traen la sección de Seguridad"（指示にセキュリティの項がある） |
| `Origin`によるCSRF対策 | ブラウザーが`Origin`を送ってきた場合、そのホストは管理画面のもの（`Host`または`X-Forwarded-Host`）でなければなりません。違えば403 | "CSRF: un Origin de otro sitio se rechaza…"（CSRF：ほかのサイトのOriginは拒否する…）、e2e "la API rechaza lo que no es JSON (415), cuerpos enormes (413) y otros sitios (403)"（APIはJSON以外、大きすぎる本文、ほかのサイトを拒否する） |
| 415 | `Content-Type: application/json`だけを受け付けます | "solo se acepta Content-Type: application/json"（Content-Type: application/jsonだけを受け付ける）、上と同じe2e |
| 413 | 本文が64 KBを超える場合。`Content-Length`が偽りでも、実際のバイト数で数えます | "cuerpo: se lee si cabe; null si pasa de 64 KB…"（本文：収まれば読み取り、64 KBを超えたらnull…）、上と同じe2e |
| 400 | 壊れたJSON、メッセージなし、21件以上のメッセージ、空のメッセージ、2000文字を超えるメッセージ、最後のメッセージが利用者のものでない場合 | "rechaza cuerpos y mensajes inválidos"（無効な本文とメッセージを拒否する）、"máximo 20 mensajes"（メッセージは最大20件）、e2e "la API rechaza mensajes inválidos"（APIは無効なメッセージを拒否する） |
| 429 | 1人あたり1分間に20件を超えた場合（`user_id`ごとに数えるので、ほかの人には影響しません） | "el límite de uso cuenta por persona y se reinicia con la ventana"（利用の上限は人ごとに数え、時間枠ごとにリセットする） |
| `no-store` | すべての応答に`Cache-Control: no-store`と`X-Content-Type-Options: nosniff`を付けます | 415/413/403のe2eと"mandar proveedor, url o rol…" |
| XSS | メッセージはReactでテキストとして表示します。HTMLには一切変換しません（Markdownも同じです） | e2e "XSS: el código que se escribe se muestra como texto y no se ejecuta"（XSS：入力したコードはテキストとして表示され、実行されない） |
| SSRF | AIサービス、URL、モデルは、サーバーの環境変数だけから決まります。本文に`url`フィールドがあっても無視します | "SSRF: un campo url en el cuerpo no cambia a dónde se llama"（SSRF：本文にurlフィールドがあっても呼び出し先は変わらない）、e2e "mandar proveedor, url o rol…" |
| キーをログに残さない | キーはヘッダーだけに入れます（URL、本文、指示には決して入れません）。コンソールには、コードと、キーを取り除いたAIサービスのエラーを最大500文字まで記録します（`detalleParaConsola`）。ネットワークの障害なら、ホスト名だけです。メッセージは決して記録しません | "la llave nunca va en la URL"（キーは決してURLに入れない）、"la llave solo va en los encabezados…"（キーはヘッダーだけに入れる…）、"detalleParaConsola quita la llave y recorta…"（detalleParaConsolaはキーを取り除いて切り詰める…） |

そのほかの上限：AIサービスに送るのは直近12件のメッセージだけ、1回の回答は`ASISTENTE_MAX_TOKENS`まで、待ち時間は最長30秒です（それを超えると504）。

> [!NOTE]
> 1分間に20件という上限は、**プロセスごとのメモリー**で数えています（`backoffice/lib/limite-uso.ts`）。サーバーレスのホスティングではインスタンスごとに別々に数えるので、実際の上限は少し高くなることがあります。社内用の管理画面ならこれで十分ですが、正確な上限が必要なら、回数をRedisかデータベースに保存してください。

プライバシー：管理画面では、お客様の個人情報を入力しないようスタッフに案内し、指示の中でも、個人情報を繰り返さないようモデルに求めています。クラウドのAIサービスを使う場合、入力した内容はそのサービスに送られ、そのサービスの規約に従って扱われます。それでは困る場合は、自前のモデルを使ってください。

### 19.7 うまくいかないとき

| 表示や症状 | 確認すること |
|---|---|
| スタッフに**アシスタント**ボタンが見えない | 無効になっています。管理者アカウントでログインしてボタンを開くと、足りないものが表示されます |
| 「アシスタントが回答できませんでした。AIサービスの設定を確認してください。」（502） | 管理画面のコンソールに`[asistente] <proveedor> respondió <código>: …`と表示されます。401か403ならたいていキー、404ならモデル名かURLが原因です |
| 回答に時間がかかり、同じエラーが出る（504） | AIサービスが30秒以内に応答しませんでした。ローカルのモデルが遅すぎるか、ホスティングからURLにつながりません |
| 「短い間に多くのメッセージが送信されました。1分ほどお待ちください。」（429） | 1人あたりの上限です。時間がたてば自動で解除されます |

### 19.8 アシスタントの知識を変える、AIサービスを追加する

**ガイドの文章。** モデルが管理画面について「知っている」ことは、すべて`packages/shared/asistente.ts`にあります。

- `GUIA_PANEL`：画面ごとに1項目（`ruta`、`titulo`、`ayuda`）。画面を追加・変更したら、ここの文章も更新してください。メニューで管理者専用になっている画面（`components/layout/sidebar.tsx`と`requireAdmin()`）には、同じように`soloAdmin: true`を付け、テスト"solo administración: /apariencia y /settings…"を更新します。
- `instruccionesSistema()`：自己紹介、業種、全般的なルール。
- `REGLAS_SEGURIDAD`：削除しないでください。指示に含まれていることをテストで確認しています。
- 会話がまだ空のときに出る質問の例は、`backoffice/components/asistente/asistente.tsx`の`SUGERENCIAS`にあります。

変更したら、`npm test`と`npm run mapa:check`を実行します。

**別のAIサービス。** OpenAIの形式（Chat Completions）に対応しているなら、プログラミングは不要です。`openai`を指定して、`ASISTENTE_URL`を設定してください。対応していない場合は、次のようにします。

1. `PROVEEDORES_ASISTENTE`にサービスを、`URL_POR_DEFECTO`にそのアドレスを追加します。
2. `leerConfigAsistente`で、キーを必須にするかどうかを決めます。
3. `armarPeticion`（ツールなし、キーはヘッダーだけ）と`leerRespuesta`（テキストだけ）に、そのサービス用の分岐を追加します。
4. `asistente.test.ts`で、リクエストの形と応答の読み取りをテストします。ツールとキーのテストの対象にもなるように、`configs`に追加してください。
5. `backoffice/.env.example`とこの節に説明を書きます。
6. `npm test`、`npm run type-check`、`npm run mapa:check`を実行します（失敗したら`npm run mapa`）。

---

## 20. 言語

2つのアプリ、マニュアル、README は、スペイン語（原文）、英語、簡体字中国語、日本語、ブラジルポルトガル語、ドイツ語に対応しています。ほかに短いバリエーション `es-419`、`en-GB`、`pt-PT` があります。詳しいガイドは [scripts/idiomas/README.md](../../scripts/idiomas/README.md) にあります。

**どの言語を使うか**は、次の順で決まります。

1. 本人がアカウントに保存した言語。ログインしている場合（ショップのお客様、管理画面のスタッフ）、選択メニューで選んだ言語はテーブル `idioma_usuario`（マイグレーション 008）に保存され、どの端末でログインしても同じ言語で表示されます。
2. 選択メニューで本人が選んだ言語（ショップのフッター、管理画面のメニュー・ログインページ・`/instalar`）。ログインしていなくても使えます。ブラウザの cookie `idioma` に、アプリのドメインごとに1年間保存されます。
3. 管理者が**管理画面 → 設定**で決めるプラットフォーム全体の言語（`app_config` のキー `idioma_general`）。
4. インストール時の予備の設定 `IDIOMA_POR_DEFECTO`：`es-MX`、`es-419`、`en`、`en-GB`、`zh-CN`、`ja`、`pt-BR`、`pt-PT`、`de` のいずれか。認識できない値は無視されます。
5. それも設定されていなければ `es-MX`。

アカウントの言語の伝わり方：各アプリの `proxy.ts` は、cookie `idioma_sync` がそのユーザーのものでないときに `idioma_usuario` を読み、言語を cookie `idioma` にコピーします。`idioma_sync` の有効期間は10分です。これで、ページを開くたびにデータベースへ問い合わせずに済み、別の端末でログインするとすぐにその言語になり、別の端末での変更も10分以内に反映されます。プラットフォーム全体の言語は公開キーで読み込み、外観の設定と同じく10秒間キャッシュします。

ブラウザの設定からは判断しません。ショップと管理画面には同じ `IDIOMA_POR_DEFECTO` を設定し、変更したら再デプロイしてください。Slack の通知はプラットフォーム全体の言語で届きます（なければ `IDIOMA_POR_DEFECTO`）。アカウントのメールは Supabase のテンプレートから送られ、テンプレートはインストールごとに1つだけです。そのため、各自の言語やプラットフォーム全体の言語には従いません（[docs/correos/README.md](correos/README.md)）。通貨とタイムゾーンは言語によって変わりません。

管理者が他の人の言語を変えることは、あえてできないようにしています。言語は一人ひとりの好みであり、ショップではお客様の言語はお客様自身が決めるものだからです。`idioma_usuario` のポリシーでは、自分の行だけを読み書きできます。

**翻訳を直す。**

- 画面：`packages/shared/idiomas/<LANG>.json` で文言を探します。キーはスペイン語の文言です（`||` の後ろは文脈）。値だけを変え、`{variables}` や `<1>…</1>` のタグには触れないでください。`es-419`、`en-GB`、`pt-PT` には違う部分だけが入っていて、残りは元の言語から引き継ぎます。最後に `npm run idiomas:revisa` を実行します。
- マニュアルと README：`docs/<idioma>/…` または `README.<idioma>.md` を直し、`node scripts/idiomas/revisa-idiomas.mjs <archivo> --sellar` を実行して確定します。
- 自分で直さない場合は、言語、画面、今の文言、修正案を書いて issue を作ってください。

---

## 動作要件と対応デバイス（まとめ）

**使うために必要なもの（お客様とスタッフ）。** ブラウザーで動くので、何もインストールする必要はありません。ブラウザーが次のバージョン以降であれば、OS（Windows、macOS、Linux、ChromeOS、Android、iOS、iPadOS）を問わず使えます。

| ブラウザー | 最低バージョン | 目安 |
|---|---|---|
| Chrome / Edge（およびBrave、Opera、最近のSamsung InternetなどChromium系） | 111（2023年3月） | 最新のChromeが入ったAndroidスマートフォン |
| Firefox | 111（2023年3月） | |
| Safari | 16.4（2023年3月） | iOS/iPadOS 16.4以降のiPhoneとiPad。iPhoneではどのブラウザーもSafariのエンジンを使用 |

これらのバージョンはNext.js 16の要件（[対応ブラウザー](https://nextjs.org/docs/architecture/supported-browsers)）によるもので、`storefront/package.json`と`backoffice/package.json`の`browserslist`で指定しています。Internet Explorerや、これより古いブラウザーでは動きません。

**画面サイズ。** 幅360 pxのスマートフォンから大型モニターまで、レイアウトが自動で切り替わります。スマートフォンでは管理画面のメニューを☰ボタンで開き、購入手続きとフォームは1列に、表は横スクロールになります。管理画面（注文、在庫、商品）はタブレットやパソコンなら快適で、スマートフォンでも使えます。横向きのタブレットがあれば十分です。アプリストアのアプリではなく、PWAでもありません。ブラウザーで使い、ホーム画面にショートカットを追加できます。

**インストールとホスティングに必要なもの。**

- サーバー：**Node.js 20.9以降**（22 LTSを推奨）が動くホスティング。OSはLinux、macOS、Windows、CPUはx64またはARM64。独自のアーキテクチャ要件はなく、Node.jsの要件に従います（[対応プラットフォーム](https://github.com/nodejs/node/blob/main/BUILDING.md#platform-list)）。
- データベース：Supabaseのプロジェクト（無料または有料プラン）。
- 開発用：Node.js 20.9以降、npm、Git。ローカルのデータベースにはSupabase CLIとDocker。
