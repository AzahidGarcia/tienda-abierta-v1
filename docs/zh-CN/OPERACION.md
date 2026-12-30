<!-- fuente: docs/OPERACION.md 273e8ad521c9 -->
# 运维：备份、监控与恢复

[Español](../OPERACION.md) · [English](../en/OPERACION.md) · **简体中文** · [日本語](../ja/OPERACION.md) · [Português](../pt-BR/OPERACION.md) · [Deutsch](../de/OPERACION.md)

写给维护生产环境的人的简短指南。每月看一遍，出了任何事故之后也要看一遍。

## 1. 数据库备份

Supabase 只在付费套餐里提供每日自动备份，恢复到精确时间点（PITR）是另外付费的附加功能。免费套餐**没有备份**，得自己做。

手动备份（需要 *Project Settings → Database* 里的连接字符串）：

```bash
# 结构和数据分开备份，压缩并带日期
pg_dump "$DB_URL" --schema=public --schema-only -Fc -f "respaldo_esquema_$(date +%F).dump"
pg_dump "$DB_URL" --schema=public --data-only   -Fc -f "respaldo_datos_$(date +%F).dump"
```

- 备份要**加密**保存（例如 `gpg -c archivo.dump`），并放在 Supabase 之外。里面有顾客的姓名、电话和地址：绝不能放进代码仓库、聊天记录或未加密的共享文件夹。
- Storage 里的商品图片不包含在 `pg_dump` 里。请用 Supabase CLI 或在后台下载。
- 建议频率：每天都有业务就每天备份，至少每周一次。
- 保留 4 份周备份和 3 份月备份，更旧的删掉。


### 用 GitHub 自动备份（可选）

仓库自带 `.github/workflows/respaldo.yml`。它默认**关闭**：在 *Settings > Secrets and variables > Actions* 里添加两个密钥之前，什么都不会做：

- `RESPALDO_DB_URL`：Supabase 的连接字符串（*Connect > Session pooler*）。
- `RESPALDO_CLAVE`：用来加密的长密码（存进密码管理器；没有它，备份就打不开）。

它每天运行 `pg_dump`，用 `gpg` 加密，并作为该次运行的 *artifact* 保留 7 天（Actions > Respaldo > 当天的运行 > *respaldo-cifrado*）。只能在**私有**仓库里使用；想留得更久的备份，请自己下载。打开备份的方法：先运行 `gpg -d respaldo_AAAA-MM-DD.dump.gpg > respaldo.dump`，再用 `pg_restore`。不包含 Storage 里的图片。

## 2. 验证备份能用（每月一次）

从来没有恢复过的备份，等于没有验证过。

```bash
supabase start && supabase db reset          # 应用了迁移的空白本地数据库
pg_restore --data-only --disable-triggers -d "$LOCAL_DB_URL" respaldo_datos_AAAA-MM-DD.dump
psql "$LOCAL_DB_URL" -c "select count(*) from orders; select count(*) from customers;"
```

## 3. 如果出了问题

1. **控制住：** 如果有数据泄露或未经授权的访问，停用相关的面板账号（`staff_profiles.is_active = false`），并更换 Supabase 的密钥（*Project Settings → API*）；Slack 的 webhook 如果也泄露了，一并更换。
2. **查清影响：** 查看 `inventory_adjustments` 和 `notification_log`，以及 Vercel 和 Supabase 的日志（*Logs → API / Auth / Postgres*）。
3. **恢复：** 从最近的备份里，只恢复必要的部分。
4. **通知：** 如果数据泄露严重影响到当事人的权利，LFPDPPP（墨西哥的个人数据保护法）要求立即告知他们。
5. **记录：** 写下发生了什么、改了什么，避免再次发生。

## 4. 最低限度的监控

| 监控什么 | 怎么做 |
|---|---|
| 网站有响应 | 用免费的外部监控（UptimeRobot、Better Stack），每 5 分钟检查一次网店（`/`）和面板（`/login`）。 |
| 服务器错误 | Vercel 日志；需要告警的话，接入 Sentry 或 *log drain*。 |
| 数据库用量 | *Supabase → Reports*：连接数、CPU 和大小。 |

## 5. 个人数据的保留

系统目前还不会自动删除数据。在此之前：

- 访客订单：姓名、电话和地址只保留到开票和处理疑问所需的时间（建议 2 年），之后做匿名化处理。
- `notification_log`：清理 6 个月以前的内容。
- 发到 `NEXT_PUBLIC_CORREO_PRIVACIDAD`（隐私声明里的邮箱）的 ARCO 请求（墨西哥法律规定的查阅、更正、删除和反对权），最多在 20 个工作日内处理。
