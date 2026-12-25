<!-- fuente: docs/OPERACION.md 273e8ad521c9 -->
# Betrieb: Backups, Monitoring und Wiederherstellung

[Español](../OPERACION.md) · [English](../en/OPERACION.md) · [简体中文](../zh-CN/OPERACION.md) · [日本語](../ja/OPERACION.md) · [Português](../pt-BR/OPERACION.md) · **Deutsch**

> Die Screenshots in den Handbüchern zeigen die App auf Spanisch. Klingt hier etwas
> schief? Dann eröffne gern ein Issue mit deinem Korrekturvorschlag.

Eine kurze Anleitung für alle, die eine Installation im Echtbetrieb betreuen. Geh sie
einmal im Monat und nach jedem Vorfall durch.

## 1. Backups der Datenbank

Supabase macht nur in den bezahlten Tarifen automatische tägliche Backups, und die
Wiederherstellung auf einen genauen Zeitpunkt (PITR) ist eine separate Zusatzoption. Im
kostenlosen Tarif **gibt es keine Backups**: Mach sie selbst.

Backup von Hand (du brauchst die Verbindungszeichenfolge aus *Project Settings → Database*):

```bash
# Schema und Daten getrennt, komprimiert und mit Datum
pg_dump "$DB_URL" --schema=public --schema-only -Fc -f "respaldo_esquema_$(date +%F).dump"
pg_dump "$DB_URL" --schema=public --data-only   -Fc -f "respaldo_datos_$(date +%F).dump"
```

- Bewahre Backups **verschlüsselt** (zum Beispiel mit `gpg -c archivo.dump`) und
  außerhalb von Supabase auf. Sie enthalten Namen, Telefonnummern und Adressen deiner
  Kundschaft: niemals unverschlüsselt in ein Repo, einen Chat oder einen geteilten Ordner damit.
- Die Produktbilder in Storage sind in `pg_dump` nicht enthalten. Lade sie mit der
  Supabase CLI oder über das Dashboard von Supabase herunter.
- Empfohlene Häufigkeit: täglich, wenn täglich etwas passiert, mindestens aber wöchentlich.
- Behalte 4 wöchentliche und 3 monatliche Backups; lösche die älteren.


### Automatisches Backup mit GitHub (optional)

Das Repository enthält `.github/workflows/respaldo.yml`. Der Workflow ist ab Werk
**aus**: Er tut nichts, bis du unter *Settings > Secrets and variables > Actions* zwei
Secrets anlegst:

- `RESPALDO_DB_URL`: die Verbindungszeichenfolge von Supabase (*Connect > Session pooler*).
- `RESPALDO_CLAVE`: ein langes Passwort zum Verschlüsseln (bewahre es in einem
  Passwortmanager auf; ohne dieses Passwort lässt sich das Backup nicht öffnen).

Jeden Tag führt er `pg_dump` aus, verschlüsselt das Ergebnis mit `gpg` und legt es
7 Tage lang als *artifact* des Laufs ab (Actions > Respaldo > der Lauf des Tages >
*respaldo-cifrado*). Nutze ihn nur in einem **privaten** Repository und lade die Backups
herunter, die du länger behalten willst. Zum Öffnen: `gpg -d respaldo_AAAA-MM-DD.dump.gpg > respaldo.dump` und danach
`pg_restore`. Die Bilder aus Storage sind nicht dabei.

## 2. Prüfen, ob das Backup funktioniert (jeden Monat)

Ein Backup, das noch nie wiederhergestellt wurde, ist nicht getestet.

```bash
supabase start && supabase db reset          # leere lokale Datenbank mit den Migrationen
pg_restore --data-only --disable-triggers -d "$LOCAL_DB_URL" respaldo_datos_AAAA-MM-DD.dump
psql "$LOCAL_DB_URL" -c "select count(*) from orders; select count(*) from customers;"
```

## 3. Wenn etwas kaputtgeht

1. **Eindämmen:** Bei einem Datenleck oder unbefugtem Zugriff deaktivierst du das Konto
   im Verwaltungsbereich (`staff_profiles.is_active = false`) und tauschst die Schlüssel
   in Supabase aus (*Project Settings → API*), ebenso den Slack-Webhook, falls er
   bekannt geworden ist.
2. **Ausmaß feststellen:** Sieh dir `inventory_adjustments` und `notification_log` an,
   dazu die Logs von Vercel und Supabase (*Logs → API / Auth / Postgres*).
3. **Wiederherstellen**, und zwar nur das Nötige aus dem jüngsten Backup.
4. **Informieren:** Die LFPDPPP (mexikanisches Datenschutzgesetz) verlangt, die
   Betroffenen sofort zu informieren, wenn eine Datenschutzverletzung ihre Rechte
   erheblich beeinträchtigt.
5. **Aufschreiben**, was passiert ist und was geändert wurde, damit es sich nicht wiederholt.

## 4. Monitoring: das Minimum

| Was | Wie |
|---|---|
| Die Website antwortet | Ein kostenloser externer Monitor (UptimeRobot, Better Stack) prüft alle 5 Minuten den Shop (`/`) und den Verwaltungsbereich (`/login`). |
| Fehler auf dem Server | Logs von Vercel; für Warnmeldungen Sentry oder einen *log drain* anbinden. |
| Auslastung der Datenbank | *Supabase → Reports*: Verbindungen, CPU und Größe. |

## 5. Aufbewahrung personenbezogener Daten

Das System löscht Daten bisher nicht automatisch. Bis dahin gilt:

- Bestellungen von Gästen: Bewahre Name, Telefonnummer und Adresse nur so lange auf, wie
  du sie für Rechnungen und Rückfragen brauchst (Vorschlag: 2 Jahre), und anonymisiere
  sie danach.
- `notification_log`: Entferne alles, was älter als 6 Monate ist.
- Bearbeite ARCO-Anträge (in Mexiko das Recht auf Auskunft, Berichtigung, Löschung und
  Widerspruch), die an die Adresse in `NEXT_PUBLIC_CORREO_PRIVACIDAD` gehen (die
  E-Mail-Adresse aus den Datenschutzhinweisen), innerhalb von höchstens 20 Werktagen.
