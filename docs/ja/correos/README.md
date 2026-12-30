<!-- fuente: docs/correos/README.md 075e1da64f21 -->
# スペイン語のメールテンプレート

[Español](../../correos/README.md) · [English](../../en/correos/README.md) · [简体中文](../../zh-CN/correos/README.md) · **日本語** · [Português](../../pt-BR/correos/README.md) · [Deutsch](../../de/correos/README.md)

アカウント関連のメール（登録の確認、パスワードの再設定）はSupabaseが送信します。このテンプレートを使うとメールがスペイン語になり、別の端末でメールを開いてもリンクが使えるようになります（たとえば、パソコンでリンクを依頼し、スマートフォンで開く場合など）。

## 入れ方

1. Supabase → *Authentication* → *Emails*（*Email Templates*）を開きます。
2. **Confirm signup**に`confirmar-registro.html`を貼り付け、件名を`Confirma tu cuenta`にします。
3. **Reset password**に`recuperar-contrasena.html`を貼り付け、件名を`Crea una contraseña nueva`にします。
4. Supabase → *Authentication* → *URL Configuration*で、次のように設定します。
   - **Site URL**：ショップのアドレス（例：`https://tu-tienda.mx`）。
   - **Redirect URLs**：`https://tu-tienda.mx/**`と`https://panel.tu-tienda.mx/**`を追加します（開発用には`http://localhost:3000/**`と`http://localhost:3001/**`も）。

手順4をしないと、Supabaseが移動先を*Site URL*に置き換えてしまい、リンクが正しく動きません。

## ほかの言語で送る

Supabase のテンプレートは全員共通の 1 つだけなので、メールはストアのデフォルト言語で届きます。ほかの言語にするには：

```bash
node scripts/idiomas/genera-correos.mjs en   # docs/correos/en/ に書き出し、件名を表示します
```

## 仕組み

2つのアプリは、移動先を`…/auth/confirm?next=…`にしてメールを送ります。テンプレートは`{{ .RedirectTo }}`（その移動先）でリンクを作り、`token_hash`と`type`を付け加えます。各アプリの`/auth/confirm`は、サーバー側で`verifyOtp`を使ってトークンを検証し、ログイン状態にしてから、利用者を`next`へ移動させます。

テンプレートを入れなくても、Supabase標準のメール（英語）は使えます。ただし、リンクを依頼したときと同じブラウザーでしか開けません。

## 本番の前に：自前のSMTP

Supabase標準のメールサーバーは、プロジェクトのチームのアドレスにしか届かず、送れるのも1時間に数通だけです。お客様には**何も届きません**。技術マニュアルの*メール*の節に沿って、自前のSMTP（無料）を設定してください。
