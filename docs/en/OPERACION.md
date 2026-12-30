<!-- fuente: docs/OPERACION.md 273e8ad521c9 -->
# Operations: backups, monitoring and recovery

[Español](../OPERACION.md) · **English** · [简体中文](../zh-CN/OPERACION.md) · [日本語](../ja/OPERACION.md) · [Português](../pt-BR/OPERACION.md) · [Deutsch](../de/OPERACION.md)

A short guide for whoever maintains an installation in production. Go through it once
a month and after any incident.

## 1. Database backups

Supabase only makes automatic daily backups on paid plans, and point-in-time recovery
(PITR) is a separate add-on. On the free plan **there are no backups**: make them
yourself.

Manual backup (you need the connection string from *Project Settings → Database*):

```bash
# Schema and data in separate files, compressed and dated
pg_dump "$DB_URL" --schema=public --schema-only -Fc -f "respaldo_esquema_$(date +%F).dump"
pg_dump "$DB_URL" --schema=public --data-only   -Fc -f "respaldo_datos_$(date +%F).dump"
```

- Keep the backups **encrypted** (for example with `gpg -c archivo.dump`) and outside
  Supabase. They contain customers' names, phone numbers and addresses: never put them
  in a repo, a chat or an unencrypted shared folder.
- The product images in Storage are not included in
  `pg_dump`. Download them with the Supabase CLI or from the dashboard.
- Suggested frequency: daily if there is activity every day; at least weekly.
- Keep 4 weekly and 3 monthly backups; delete anything older.


### Automatic backup with GitHub (optional)

The repository includes `.github/workflows/respaldo.yml`. It comes **turned off**: it does
nothing until you add two secrets in *Settings > Secrets and variables > Actions*:

- `RESPALDO_DB_URL`: the Supabase connection string (*Connect > Session pooler*).
- `RESPALDO_CLAVE`: a long password for encryption (keep it in a password manager;
  without it, the backup can't be opened).

Every day it runs `pg_dump`, encrypts the result with `gpg` and keeps it for 7 days as an
*artifact* of the run (Actions > Respaldo > that day's run > *respaldo-cifrado*). Use it
only in a **private** repository, and download any backups you want to keep longer.
To open one: `gpg -d respaldo_AAAA-MM-DD.dump.gpg > respaldo.dump` and then
`pg_restore`. It doesn't include the images in Storage.

## 2. Test that the backup works (every month)

A backup that has never been restored is untested.

```bash
supabase start && supabase db reset          # empty local database with the migrations
pg_restore --data-only --disable-triggers -d "$LOCAL_DB_URL" respaldo_datos_AAAA-MM-DD.dump
psql "$LOCAL_DB_URL" -c "select count(*) from orders; select count(*) from customers;"
```

## 3. If something breaks

1. **Contain it:** if there is a leak or unauthorized access, deactivate the panel
   account (`staff_profiles.is_active = false`) and rotate the keys in Supabase
   (*Project Settings → API*), as well as the Slack webhook if it was exposed.
2. **Assess it:** check `inventory_adjustments` and `notification_log`, plus the
   Vercel and Supabase logs (*Logs → API / Auth / Postgres*).
3. **Restore** only what you need from the most recent backup.
4. **Notify:** the LFPDPPP (Mexico's data protection law for private parties) requires
   you to inform the people affected immediately when a breach significantly affects
   their rights.
5. **Write down** what happened and what changed so it doesn't happen again.

## 4. Minimum monitoring

| What | How |
|---|---|
| The site responds | A free external monitor (UptimeRobot, Better Stack) on the store (`/`) and the panel (`/login`) every 5 min. |
| Server errors | Vercel logs; for alerts, connect Sentry or a *log drain*. |
| Database usage | *Supabase → Reports*: connections, CPU and size. |

## 5. Personal data retention

The system doesn't delete data automatically yet. In the meantime:

- Guest orders: keep the name, phone number and address only as long as you need them
  for invoicing and resolving questions (suggested: 2 years), then anonymize them.
- `notification_log`: purge anything older than 6 months.
- Respond to any ARCO requests (the rights of access, correction, deletion and objection
  under Mexican law) that arrive at the address in
  `NEXT_PUBLIC_CORREO_PRIVACIDAD` (the email in the privacy notice) within 20 business days at most.
