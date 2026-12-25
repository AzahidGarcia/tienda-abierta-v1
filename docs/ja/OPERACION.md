<!-- fuente: docs/OPERACION.md d5f7fd9def5c -->
# 運用：バックアップ、監視、復旧

[Español](../OPERACION.md) · [English](../en/OPERACION.md) · [简体中文](../zh-CN/OPERACION.md) · **日本語** · [Português](../pt-BR/OPERACION.md) · [Deutsch](../de/OPERACION.md)

本番環境を保守する方のための短いガイドです。月に1回と、問題が起きた後には必ず見直してください。

## 1. データベースのバックアップ

Supabaseが毎日自動でバックアップするのは有料プランだけで、任意の時点への復旧（PITR）は別売りのオプションです。無料プランには**バックアップがない**ので、ご自分で取ってください。

手動のバックアップ（*Project Settings → Database*の接続文字列が必要です）：

```bash
# スキーマとデータを分けて、圧縮し、日付を付ける
pg_dump "$DB_URL" --schema=public --schema-only -Fc -f "respaldo_esquema_$(date +%F).dump"
pg_dump "$DB_URL" --schema=public --data-only   -Fc -f "respaldo_datos_$(date +%F).dump"
```

- バックアップは**暗号化して**（例：`gpg -c archivo.dump`）、Supabaseの外に保管してください。お客様の氏名、電話番号、住所が含まれています。リポジトリ、チャット、暗号化していない共有フォルダーには絶対に置かないでください。
- Storageにある商品画像は`pg_dump`に含まれません。SupabaseのCLIかダッシュボードからダウンロードしてください。
- おすすめの頻度：毎日注文などの動きがあれば毎日、少なくとも週に1回。
- 週ごとのものを4つ、月ごとのものを3つ残し、それより古いものは削除します。


### GitHubでの自動バックアップ（任意）

リポジトリには`.github/workflows/respaldo.yml`が入っています。最初は**無効**で、*Settings > Secrets and variables > Actions*に2つのシークレットを追加するまで何もしません。

- `RESPALDO_DB_URL`：Supabaseの接続文字列（*Connect > Session pooler*）。
- `RESPALDO_CLAVE`：暗号化に使う長いパスワード（パスワードマネージャーに保存してください。これがないとバックアップを開けません）。

毎日`pg_dump`を実行し、`gpg`で暗号化して、実行結果の*artifact*として7日間残します（Actions > Respaldo > その日の実行 > *respaldo-cifrado*）。必ず**非公開**のリポジトリで使い、長く残したいバックアップはダウンロードしてください。開くときは、`gpg -d respaldo_AAAA-MM-DD.dump.gpg > respaldo.dump`を実行してから`pg_restore`を使います。Storageの画像は含まれません。

## 2. バックアップが使えるか試す（毎月）

一度も復元したことのないバックアップは、使えるかどうかわかりません。

```bash
supabase start && supabase db reset          # マイグレーションだけを適用した空のローカルデータベース
pg_restore --data-only --disable-triggers -d "$LOCAL_DB_URL" respaldo_datos_AAAA-MM-DD.dump
psql "$LOCAL_DB_URL" -c "select count(*) from orders; select count(*) from customers;"
```

## 3. 問題が起きたとき

1. **被害を食い止める：** 情報漏えいや不正アクセスがあったら、管理画面のアカウントを無効にし（`staff_profiles.is_active = false`）、Supabaseのキー（*Project Settings → API*）を更新します。SlackのWebhookが漏れた場合は、それも更新します。
2. **範囲を調べる：** `inventory_adjustments`と`notification_log`、VercelとSupabaseのログ（*Logs → API / Auth / Postgres*）を確認します。
3. 最新のバックアップから、必要なものだけを**復元します**。
4. **知らせる：** メキシコの個人情報保護法（LFPDPPP）は、侵害が本人の権利に重大な影響を与える場合、影響を受けた人にただちに知らせるよう求めています。
5. 何が起き、何を変えたかを**記録し**、再発を防ぎます。

## 4. 最低限の監視

| 対象 | 方法 |
|---|---|
| サイトが応答しているか | 無料の外部監視サービス（UptimeRobot、Better Stack）で、ショップ（`/`）と管理画面（`/login`）を5分ごとに確認。 |
| サーバーのエラー | Vercelのログ。アラートが必要なら、Sentryか*log drain*をつなぎます。 |
| データベースの使用状況 | *Supabase → Reports*：接続数、CPU、サイズ。 |

## 5. 個人情報の保存期間

今のところ、データを自動で削除する機能はありません。それまでは、次のようにしてください。

- ゲストの注文：氏名、電話番号、住所は、請求書の発行や問い合わせ対応に必要な期間だけ残し（目安は2年）、その後は匿名化します。
- `notification_log`：6か月より古いものを整理します。
- `NEXT_PUBLIC_CORREO_PRIVACIDAD`のアドレス（プライバシーポリシーに載せるメールアドレス）に届いたARCO請求（メキシコの法律に基づく、個人情報の開示・訂正・削除・利用への異議の請求）には、20営業日以内に対応します。
