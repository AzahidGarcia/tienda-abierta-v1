<!-- fuente: docs/manual-tecnico.md 6f977760892b -->
# Technisches Handbuch · Tienda Abierta

[Español](../manual-tecnico.md) · [English](../en/manual-tecnico.md) · [简体中文](../zh-CN/manual-tecnico.md) · [日本語](../ja/manual-tecnico.md) · [Português](../pt-BR/manual-tecnico.md) · **Deutsch**

> Die Screenshots zeigen die App auf Spanisch. Klingt hier etwas schief? Dann
> eröffne gern ein Issue mit deinem Korrekturvorschlag.

Für alle, die Tienda Abierta installieren, deployen oder warten. Mit Diagrammen zur
Architektur und zu den Abläufen und echten Screenshots der geführten Installation. Die
Abschnitte 4, 5, 12 bis 14 und 19 helfen auch ohne Programmierkenntnisse; die übrigen
setzen voraus, dass du mit Terminal und Git umgehen kannst, nicht aber, dass du diesen
Code kennst. Der Alltag (Shop und Verwaltungsbereich) steht im [Benutzerhandbuch](manual-usuario.md).

**Inhalt**

1. [Wie es aufgebaut ist](#1-wie-es-aufgebaut-ist)
2. [Kostenloser Stack und seine Grenzen](#2-kostenloser-stack-und-seine-grenzen)
3. [Lokale Installation](#3-lokale-installation)
4. [Installation für den Echtbetrieb, Schritt für Schritt](#4-installation-für-den-echtbetrieb-schritt-für-schritt)
5. [Umgebungsvariablen](#5-umgebungsvariablen)
6. [E-Mail: Konto bestätigen und Passwort zurücksetzen](#6-e-mail-konto-bestätigen-und-passwort-zurücksetzen)
7. [Zwei-Faktor-Authentifizierung](#7-zwei-faktor-authentifizierung)
8. [Backups und Wiederherstellung](#8-backups-und-wiederherstellung)
9. [Abhängigkeitskarte und `npm run impacto`](#9-abhängigkeitskarte-und-npm-run-impacto)
10. [Tests und automatische Prüfung](#10-tests-und-automatische-prüfung)
11. [Häufige Probleme](#11-häufige-probleme)
12. [Branchen und Anpassung ohne Code](#12-branchen-und-anpassung-ohne-code)
13. [Lieferarten](#13-lieferarten)
14. [Online-Zahlung (optional)](#14-online-zahlung-optional)
15. [Screenshots der Handbücher](#15-screenshots-der-handbücher)
16. [Technisches Glossar](#16-technisches-glossar)
17. [Erscheinungsbild: Themen und Design-Tokens](#17-erscheinungsbild-themen-und-design-tokens)
18. [So bittest du eine KI um Hilfe beim Bearbeiten oder Anpassen an dein Geschäft](#18-so-bittest-du-eine-ki-um-hilfe-beim-bearbeiten-oder-anpassen-an-dein-geschäft)
19. [KI-Assistent](#19-ki-assistent)
20. [Sprachen](#20-sprachen)
21. [Voraussetzungen und kompatible Geräte](#voraussetzungen-und-kompatible-geräte-übersicht)

### Schnelleinstieg: Wo fange ich an?

```mermaid
flowchart TD
  A[Ich möchte Tienda Abierta nutzen] --> B{"Kommst du mit Terminal und Git zurecht?"}
  B -- Nein --> C["Weg ohne Programmieren (README)<br/>Supabase + Hoster mit Button"]
  C --> D["4.0 instalacion-completa.sql in Supabase einfügen"]
  D --> E["4.3 Shop und Verwaltungsbereich per Button deployen"]
  E --> F["4.0 /instalar öffnen und das erste Konto anlegen"]
  B -- Ja --> G{"Zum Ausprobieren oder für den Echtbetrieb?"}
  G -- Ausprobieren --> H["3. Lokale Installation mit Supabase CLI und Docker"]
  G -- Echtbetrieb --> I["4.1 bis 4.3 Installation mit der CLI"]
  F --> J["Danach: 12. Branche · 13. Lieferung · 6. E-Mail · 14. Online-Zahlung"]
  I --> J
```

> [!WARNING]
> Führe `supabase/seed.sql` niemals im Echtbetrieb aus (die Datei legt Beispielkonten
> mit bekanntem Passwort an), und der Schlüssel `service_role` gehört niemals in den
> Browser oder in ein öffentliches Repository.

---

## 1. Wie es aufgebaut ist

```mermaid
flowchart LR
  C["Kundschaft<br/>Handy oder PC"] --> SF
  E["Team<br/>Handy, Tablet oder PC"] --> BO
  subgraph SF["storefront/ · Next.js 16 · :3000"]
    SF1["Katalog, Produktseite, Warenkorb"]
    SF2["checkout.ts<br/>berechnet Preise, Bestand und Gutschein neu"]
    SF3["/api/pagos-en-linea/aviso"]
    SF4["Mein Konto"]
  end
  subgraph BO["backoffice/ · Next.js 16 · :3001"]
    BO1["proxy.ts<br/>nur aktives Team"]
    BO2["Bestellungen, Bestand, Produkte,<br/>Gutscheine, Inhalte, Einstellungen"]
    BO3["/instalar"]
  end
  SH["packages/shared<br/>Geld, Gutscheine, Status,<br/>Lieferung, Branchen, Zahlungssignaturen"]
  SF -.-> SH
  BO -.-> SH
  subgraph SB["Supabase (ein einziges Projekt)"]
    DB[("Postgres + RLS<br/>cambiar_estado_pedido()")]
    AU[Auth: Kundschaft und Team]
    ST[Storage: Bilder]
  end
  SF --> SB
  BO --> SB
  PAY["Stripe oder Mercado Pago<br/>(optional)"]
  SF2 -. "legt die Zahlung an" .-> PAY
  PAY -. "signierte Meldung" .-> SF3
  BO2 -. "neue Bestellung" .-> SL["Slack (optional)"]
```

**Eine Bestellung von Anfang bis Ende:**

```mermaid
sequenceDiagram
  participant N as Browser
  participant A as checkout.ts (Server)
  participant D as Postgres
  participant L as Verwaltungsbereich
  N->>A: Warenkorb, Daten, Lieferung, Gutschein, Zahlungsart
  A->>D: Liest Preise, Bestand, Gutschein und Liefergebiete (vertraut dem Browser nicht)
  A->>D: Fügt orders + order_items mit dem Service-Schlüssel ein
  A-->>N: „Bestellung eingegangen“ oder die Seite des Zahlungsanbieters
  L->>D: cambiar_estado_pedido(id, 'confirmed')
  D->>D: Prüft den Übergang und bucht per Trigger den Bestand ab
  L->>D: preparing, ready, delivered (oder cancelled: der Trigger bucht den Bestand zurück)
```

**Die wichtigsten Tabellen:**

```mermaid
erDiagram
  customers ||--o{ orders : "gibt auf"
  customers ||--o{ addresses : "speichert"
  addresses ||--o{ orders : "Lieferadresse"
  coupons ||--o{ orders : "gewährt Rabatt"
  orders ||--|{ order_items : "enthält"
  product_variants ||--o{ order_items : "verkauft als"
  products ||--|{ product_variants : "hat"
  product_variants ||--|| inventory : "Bestand"
  product_variants ||--o{ inventory_adjustments : "Verlauf"
  products ||--o{ bundle_items : "Paket"
  products ||--o{ reviews : "Bewertungen"
  staff_profiles }o--|| AUTH_USERS : "ist"
  customers }o--|| AUTH_USERS : "ist"
```

Dazu kommen: `delivery_zones` (Liefergebiete), `app_config` (Einstellungen wie die
Versandkosten), `cms_content` (Texte der Startseite), `product_images`,
`notification_log` und die Tabellen für Abos (ausgeschaltet).

- **Monorepo mit npm Workspaces**: ein einziges `npm install` im Stammverzeichnis.
- **Der Checkout vertraut dem Browser nicht.** `storefront/app/actions/checkout.ts`
  berechnet Preise, Bestand und Gutschein auf dem Server neu und legt die Bestellung mit
  dem Service-Schlüssel an.
- **Nur eine Stelle entscheidet über den Status einer Bestellung**: Die SQL-Funktion
  `cambiar_estado_pedido()` (Migration 004) prüft jeden Übergang. Ein Trigger bucht den
  Bestand beim Bestätigen ab und beim Stornieren zurück.
  `packages/shared/estados-pedido.ts` ist die Kopie für die Oberfläche, und ein Test
  stellt sicher, dass beide übereinstimmen.
- **Team**: Tabelle `staff_profiles` (Rollen `admin` und `staff`). `backoffice/proxy.ts`
  weist im Verwaltungsbereich alle ab, die nicht zum aktiven Team gehören, und jede
  Seite und Aktion prüft noch einmal mit `requireStaff()` oder `requireAdmin()` (`backoffice/lib/auth.ts`).
- **Online-Zahlung ist optional und ab Werk aus** (Abschnitt 14). Ohne sie bleibt die
  Bestellung *Ausstehend*, und der Shop kassiert außerhalb des Systems. Mit ihr ziehen
  Stripe oder Mercado Pago das Geld ein, und deren Meldung setzt den Zahlungsstatus; den
  Status der Bestellung führt weiterhin das Team fort.
- **Ein Code für verschiedene Geschäfte**: Die Branche (`NEXT_PUBLIC_NICHO`) bestimmt
  Kategorien, Beispieltexte und welche Produktdaten angezeigt werden (Abschnitt 12).
- Für Abos gibt es Tabellen, sie sind aber ausgeschaltet
  (`features.subscriptions` in `packages/shared/site-config.ts`).

---

## 2. Kostenloser Stack und seine Grenzen

Die Zahlen stammen von den offiziellen Seiten, abgerufen am 18. Dezember 2026. Prüfe
sie, bevor du dich entscheidest: Sie ändern sich ohne Ankündigung.

| Baustein | Dienst | Was kostenlos ist | Was du wissen musst |
|---|---|---|---|
| Datenbank, Auth und Dateien | Supabase Free | 500 MB Datenbank, 1 GB Dateien, 5 GB Datenübertragung, 50.000 aktive Nutzer im Monat, 2 aktive Projekte | **Keine automatischen Backups** (Abschnitt 8). Das Projekt **wird nach 1 Woche ohne Aktivität pausiert**. |
| E-Mails zum Konto | Eigenes SMTP (Resend, Brevo oder Gmail) | Resend: 3.000 im Monat und 100 am Tag mit verifizierter Domain. Brevo: 300 am Tag. Privates Gmail: bis zu 500 am Tag. | Die E-Mails von Supabase **kommen bei deiner Kundschaft nicht an** (Abschnitt 6). |
| Shop und Verwaltungsbereich | Vercel Hobby | Kostenloser Tarif mit monatlichen Limits | Die Bedingungen (Abschnitt 4) beschränken Hobby auf **private oder nicht kommerzielle Nutzung** ([vercel.com/terms](https://vercel.com/terms)). Ein Shop, der verkauft, ist kommerzielle Nutzung: Nimm Vercel Pro oder einen anderen Hoster. |
| Shop und Verwaltungsbereich (Alternative) | Render Free | 750 Stunden im Monat pro Workspace | Schläft nach 15 Minuten ohne Besuche ein und braucht rund eine Minute zum Aufwachen. Render schreibt: „Do not use them for production applications“ ([render.com/docs/free](https://render.com/docs/free)). |
| Shop und Verwaltungsbereich (Alternative) | Netlify Free | 300 Credits im Monat, festes Limit, kein automatisches Nachladen | Laut der Seite ideal für kleine Experimente; weder die Preis- noch die Tarifseite erwähnt kommerzielle Nutzung ([Preise](https://netlify.com/pricing), [Tarife](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/)). |
| Shop und Verwaltungsbereich (Alternative) | Cloudflare Workers Free (mit OpenNext) | 100.000 Anfragen am Tag | 10 ms CPU pro Anfrage: Teste den kompletten Checkout, bevor du umziehst. |
| Benachrichtigungen zu Bestellungen | Slack (eingehender Webhook) | Im kostenlosen Slack enthalten | Optional. |
| Domain | Beliebiger Registrar | — | Kostet jährlich. Du brauchst sie, damit E-Mails zuverlässig ankommen. |

Ganz ehrlich: Mit dem zu 100 % kostenlosen Stack funktioniert der Shop für Tests und
kleine Mengen, aber das Hosting eines Shops, der verkauft, passt nicht in den
kostenlosen Tarif von Vercel, und Render Free schläft ein. An dieser Stelle musst du
heute bezahlen oder genau hinsehen. **Wer über das Hosting entscheidet**: wer den Shop
installiert; der Code hängt von keinem Anbieter ab.

Die Online-Zahlung (Abschnitt 14) hat in diesem Projekt keine Monatsgebühr: Jeder
Anbieter verlangt seine eigene Gebühr pro Verkauf, legt sie selbst fest und ändert sie
von Zeit zu Zeit.

---

## 3. Lokale Installation

Voraussetzungen: Node.js 20.9 oder neuer, [Supabase CLI](https://supabase.com/docs/guides/cli) und Docker.

```bash
git clone <este-repo> && cd tienda-abierta-v1
supabase init && supabase start          # gibt URL und lokale Schlüssel aus
supabase db reset                        # Migrationen + erfundene Beispieldaten

npm install                              # EINMAL, im Stammverzeichnis
cp storefront/.env.example storefront/.env.local
cp backoffice/.env.example backoffice/.env.local   # URL und Schlüssel in beide einfügen
npm run dev:tienda                       # http://localhost:3000
npm run dev:panel                        # http://localhost:3001 (zweites Terminal)
```

Beispielkonto für das Team: `admin@example.org` / `dev-password-123` (nur lokal). Lokal
verschickte E-Mails siehst du in Inbucket/Mailpit unter der Adresse, die `supabase start` ausgibt.

Die Beispieldaten (`seed.sql`) stammen von einer Bäckerei mit Lebensmitteln und Getränken: Setze `NEXT_PUBLIC_NICHO=alimentos`
in beiden `.env.local`, damit Kategorien und Produktseiten zusammenpassen.

---

## 4. Installation für den Echtbetrieb, Schritt für Schritt

Nutze **zwei Supabase-Projekte**: eines zum Testen und eines für den Echtbetrieb.

### 4.0 Geführte Installation (ohne Terminal)

Der kurze Weg ohne CLI und Terminal (derselbe wie im README):

1. Lege das Projekt bei Supabase an.
2. *SQL Editor*: Füge `supabase/instalacion-completa.sql` vollständig ein und klicke
   genau einmal auf **Run**, in einem neuen Projekt. Die Datei enthält alle Migrationen
   in der richtigen Reihenfolge; `npm run sql:instalacion` erzeugt sie neu, und die CI
   prüft, ob sie aktuell ist.
3. Deploye Shop und Verwaltungsbereich (Buttons im README oder Abschnitt 4.3) mit den
   Variablen aus Abschnitt 5. Ergänze beim Verwaltungsbereich `CLAVE_INSTALACION`.
4. Öffne `https://<tu-panel>/instalar`.

**Die Prüfliste in `/instalar`**. Jede Zeile hat ein ✓ (bereit), ein ✗ (fehlt) oder ein
! (ansehen). Angezeigt werden nur Ja oder Nein und die NAMEN der Variablen, niemals Werte:

![Prüfung in /instalar mit einer frisch angelegten Datenbank](../img/instalacion/instalar-1-revision.png)

| Zeile | Was geprüft wird |
|---|---|
| Variablen für Supabase | Ob der Verwaltungsbereich `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` und `SUPABASE_SERVICE_ROLE_KEY` hat. |
| Datenbank | Ob die Tabellen und die Spalten aus Migration 006 vorhanden sind. |
| Administrationskonto | Ob es in `staff_profiles` schon ein aktives Konto mit der Rolle `admin` gibt. |
| Installationsschlüssel | Ob `CLAVE_INSTALACION` vorhanden ist, solange es kein Administrationskonto gibt; danach, ob du die Variable gelöscht hast. |
| Branche | Die aktive Branche (`NEXT_PUBLIC_NICHO`). |
| Lieferarten | Die aktiven Lieferarten und ob Liefergebiete fehlen. |
| Online-Zahlung | Fragt beim Shop nach (`<NEXT_PUBLIC_SITE_URL>/api/pagos-en-linea/estado`), welcher Anbieter eingestellt ist und welche Variablen fehlen. |
| E-Mail (SMTP) | Erinnerung: Das lässt sich von hier aus nicht prüfen (Abschnitt 6). |
| Datenschutzhinweise | Ob noch die Vorlage verwendet wird. |

**Erstes Konto**: Solange es kein Administrationskonto gibt, zeigt `/instalar` ein
Formular (Installationsschlüssel, Name, E-Mail-Adresse und ein Passwort mit mindestens
12 Zeichen). Es funktioniert nur, wenn `CLAVE_INSTALACION` im Verwaltungsbereich
vorhanden ist und der eingegebene Schlüssel übereinstimmt; erlaubt sind 5 Versuche pro
IP-Adresse alle 15 Minuten. Angelegt werden der bereits bestätigte Benutzer in Supabase
Auth und seine Zeile in `staff_profiles` mit der Rolle `admin`.
Gibt es ein Administrationskonto, verschwindet das Formular: Ohne Anmeldung steht auf
der Seite nur, dass das System installiert ist; angemeldet als Administration siehst du
die vollständige Liste.

| Formular für das erste Konto | Ergebnis |
|---|---|
| ![Formular für das erste Konto](../img/instalacion/instalar-2-formulario.png) | ![Administrationskonto angelegt](../img/instalacion/instalar-3-listo.png) |

> [!IMPORTANT]
> Ist das Konto angelegt, lösche `CLAVE_INSTALACION` beim Hoster des
> Verwaltungsbereichs und deploye neu. `/instalar` erinnert dich mit einem **!** daran,
> solange die Variable noch existiert.

### 4.1 Supabase

1. Lege das Projekt bei [supabase.com](https://supabase.com) an und bewahre das
   Datenbankpasswort in einem Passwortmanager auf.
2. Spiele die Migrationen mit der CLI ein:
   ```bash
   supabase login
   supabase link --project-ref <ID-del-proyecto>
   supabase db push
   ```
   oder ohne Terminal, indem du `supabase/instalacion-completa.sql` in den *SQL Editor*
   einfügst (Abschnitt 4.0). **Führe `seed.sql` nicht im Echtbetrieb aus.**
3. *Authentication → URL Configuration*:
   - **Site URL**: `https://tu-tienda.mx`
   - **Redirect URLs**: `https://tu-tienda.mx/**` und `https://panel.tu-tienda.mx/**`
4. *Authentication*: Aktiviere beim Anbieter Email die Optionen **Confirm email** und
   **Secure password change**. Lass die Registrierung erlaubt (die Kundschaft legt ihre
   Konten selbst an).
5. Richte die E-Mail ein (Abschnitt 6) und übernimm die Vorlagen aus `docs/correos/`.
6. *Project Settings → API*: Kopiere die URL, den Schlüssel `anon` und den Schlüssel `service_role`.

### 4.2 Das erste Konto für den Verwaltungsbereich

Am einfachsten geht es über `/instalar` (Abschnitt 4.0). Von Hand, direkt in Supabase:

1. *Authentication → Users → Add user*: E-Mail-Adresse und Passwort, mit **Auto Confirm User**.
2. Mit der `UID` dieses Kontos im *SQL Editor*:
   ```sql
   INSERT INTO public.staff_profiles (id, full_name, role, is_active)
   VALUES ('<UID>', 'Nombre Apellido', 'admin', true);
   ```
3. Für weitere Personen im Team wiederholst du das mit `role = 'staff'` (oder `'admin'`,
   wenn sie die *Einstellungen* sehen sollen). Zugang entziehen: `is_active = false`.

### 4.3 Shop und Verwaltungsbereich

Zwei Projekte beim Hoster, die beide auf dasselbe Supabase-Projekt zeigen:

| Projekt | Root Directory | Vorgeschlagene Domain |
|---|---|---|
| Shop | `storefront/` | `tu-tienda.mx` |
| Verwaltungsbereich | `backoffice/` | `panel.tu-tienda.mx` |

Lass bei Vercel *Include files outside the root directory* eingeschaltet (das ist der
Standard): Beide Apps importieren `packages/shared`. Trage in jedem Projekt die
Variablen aus Abschnitt 5 ein.

**Render**: `render.yaml` (Blueprint) legt beide Webdienste mit
`npm ci && npm run build -w storefront` / `-w backoffice` und
`npm run start -w storefront` / `-w backoffice` an. Der Button im README verwendet die
Datei; beim Anlegen wirst du nach jeder geheimen Variable gefragt.

**Netlify**: `netlify.toml` ist für zwei Apps im selben Repository keine einfache Lösung
und deshalb nicht enthalten. Lege zwei Sites aus demselben Repository an, eine mit
`storefront` als *Base directory* und eine mit `backoffice`, jeweils mit den Variablen
aus Abschnitt 5.

Die Variablen `NEXT_PUBLIC_*` werden beim Build in den Code übernommen: Deploye nach
jeder Änderung neu.

### 4.4 Vor der Eröffnung

- Fülle `NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO` und
  `NEXT_PUBLIC_CORREO_PRIVACIDAD` aus und **lass die Datenschutzhinweise anwaltlich
  prüfen**: Sie sind eine Vorlage, und das steht auch auf der Seite selbst, solange
  deine Angaben fehlen.
- Nutzt du die Lieferart `zonas`, lege die Liefergebiete unter *Einstellungen* an.
- Öffne `/instalar`, während du als Administration angemeldet bist, und achte darauf,
  dass kein ✗ übrig ist.
- Mach einen Testkauf, führe ihn bis *Übergeben* durch und prüfe den Bestand.
- Lege ein Kundenkonto mit einer echten E-Mail-Adresse an: Die Bestätigungs-E-Mail muss
  auf Spanisch ankommen, und der Link muss *Mein Konto* öffnen.

---

## 5. Umgebungsvariablen

In jeder `.env.example` (Shop und Verwaltungsbereich) steht Zeile für Zeile, woher der
jeweilige Wert kommt. Übersicht:

| Variable | Shop | Verwaltung | Wofür | Geheim? |
|---|:-:|:-:|---|---|
| **Pflicht** | | | | |
| `NEXT_PUBLIC_SUPABASE_URL` | ✓ | ✓ | URL des Projekts | Nein |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✓ | ✓ | Öffentlicher Schlüssel; RLS schützt die Daten | Nein |
| `SUPABASE_SERVICE_ROLE_KEY` | ✓ | ✓ | Umgeht RLS. Shop: Bestellungen anlegen und Gutscheine prüfen. Verwaltungsbereich: nach `requireStaff()` und in `/instalar` | **Ja** |
| `CLAVE_INSTALACION` | | ✓ | Das erste Administrationskonto in `/instalar` anlegen. Danach löschen | **Ja** |
| **Marke und Branche** (gleiche Werte in beiden Apps) | | | | |
| `NEXT_PUBLIC_NICHO` | ✓ | ✓ | `generico` (Standard), `alimentos`, `ropa`, `artesanias`, `abarrotes`, `belleza` | Nein |
| `NEXT_PUBLIC_NOMBRE_NEGOCIO` | ✓ | ✓ | Name des Shops | Nein |
| `NEXT_PUBLIC_ESLOGAN` | ✓ | | Satz unter dem Namen (leer = der aus der Branche) | Nein |
| `NEXT_PUBLIC_CIUDAD` | ✓ | | Stadt in der Fußzeile | Nein |
| `NEXT_PUBLIC_CORREO_CONTACTO` | ✓ | | Öffentliche E-Mail-Adresse | Nein |
| `NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO`, `NEXT_PUBLIC_CORREO_PRIVACIDAD` | ✓ | ✓ | Datenschutzhinweise (der Verwaltungsbereich prüft nur, ob sie ausgefüllt sind) | Nein |
| **Lieferung** | | | | |
| `NEXT_PUBLIC_ENTREGA` | ✓ | ✓ | Aktive Lieferarten, durch Komma getrennt: `zonas,recoger,envio` (leer = die aus der Branche) | Nein |
| `NEXT_PUBLIC_DIRECCION_TIENDA` | ✓ | | Adresse für „Abholung im Laden“ | Nein |
| `NEXT_PUBLIC_COSTO_ENVIO` | ✓ | | Kosten für landesweiten Versand in Pesos (der Verwaltungsbereich kann sie ändern und hat Vorrang) | Nein |
| **Online-Zahlung** (Abschnitt 14) | | | | |
| `PAGOS_EN_LINEA` | ✓ | | `desactivado` (Standard), `stripe` oder `mercadopago` | Nein |
| `NEXT_PUBLIC_SITE_URL` | ✓ | ✓ | Öffentliche URL des SHOPS. Im Shop: Rückkehrseiten und Meldung. Im Verwaltungsbereich: die Zahlung aus `/instalar` prüfen | Nein |
| `PAGOS_MONEDA` | ✓ | | Währung der Zahlung (Standard: MXN) | Nein |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | ✓ | | Stripe | **Ja** |
| `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET` | ✓ | | Mercado Pago (das Webhook-Secret ist optional, aber empfohlen) | **Ja** |
| **Optional** | | | | |
| `SLACK_WEBHOOK_URL` | ✓ | ✓ | Benachrichtigung über Bestellungen in Slack. Leer = wird nicht gesendet | **Ja** |
| `NEXT_PUBLIC_APP_URL` | | ✓ | Öffentliche URL des Verwaltungsbereichs | Nein |
| **KI-Assistent** (Abschnitt 19, optional) | | | | |
| `ASISTENTE_PROVEEDOR` | | ✓ | `desactivado` (Standard), `openai`, `anthropic`, `gemini` oder `demo` | Nein |
| `ASISTENTE_MODELO` | | ✓ | Name des Modells (Pflicht, außer bei `demo`) | Nein |
| `ASISTENTE_LLAVE` | | ✓ | Schlüssel des Anbieters (Pflicht bei `anthropic` und `gemini`; lokale Modelle brauchen keinen) | **Ja** |
| `ASISTENTE_URL` | | ✓ | Basisadresse der API (leer = die des Anbieters; für kompatible APIs und lokale Modelle) | Nein |
| `ASISTENTE_MAX_TOKENS` | | ✓ | Maximale Länge jeder Antwort (leer = 800) | Nein |

Gib einem geheimen Schlüssel niemals das Präfix `NEXT_PUBLIC_`: Alles, was so beginnt,
landet im Browser. Und denk daran: `NEXT_PUBLIC_*` wird beim Build übernommen, nach
einer Änderung musst du also neu deployen.

---

## 6. E-Mail: Konto bestätigen und Passwort zurücksetzen

**Kurze Antwort: Beide Funktionen sind eingebaut und laufen im kostenlosen Tarif, aber
erst, wenn du einen eigenen Mailserver (SMTP) anschließt. Auch der kann kostenlos sein.**

### Warum das nötig ist

Die E-Mail-Funktion, die Supabase mitbringt, ist laut Dokumentation **nicht für den
Echtbetrieb gedacht**: Sie stellt nur an Adressen zu, die in Supabase zum Projektteam
gehören, und erlaubt 2 E-Mails pro Stunde. Wer sich im Shop registriert, bekäme die
Bestätigung nie und könnte sich nicht anmelden. Mit eigenem SMTP, eingerichtet im
Dashboard von Supabase, steigt das Limit auf 30 E-Mails pro Stunde (einstellbar unter
*Authentication → Rate Limits*).

### Kostenlose Möglichkeiten

| Möglichkeit | Kostenloses Limit | Was du brauchst |
|---|---|---|
| Resend | 3.000 im Monat, 100 am Tag | Eigene verifizierte Domain (DNS-Einträge) |
| Brevo | 300 am Tag | Verifizierten Absender; mit eigener Domain kommen die E-Mails zuverlässiger an |
| Gmail | 500 am Tag (privates Konto) | Zwei-Faktor-Authentifizierung bei Google und ein App-Passwort. Für den Anfang; ein Shop sollte besser seine eigene Domain nutzen. |

Für einen Shop mit vielen Registrierungen am Tag können 100 E-Mails täglich (Resend)
während einer Kampagne knapp werden: Brevo bietet kostenlos mehr Spielraum.

### Einrichten (Beispiel mit Resend)

1. Lege das Konto an, füge deine Domain hinzu und erstelle die verlangten DNS-Einträge.
2. Erstelle einen API-Key.
3. Supabase → *Authentication → Emails → SMTP Settings*: Host `smtp.resend.com`,
   Port `465`, Benutzer `resend`, Passwort: der API-Key. Absender
   `no-responder@tu-tienda.mx`.
4. Übernimm die Vorlagen aus `docs/correos/` (siehe das README dort).

### Wie es im Code funktioniert

| Schritt | Datei |
|---|---|
| Registrierung mit `signUp` (Name in den Metadaten, Ziel `/auth/confirm?next=/account`) | `storefront/components/account/storefront-login-form.tsx` |
| Zurücksetzen anfordern (`resetPasswordForEmail`) | `storefront/components/account/recuperar-form.tsx`, `backoffice/components/auth/recuperar-form.tsx` |
| Link prüfen: `token_hash` mit `verifyOtp` (jedes Gerät) oder `code` (gleicher Browser) | `storefront/app/auth/confirm/route.ts`, `backoffice/app/auth/confirm/route.ts` |
| Beim Bestätigen die Zeile in `customers` anlegen | `storefront/lib/cliente.ts` |
| Neues Passwort festlegen | `/account/nueva-contrasena` und `/login/nueva-contrasena` |
| Gemeinsame Regeln (sicheres Ziel, Mindestlänge) | `packages/shared/rutas.ts` |

`/auth/callback` bleibt für ältere E-Mails als Alias von `/auth/confirm` bestehen.

---

## 7. Zwei-Faktor-Authentifizierung

Supabase bietet TOTP (ein Code aus einer Authenticator-App) in allen Tarifen kostenlos an.
**Tienda Abierta nutzt das noch nicht.** Für den Verwaltungsbereich lohnt es sich: Wer
dort hineinkommt, sieht Daten der Kundschaft und ändert Bestellungen. Consultorio
Abierto hat es bereits eingebaut (`lib/mfa.ts`, `/seguridad`, `/verificar-2fa` und
Migration 047); dasselbe Muster passt hier für `staff_profiles`. Für die Kundschaft ist
es nicht zu empfehlen: Es macht das Einkaufen umständlicher.

---

## 8. Backups und Wiederherstellung

Der kostenlose Tarif von Supabase **enthält keine automatischen Backups**. Das komplette
Vorgehen (Backup, Verschlüsselung, Test der Wiederherstellung, Vorfälle und Aufbewahrung
von Daten) steht in [OPERACION.md](OPERACION.md).

```bash
pg_dump "$DB_URL" --schema=public --data-only -Fc -f "respaldo_datos_$(date +%F).dump"
```

Die Bilder aus Storage musst du getrennt sichern.

---

## 9. Abhängigkeitskarte und `npm run impacto`

- **`docs/MAPA.md`** wird automatisch erzeugt: Für jedes zentrale Modul (Liste in
  `scripts/mapa/config.json`) steht dort jede exportierte Funktion, wie oft sie genutzt
  wird und welche Datei und Funktion sie aufruft (Seite, API, Aktion, Komponente, Modul
  oder Infrastruktur). Am Ende folgen die SQL-Funktionen, ihre Trigger und Policies und
  wer was aufruft.
- **`npm run impacto -- <función>`** folgt der ganzen Aufrufkette nach oben und listet
  die Seiten und APIs auf, die du neu testen musst.

```bash
npm install                      # die Karte nutzt das TypeScript des Projekts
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

So gehst du vor, wenn du eine Regel änderst:

1. `npm run impacto -- <función>` ausführen und notieren, was zu testen ist.
2. Die Änderung machen und diese Seiten testen.
3. `npm run mapa` ausführen und `docs/MAPA.md` im selben Commit mitgeben.

Die CI führt `npm run mapa:check` aus und schlägt fehl, wenn die Karte veraltet ist. Ein
neues zentrales Modul trägst du in `scripts/mapa/config.json` ein.

---

## 10. Tests und automatische Prüfung

| Was | Wie |
|---|---|
| Gemeinsame Regeln (Geld, Gutscheine, Status, Routen, Branchen, Lieferung, Zahlungssignaturen, KI-Assistent) | `npm test` |
| Typen | `npm run type-check` |
| Lint | `npm run lint` |
| Berechtigungen (RLS) | `psql "$DB_URL" -f supabase/tests/rls_test.sql` |
| Das letzte Stück (100 Bestellungen gleichzeitig) | `bash supabase/tests/ultima_pieza.sh` in einer Testdatenbank mit `max_connections` von mindestens 150 |
| Karte aktuell | `npm run mapa:check` |
| Installationsdatei aktuell | `npm run sql:instalacion:check` |
| End-to-End in echten Browsern (Playwright) | `e2e/README.md` |

Die CI (`.github/workflows/ci.yml`) führt das alles bei jedem Push aus, dazu die
Migrationen und RLS auf einem leeren Postgres (`supabase/tests/supabase-shim.sql` bildet
das Nötigste von Supabase nach) und die komplette Installation in einer zweiten
Datenbank, in einer einzigen Anfrage wie im SQL Editor.

```mermaid
flowchart LR
  P[Push oder Pull Request] --> A["apps<br/>type-check, lint, test,<br/>mapa:check, sql:instalacion:check, build"]
  P --> D["db<br/>Migrationen + RLS<br/>+ komplette Installation"]
  P --> E["e2e<br/>Supabase lokal, Shop und Verwaltungsbereich,<br/>6 Browser und Bildschirme"]
  A --> V{Alles grün?}
  D --> V
  E --> V
  V -- Ja --> M[Kann in main gemergt werden]
  V -- Nein --> X[Wird im Branch korrigiert]
```

---

## 11. Häufige Probleme

| Symptom | Wahrscheinliche Ursache | Was du tun kannst |
|---|---|---|
| Jemand registriert sich, und die Bestätigung kommt nie an | Kein eigenes SMTP | Abschnitt 6 |
| "Email address not authorized" | Kein eigenes SMTP | Abschnitt 6 |
| Der Link aus der E-Mail landet auf der Startseite | Die Adresse fehlt in den *Redirect URLs* | Abschnitt 4.1, Schritt 3 |
| „Der Link aus der E-Mail ist ungültig oder abgelaufen“ | Er wurde schon benutzt oder ist abgelaufen | Einen neuen anfordern |
| „Dein Konto hat keinen Zugang zum Verwaltungsbereich“ | Es steht nicht in `staff_profiles` oder ist inaktiv | Abschnitt 4.2 |
| „In dieses Gebiet liefern wir leider noch nicht“ | Gebiet nicht angelegt | *Einstellungen → Liefergebiete* |
| Eine Bestellung wechselt nicht in den nächsten Status | Der Übergang ist nicht erlaubt, oder der Bestand fehlt | Lies die Meldung; die Tabelle steckt in `cambiar_estado_pedido()` |
| CI schlägt bei `mapa:check` fehl | Du hast eine Regel geändert, ohne die Karte neu zu erzeugen | `npm run mapa` |
| CI schlägt bei `sql:instalacion:check` fehl | Du hast eine Migration ergänzt, ohne die Datei neu zu erzeugen | `npm run sql:instalacion` |
| Ich habe eine Variable `NEXT_PUBLIC_*` geändert und sehe keinen Unterschied | Sie werden beim Build übernommen | Neu deployen |
| Der Verwaltungsbereich zeigt andere Kategorien als der Shop | `NEXT_PUBLIC_NICHO` ist in den Apps unterschiedlich | In beiden denselben Wert setzen und neu deployen |
| „Jetzt online bezahlen“ erscheint nicht | Eine Variable für die Zahlung fehlt | Log des Shops (`[pagos] ... faltan: ...`) oder `/instalar` |
| Es wurde bezahlt, aber die Zahlung steht weiter auf „Ausstehend“ | Die Meldung kam nicht an, oder die Signatur stimmt nicht | Abschnitt 14.5 |
| `/instalar` meldet „Das System ist bereits installiert“ | Es gibt schon ein Administrationskonto | Melde dich mit diesem Konto an, um die Liste zu sehen |

---

## 12. Branchen und Anpassung ohne Code

Ein Code reicht für verschiedene Geschäfte. `NEXT_PUBLIC_NICHO` (im Shop und im
Verwaltungsbereich mit demselben Wert) wählt ein *Preset* aus `packages/shared/nichos.ts`:

| Branche | Für welches Geschäft | Variante | Abschnitte der Produktseite | Vorgeschlagene Lieferart |
|---|---|---|---|---|
| `generico` (Standard) | Jedes Geschäft | Packungsgröße | Warnhinweise | Abholung, Liefergebiete |
| `alimentos` | Bäckerei, Vorräte, Getränke, Hausgemachtes (die Beispieldaten) | Packungsgröße | Zutaten, Nährwerttabelle, Siegel, Nettofüllmenge, Warnhinweise | Liefergebiete, Abholung |
| `ropa` | Kleidung und Accessoires | Größe | Warnhinweise | Versand, Abholung |
| `artesanias` | Kunsthandwerk und Geschenke | Modell | Warnhinweise | Versand, Abholung |
| `abarrotes` | Laden um die Ecke | Packungsgröße | Zutaten, Nährwerttabelle, Siegel, Nettofüllmenge, Warnhinweise | Liefergebiete, Abholung |
| `belleza` | Kosmetik und Körperpflege | Packungsgröße | Inhaltsstoffe, Siegel, Nettofüllmenge, Warnhinweise | Versand, Abholung |

Jedes Preset legt fest: Slogan und Beispielbeschreibung, Kategorien (Name und Farbe),
wie die Variante heißt, die Bezeichnungen der Produkttypen, welche Abschnitte die
Produktseite zeigt, den Text jedes Siegels und die vorgeschlagenen Lieferarten.
Beschreibung sowie *Anwendung und Pflege* hängen nicht vom Preset ab: Die Produktseite
zeigt sie in jeder Branche, wenn sie beim Produkt ausgefüllt sind.

**Priorität** (dokumentiert in `packages/shared/site-config.ts`): Zuerst gilt die
Variable `NEXT_PUBLIC_*`, wenn etwas darin steht, sonst das Preset der Branche, sonst
der Standardwert aus der Datei.

**Was sich ohne Code ändern lässt**:

| Ich möchte ändern... | Wo |
|---|---|
| Name, Slogan, Stadt, E-Mail-Adresse, rechtliche Angaben | Variablen `NEXT_PUBLIC_*` (Abschnitt 5) und neu deployen |
| Branche (Kategorien, Produktseiten) | `NEXT_PUBLIC_NICHO` |
| Texte und Bild der Startseite, „Über uns“ | Panel → *Inhalte* |
| Produkte, Preise, Bestand, Gutscheine | Verwaltungsbereich |
| Liefergebiete und Versandkosten | Panel → *Einstellungen* |
| Farben, Schriften, Ecken, Produkte pro Reihe, Reihenfolge der Startseite | Panel → *Erscheinungsbild* (Abschnitt [17](#17-erscheinungsbild-themen-und-design-tokens)) |

**Produkttypen**: In der Datenbank gibt es `simple` (normal, Migration 006), `juice`
(Getränk), `shot` (bleibt aus Kompatibilitätsgründen; keine Branche bietet ihn an) und
`bundle` (Paket). Jede Branche bestimmt, welche davon sie anbietet und wie sie heißen;
ein älteres Produkt mit einem anderen Typ wird weiterhin angezeigt.

**Daten, die eine Branche nicht nutzt**: Sie werden im Shop und im Verwaltungsbereich
ausgeblendet, aber nicht aus der Datenbank gelöscht. Wechselst du die Branche, sind sie
wieder da.

**Eine Branche hinzufügen**: Kopiere ein Preset in `nichos.ts`, ändere Name und Texte und
trage es in `NOMBRES_NICHO` ein. Führe `npm test` aus (prüft, ob das Preset vollständig ist).

---

## 13. Lieferarten

`NEXT_PUBLIC_ENTREGA` (zum Beispiel `zonas,recoger`) schaltet die Lieferarten ein; leer =
die aus der Branche. Die Regel steht in `packages/shared/entrega.ts`, und der Checkout
auf dem Server wendet sie noch einmal an: Der Browser macht nur einen Vorschlag.

| Lieferart | Was die Kundschaft angibt | Kosten | Was der Shop einstellt |
|---|---|---|---|
| `zonas` | Adresse und ein Gebiet aus der Liste | Kostenlos | Liefergebiete unter Panel → *Einstellungen* |
| `recoger` | Keine Adresse | Kostenlos | `NEXT_PUBLIC_DIRECCION_TIENDA` (sieht die Kundschaft) |
| `envio` | Vollständige Adresse mit Stadt und Bundesstaat; jede gültige mexikanische Postleitzahl | Fester Preis | Panel → *Einstellungen* (hat Vorrang) oder `NEXT_PUBLIC_COSTO_ENVIO` in Pesos |

Die Bestellung speichert `delivery_mode` und `shipping_cents`; `total_cents` enthält den
Versand bereits. Der Gutschein gilt nur für die Produkte, nicht für den Versand.
Bestellungen aus der Zeit vor Migration 006 stehen auf `zonas` mit Versandkosten 0.

---

## 14. Online-Zahlung (optional)

Ab Werk aus. Ist sie aus oder fehlt etwas, funktioniert der Shop wie gewohnt („wir melden
uns wegen der Zahlung“), und der Grund steht im Log des Shops (nur die Namen der Variablen).

### 14.1 So funktioniert es

1. Die Kundin oder der Kunde wählt **Jetzt online bezahlen**. Der Server legt die
   Bestellung an (`payment_method` = `stripe` oder `mercadopago`, `payment_status` = `pending`),
   erstellt die Zahlung mit der ID der Bestellung als Referenz und leitet zur Seite des
   Anbieters weiter.
2. Kann die Zahlung nicht angelegt werden, geht die Bestellung **nicht verloren**: Sie
   bleibt ausstehend, und es erscheint der Hinweis, dass sich der Shop meldet.
3. Der Anbieter meldet sich bei `/api/pagos-en-linea/aviso`. Der Shop prüft die Signatur
   (400, wenn sie ungültig ist), sucht die Bestellung, vergleicht den Betrag mit
   `total_cents` (stimmt er nicht, wird die Bestellung nicht als bezahlt markiert, und im
   Log steht eine ALERTA) und setzt `payment_status` auf `paid` oder `failed`. Kommt
   dieselbe Meldung zweimal, ändert sich nichts.
4. Die Meldung **ändert den Status der Bestellung nicht**: Das Team bestätigt sie im
   Verwaltungsbereich, wo „Bezahlt“ und der Anbieter stehen.
5. Danach geht es zurück zu `/pago/gracias` oder `/pago/cancelado`. Auf diesen Seiten zu
   landen, beweist nichts: Nur die signierte Meldung setzt die Zahlung auf bezahlt.

```mermaid
sequenceDiagram
  actor C as Kundschaft
  participant T as Shop (Server)
  participant P as Stripe oder Mercado Pago
  participant D as Postgres
  C->>T: Bestellung mit „Jetzt online bezahlen“ senden
  T->>D: orders: status pending, payment_status pending
  T->>P: Zahlung anlegen (Referenz = ID der Bestellung, Betrag = total_cents)
  P-->>C: Bezahlseite des Anbieters
  C->>P: Bezahlt
  P->>T: POST /api/pagos-en-linea/aviso (signiert)
  T->>T: Prüft die Signatur (400, wenn ungültig)
  T->>D: Vergleicht den Betrag mit total_cents
  alt stimmt überein
    T->>D: payment_status = paid
  else stimmt nicht überein
    T->>T: ALERTA im Log, wird nicht als bezahlt markiert
  end
  P-->>C: Zurück zu /pago/gracias oder /pago/cancelado
```

Code: `storefront/lib/pagos-en-linea/` (Interface `ProveedorPago` in `tipos.ts`, ein
Adapter pro Anbieter, nur `fetch` und `node:crypto`) und
`packages/shared/firmas-pago.ts` (Prüfung der Signaturen, mit Tests).

### 14.2 Stripe

1. Lege dein Konto bei [stripe.com](https://stripe.com) an. Beginne im **Testmodus**
   (Sandbox): Die Schlüssel fangen mit `sk_test_` an.
2. *Developers → API keys*: Kopiere den **Secret key** nach `STRIPE_SECRET_KEY`.
3. *Workbench → Webhooks → Create an event destination*: Wähle **Your account**, als
   Payload-Format **Snapshot** (der Shop liest das vollständige Objekt; nimm nicht
   „Thin“) und die Ereignisse `checkout.session.completed`,
   `checkout.session.async_payment_succeeded` und `checkout.session.async_payment_failed`.
   Ziel: *Webhook endpoint* mit der URL `https://<tu-tienda>/api/pagos-en-linea/aviso`.
4. Kopiere das **Signing secret** (`whsec_...`) nach `STRIPE_WEBHOOK_SECRET`.
5. Im Shop: `PAGOS_EN_LINEA=stripe` und `NEXT_PUBLIC_SITE_URL=https://<tu-tienda>`.
   Deploye neu.

Quellen: [docs.stripe.com/webhooks](https://docs.stripe.com/webhooks) und
[eine Checkout Session anlegen](https://docs.stripe.com/api/checkout/sessions/create).

### 14.3 Mercado Pago

1. Lege bei Mercado Pago Developers unter *Tus integraciones* eine Anwendung für
   Checkout Pro an.
2. *Credenciales de prueba*: Kopiere das **Access Token** nach `MERCADOPAGO_ACCESS_TOKEN`.
3. *Webhooks*: URL `https://<tu-tienda>/api/pagos-en-linea/aviso`, Ereignis **Pagos**.
   Kopiere den **geheimen Schlüssel** nach `MERCADOPAGO_WEBHOOK_SECRET` (optional,
   empfohlen: Ohne ihn kann jeder die URL aufrufen, auch wenn der Shop die Zahlung immer
   mit deinem Token bei Mercado Pago gegenprüft).
4. Im Shop: `PAGOS_EN_LINEA=mercadopago` und `NEXT_PUBLIC_SITE_URL`. Deploye neu.

Mercado Pago akzeptiert nur URLs mit `https`: Lokal (`http://localhost`) gibt es weder
automatische Rückkehr noch Meldung; teste bei deinem Hoster. Alte Benachrichtigungen vom
Typ IPN (`?topic=...`) werden ignoriert.

Quellen: [Präferenz anlegen](https://www.mercadopago.com.br/developers/es/reference/online-payments/checkout-pro-preferences/create-preference/post),
[Zahlung abfragen](https://www.mercadopago.com.mx/developers/es/reference/payments/_payments_id/get),
[Benachrichtigungen](https://www.mercadopago.com.br/developers/es/docs/checkout-pro/payment-notifications) und
[Signatur x-signature](https://www.mercadopago.com.mx/developers/en/docs/checkout-api-orders/optional-notifications).

### 14.4 Testmodus und Echtbetrieb

- Mit Testschlüsseln fließt kein Geld: Nutze die Testkarten des jeweiligen Anbieters.
- Um wirklich zu kassieren, ersetze **beide Schlüssel** (den geheimen und den des
  Webhooks) durch die für den Echtbetrieb und deploye neu. Bei Stripe ist das
  Webhook-Ziel für den Echtbetrieb ein anderes und hat ein anderes Secret.
- **Gebühren**: Jeder Anbieter legt sie selbst fest, und sie ändern sich; sieh auf seiner
  Website nach. Dieses Projekt verlangt nichts pro Verkauf.
- **Währung**: `PAGOS_MONEDA` (Standard: MXN) muss eine sein, die dein Konto akzeptiert.
- **Hosting**: Das entscheidet, wer installiert. Damit die Meldung ankommt, muss der Shop
  mit `https` veröffentlicht und wach sein (bei Render Free kann die erste Meldung
  dauern, bis der Dienst aufgewacht ist; der Anbieter versucht es erneut).

### 14.5 Wenn etwas nicht stimmt

| Symptom | Was du prüfen solltest |
|---|---|
| „Jetzt online bezahlen“ erscheint nicht | `/instalar` oder das Log des Shops: `[pagos] ... faltan: ...` |
| Es wurde bezahlt, steht aber weiter auf „Ausstehend“ | Beim Anbieter den Verlauf des Webhooks: richtige URL, Antwort 200. Ein 400 = falsches Secret. |
| ALERTA zum Betrag im Log | Der eingezogene Betrag stimmt nicht mit der Gesamtsumme überein: Prüfe die Zahlung beim Anbieter, bevor du die Ware herausgibst. |
| Zahlung „Fehlgeschlagen“ | Der Anbieter hat die Zahlung abgelehnt; die Bestellung bleibt ausstehend, damit du außerhalb des Systems kassieren kannst. |

---

## 15. Screenshots der Handbücher

Die Bilder in `docs/img/` sind echte Screenshots, aufgenommen mit Playwright auf einer
lokalen Datenbank mit erfundenen Daten (`supabase/seed.sql` und
`scripts/manuales/datos-demo.sql`; die zweite Datei ergänzt Beispielnamen, Bestellungen
in jedem Status und Versandkosten). So erzeugst du sie neu, wenn sich Seiten geändert haben:

1. Starte Supabase lokal, den Shop und den Verwaltungsbereich wie in `e2e/README.md`, mit
   `NEXT_PUBLIC_NICHO=alimentos`, `NEXT_PUBLIC_ENTREGA=zonas,recoger,envio`,
   `PAGOS_EN_LINEA=stripe` (falsche Schlüssel), einer `NEXT_PUBLIC_DIRECCION_TIENDA` als Beispiel
   und beim Verwaltungsbereich `ASISTENTE_PROVEEDOR=demo` (der Screenshot des Assistenten entsteht im Demomodus).
2. `supabase db reset` (leere Datenbank, ohne Seed).
3. `cd e2e && npx playwright test -c playwright.capturas.config.ts --project=instalacion`
4. Lade die Daten: `psql "$DB_URL" -f supabase/seed.sql -f scripts/manuales/datos-demo.sql`
5. `npx playwright test -c playwright.capturas.config.ts --project=escritorio --project=celular`
   (braucht die lokalen Werte von `SUPABASE_URL` und `SUPABASE_SERVICE_ROLE_KEY`).
6. Verkleinere die Bilddateien: `python3 scripts/manuales/optimizar-imagenes.py docs/img` (braucht Pillow).

| Ordner | Inhalt |
|---|---|
| `docs/img/escritorio/` | Shop und Verwaltungsbereich in 1280×800 (ganze Seiten sind höher). |
| `docs/img/celular/` | Shop und Verwaltungsbereich auf dem iPhone 13 (390×844). |
| `docs/img/instalacion/` | Der Installationsassistent `/instalar` mit leerer Datenbank. |

---

## 16. Technisches Glossar

| Begriff | Bedeutung |
|---|---|
| App Router | Art, wie Next.js Routen im Ordner `app/` jeder Anwendung organisiert. |
| CI | Automatische Prüfung in GitHub Actions bei jeder Änderung. |
| Monorepo / Workspaces | Ein einziges Repository mit mehreren Apps (`storefront`, `backoffice`) und einem gemeinsamen Paket; `npm install` einmal im Stammverzeichnis. |
| Migration | Nummerierte SQL-Datei, die die Datenbank ändert; sie werden der Reihe nach eingespielt. |
| `instalacion-completa.sql` | Alle Migrationen zusammen, um sie einmal in den SQL Editor einzufügen. |
| `proxy.ts` | Code des Verwaltungsbereichs, der vor jeder Seite läuft und alle abweist, die nicht zum aktiven Team gehören. |
| RLS | *Row Level Security*: Regeln in Postgres, die bestimmen, welche Zeilen ein Konto sieht. |
| `service_role` | Geheimer Schlüssel von Supabase, der RLS umgeht; nur auf dem Server. |
| Server Action | Funktion auf dem Server, die ein Formular aufruft (zum Beispiel `checkout.ts`). |
| Trigger | Code in Postgres, der automatisch läuft, wenn sich eine Zeile ändert (hier: der Bestand beim Statuswechsel einer Bestellung). |
| Webhook / Meldung | Aufruf, den Stripe oder Mercado Pago an den Shop schickt, wenn sich eine Zahlung ändert. |
| `NEXT_PUBLIC_*` | Variablen, die beim Build in den Code übernommen werden; nach einer Änderung musst du neu deployen. |
| Design-Token | CSS-Variable mit einem Wert der Marke (`--color-accent`, `--radio`…). Alle Seiten nutzen sie statt einer festen Farbe. |
| KI-Anbieter | Dienst, der die Fragen an den Assistenten im Verwaltungsbereich beantwortet (OpenAI, Claude, Gemini oder ein eigenes Modell). Du wählst ihn mit `ASISTENTE_PROVEEDOR`. |
| *Prompt injection* | Text, der ein KI-Modell dazu bringen soll, seine Regeln zu ignorieren. Siehe 19.6. |

---

## 17. Erscheinungsbild: Themen und Design-Tokens

Zum Erscheinungsbild führen zwei Wege, die intern dasselbe nutzen: der Editor im
Verwaltungsbereich (ohne Programmieren) und einige wenige Dateien (mit Programmieren).
Shop und Verwaltungsbereich lesen dieselbe Konfiguration.

```mermaid
flowchart LR
  E["Panel → Erscheinungsbild<br/>(admin)"] -->|guardarApariencia| N[normalizarApariencia<br/>prüft Farben und Optionen]
  N --> DB[("app_config<br/>Schlüssel 'apariencia'")]
  DB -->|"öffentlich lesbar (anon),<br/>10 s im Cache"| L["lib/apariencia.ts<br/>(Shop und Verwaltungsbereich)"]
  L --> R["app/layout.tsx<br/>&lt;style&gt; :root{--color-*}"]
  R --> T["Tailwind-Klassen<br/>bg-brand-accent · text-brand-ink · font-display · rounded-tema"]
  C["packages/shared/apariencia.ts<br/>TEMAS · FUENTES · SECCIONES_PORTADA"] --> N
  C --> E
  G["globals.css<br/>Standardwerte (Lino)"] --> T
```

| Datei | Was darin steht | Wann du sie anfasst |
|---|---|---|
| `packages/shared/apariencia.ts` | Themen, Schriften, Bereiche der Startseite, Prüfung (`normalizarApariencia`), Kontrast und `variablesApariencia` | Um ein Thema, eine Schrift oder einen Bereich hinzuzufügen oder zu ändern |
| `storefront/app/globals.css`, `backoffice/app/globals.css` | Tokens mit den Werten des Standardthemas | Um das Standardthema ohne den Verwaltungsbereich zu ändern |
| `storefront/tailwind.config.ts`, `backoffice/tailwind.config.ts` | Verbinden die Tokens mit den Klassen (`brand.accent`, `font-display`, `rounded-tema`) | Um ein Token hinzuzufügen |
| `storefront/lib/fuentes.ts`, `backoffice/lib/fuentes.ts` | Schriften von Google mit `next/font` (`preload: false`) | Um eine Schrift hinzuzufügen |
| `storefront/lib/apariencia.ts`, `backoffice/lib/apariencia.ts` | `leerApariencia()`: liest den Eintrag mit dem öffentlichen Schlüssel und behält ihn 10 s | Selten |
| `backoffice/app/actions/apariencia.ts` | Speichert (nur admin) und aktualisiert die Seiten | Selten |
| `backoffice/components/apariencia/editor-apariencia.tsx` | Die Seite des Editors mit der Vorschau | Um den Editor zu ändern |
| `supabase/migrations/007_apariencia.sql` | Ergänzt `apariencia` bei den Schlüsseln von `app_config`, die öffentlich lesbar sind | Nicht nötig |

**Tokens.** Die Seiten nutzen Klassen, die CSS-Variablen lesen, niemals feste Farben:

| Token | Tailwind-Klasse | Verwendung |
|---|---|---|
| `--color-accent` | `bg-brand-accent`, `text-brand-accent` (im Verwaltungsbereich auch `bg-primary`) | Buttons, Links, Details |
| `--color-ink`, `--color-subtle` | `text-brand-ink`, `text-brand-subtle` | Haupttext und Nebentext |
| `--color-fondo`, `--color-muted` | `bg-brand-fondo`, `border-brand-muted` | Seitenhintergrund, Rahmen und dezente Flächen |
| `--fuente-titulos`, `--fuente-texto` | `font-display`, `font-sans` | Schrift |
| `--titulos-transform`, `--titulos-espaciado` | (in `.font-display`) | Überschriften in Großbuchstaben |
| `--radio` | `rounded-tema` | Ecken von Buttons, Karten und Fotos |

Farben werden als `"R G B"` gespeichert (zum Beispiel `180 83 42`), damit Tailwind
Transparenz anwenden kann: `bg-brand-accent/10`.

### Ein Thema hinzufügen

1. Kopiere in `packages/shared/apariencia.ts` ein Objekt aus `TEMAS` und ändere `id`,
   `nombre`, `descripcion`, Farben, Schriften, Ecken und Spalten.
2. Führe `npm test` aus: Der Kontrasttest prüft den Text auf dem Hintergrund und den
   weißen Text der Buttons auf dem Akzent (4,5:1).
3. Das Thema erscheint automatisch im Editor.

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

### Eine Schrift hinzufügen

1. Importiere sie in `storefront/lib/fuentes.ts` **und** `backoffice/lib/fuentes.ts` aus
   `next/font/google`, mit `preload: false` und einer neuen `variable`. `next/font`
   verlangt, dass die Optionen in jedem Aufruf ausgeschrieben sind.
2. Ergänze sie in beiden Dateien bei `clasesFuentes`.
3. Trage sie unter `FUENTES` in `packages/shared/apariencia.ts` mit derselben Variable ein.

### Einen Bereich zur Startseite hinzufügen

1. Ergänze ihn bei `SECCIONES_PORTADA` in `packages/shared/apariencia.ts`.
2. Baue in `storefront/app/page.tsx` seinen Block und nimm ihn in das Objekt mit den Bereichen auf.
3. Ergänze seine Miniatur in `VistaPrevia` im Editor.
4. Bei früher gespeicherten Erscheinungsbildern steht er am Ende (`normalizarApariencia`
   ergänzt, was fehlt).

### Logo als Bild

Das Markenzeichen (`components/marca/marca.tsx` in jeder App) ist ein Quadrat mit dem
Anfangsbuchstaben in der Akzentfarbe. Für ein Logo legst du die Datei in jeder App unter
`public/` ab und ersetzt das Quadrat durch ein `<Image>` aus `next/image`.

### Sicherheit

- Der Editor verlangt die Rolle `admin` (`requireAdmin` auf der Seite und in der Aktion).
- `anon` darf `apariencia` lesen, weil der Schlüssel in der Policy
  `config_public_read_safe_keys` (007) steht; ändern kann ihn niemand ohne Anmeldung als
  Administration. Das deckt `supabase/tests/rls_test.sql` ab (Test 1c).
- Das CSS, das auf der Seite landet, kommt aus `normalizarApariencia`: nur Farben im Format
  `#RRGGBB` und Optionen aus festen Listen. CSS lässt sich so nicht einschleusen.
- Tests: `packages/shared/apariencia.test.ts` (Prüfung und Kontrast) und
  `e2e/pruebas/25-apariencia.spec.ts` (Vorschau, Hinweis zum Kontrast, Speichern und
  sehen, wie sich der Shop ändert, ungültige Farben).

---

## 18. So bittest du eine KI um Hilfe beim Bearbeiten oder Anpassen an dein Geschäft

Das klappt mit jedem Assistenten: ChatGPT, Claude, Gemini, Copilot, Cursor oder einem
anderen. Eine KI arbeitet besser, wenn sie weiß, **was das Projekt ist, was du willst und
was sie nicht anfassen darf**.

```mermaid
flowchart TD
  A[Geschäft und Änderung beschreiben] --> B[Nötigsten Kontext mitgeben<br/>README · MAPA · betroffene Dateien]
  B --> C[Erst einen Plan verlangen, dann Code]
  C --> D[Kleine, kommentierte Änderungen verlangen]
  D --> E[Diff durchsehen]
  E --> F[npm test · type-check · lint · e2e]
  F --> G{Alles grün?}
  G -- Nein --> D
  G -- Ja --> H[In einem Branch oder Test-Deployment ausprobieren]
  H --> I[Veröffentlichen]
```

### Kontext, den du immer mitgeben solltest

1. Was es ist: „Tienda Abierta, ein Monorepo mit Next.js 16 (Shop in `storefront/`,
   Verwaltungsbereich in `backoffice/`), gemeinsamer Code in `packages/shared/`, Supabase
   (Postgres mit RLS) und Tailwind. Code auf Spanisch und kommentiert.“
2. Dein Geschäft: was du verkaufst, wie du lieferst und kassierst, was sich ändern soll.
3. Die Regeln des Projekts: `docs/DECISIONES.md` und `docs/MAPA.md` (was wovon abhängt).
4. Was sich nicht ändern darf: „Fass die Berechnung der Gesamtsumme nicht an“, „Ändere keine Berechtigungen“.

### Welche Dateien du je nach Änderung mitgibst

| Änderung | Dateien | Worauf die KI achten soll |
|---|---|---|
| Farben, Schriften, Themen | `packages/shared/apariencia.ts`, `globals.css` und `lib/fuentes.ts` jeder App | Kontrast 4,5:1 (führe `npm test` aus), Tokens statt fester Farben |
| Texte, Kategorien, Bezeichnungen | `packages/shared/nichos.ts`, `packages/shared/site-config.ts` | Das Preset muss vollständig bleiben (prüft `npm test`) |
| Neue Branche | `packages/shared/nichos.ts` und Abschnitt [12](#12-branchen-und-anpassung-ohne-code) | Eintrag in `NOMBRES_NICHO` |
| Ein neues Feld bei Produkten oder Bestellungen | Das Formular (`backoffice/components/...`), die Aktion (`backoffice/app/actions/products.ts` oder `orders.ts`), falls betroffen `storefront/app/actions/checkout.ts`, eine neue Migration in `supabase/migrations/` und `packages/shared/database.types.ts` | Neue nummerierte Migration (alte nicht bearbeiten), RLS, `npm run sql:instalacion` |
| Ein Ablauf (Checkout, Status, Gutscheine, Zahlungen) | `docs/MAPA.md`, `packages/shared/estados-pedido.ts`, `cupones.ts`, `dinero.ts` oder `pagos-config.ts` mit ihren Tests | Die Regel steht in `packages/shared` und hat einen Test; die Gesamtsumme berechnet der Server |
| Was der KI-Assistent weiß oder ein neuer Anbieter | `packages/shared/asistente.ts` mit `asistente.test.ts` und Abschnitt [19](#19-ki-assistent) | Keine Werkzeuge, kein Zugriff auf die Datenbank; die Anleitung jeder Rolle passt zum Menü |

> [!WARNING]
> Füge niemals `.env`, `SUPABASE_SERVICE_ROLE_KEY`, Schlüssel von Stripe oder Mercado
> Pago, Backups der Datenbank oder Daten der Kundschaft ein. Die KI braucht sie nicht.

### Beispielanweisungen

**Farben**

```text
Ich nutze Tienda Abierta (Next.js + Tailwind). Hier ist packages/shared/apariencia.ts.
Füge ein Thema „Olivo“ für einen Shop mit Naturprodukten hinzu: Akzent in Olivgrün,
Hintergrund in hellem Sand, Überschriften in Fraunces und Text in Manrope, 3 Produkte pro Reihe.
Halte dich an das Format von TEMAS und einen Kontrast von mindestens 4,5:1. Ändere nur
diese Datei und kommentiere, was du hinzufügst.
```

**Texte**

```text
Hier ist packages/shared/nichos.ts. Schreib Tagline, Beschreibung und Kategorien des
Presets `artesanias` für eine Keramikwerkstatt in Puebla neu. Warmer, klarer Ton.
Behalte die Struktur des Presets bei, damit `npm test` durchläuft.
```

**Neue Branche**

```text
Ich möchte Tienda Abierta für ein Blumengeschäft nutzen. Hier sind nichos.ts und Abschnitt 12
des technischen Handbuchs. Erstelle das Preset `floreria` (Kategorien, Variante „Größe“, Abschnitte
der Produktseite und vorgeschlagene Lieferart), trage es in NOMBRES_NICHO ein und sag mir, welche Tests ich ausführen soll.
```

**Neues Feld**

```text
Ich möchte zu jeder Bestellung eine „Nachricht für die Grußkarte“ speichern. Hier sind
storefront/app/actions/checkout.ts, das Formular des Checkouts und die Details der
Bestellung im Verwaltungsbereich. Schlag zuerst einen Plan vor (neue Migration, Prüfung, Checkout,
Verwaltungsbereich). Schreib danach den Code mit Kommentaren, die Migration und einen Test.
```

**Ablauf**

```text
Hier sind docs/MAPA.md und packages/shared/cupones.ts mit den Tests. Ich möchte Gutscheine,
die nur für eine Kategorie gelten. Erkläre anhand der Karte, welche Dateien betroffen sind,
bevor du etwas änderst.
```

### So prüfst du, was die KI geändert hat

| Prüfung | Wie |
|---|---|
| Es wurde nur das Gewünschte geändert | `git diff` oder die Ansicht der Änderungen im Pull Request |
| Es lässt sich bauen | `npm run type-check`, `npm run lint` und `npm run build` |
| Geschäftsregeln | `npm test` |
| Was sonst noch betroffen ist | `npm run impacto -- <archivo>` ([9](#9-abhängigkeitskarte-und-npm-run-impacto)) und `npm run mapa:check` |
| Berechtigungen der Datenbank | Wenn Migrationen betroffen sind: `npm run sql:instalacion:check` und die RLS-Tests |
| Seiten | E2E-Tests ([10](#10-tests-und-automatische-prüfung)), und sieh selbst am Handy und am Computer nach |
| Geheimnisse | Im Diff stehen keine Schlüssel oder Passwörter |

> [!TIP]
> Arbeite in einem Branch und öffne einen Pull Request: Die CI führt alle Prüfungen aus,
> bevor die Änderung in `main` landet. Schlägt etwas fehl, gib der KI die vollständige
> Fehlermeldung.

---

## 19. KI-Assistent

Ein interner Chat im Verwaltungsbereich für das Team: Er erklärt jede Seite und hilft
beim Formulieren von Texten (Produktbeschreibungen, Mitteilungen, Antworten an die
Kundschaft). Er ist ab Werk **aus**. Du aktivierst ihn über Umgebungsvariablen des
Verwaltungsbereichs, und er funktioniert mit OpenAI, jeder kompatiblen API, Claude
(Anthropic), Gemini oder einem eigenen Modell.

| Baustein | Datei |
|---|---|
| Regeln: Konfiguration, Anfragen je Anbieter, Anleitung je Rolle, Schutzmaßnahmen | `packages/shared/asistente.ts` (Tests in `asistente.test.ts`) |
| API, die den Anbieter aufruft | `backoffice/app/api/asistente/route.ts` |
| Einlesen der Variablen | `backoffice/lib/asistente.ts` |
| Nutzungslimit pro Person | `backoffice/lib/limite-uso.ts` |
| Button und Seitenfenster | `backoffice/components/asistente/asistente.tsx` (eingebunden in `app/(dashboard)/layout.tsx`) |
| End-to-End-Test | `e2e/pruebas/27-asistente.spec.ts` |

### 19.1 Was er tut und was nicht

Das legt `CAPACIDADES_ASISTENTE` in `packages/shared/asistente.ts` fest, und ein Test
prüft, dass es so bleibt:

| Tut er | Tut er nicht |
|---|---|
| Antwortet mit Text | Führt keine Aktionen aus: Dem Modell wird kein einziges Werkzeug (*tools*, *functions*) bekannt gemacht |
| Erklärt die Seiten, die das Konto mit seiner Rolle nutzen darf | Legt nichts im System an, ändert und löscht nichts |
| Hilft beim Formulieren von Texten | Liest die Datenbank nicht: Er sieht keine echten Bestellungen, Produkte oder Kundendaten |
| Merkt sich die Unterhaltung, solange der Tab offen ist | Speichert keine Unterhaltungen auf dem Server und teilt keine Erinnerungen zwischen Personen |

Beim Anbieter kommt nur an: was die Person schreibt (die letzten 12 Nachrichten der
Unterhaltung), der Name des Shops, die Bezeichnungen der Branche (Produkttypen, Name der
Variante, Beispielkategorien), ob das Konto zur Administration oder zu den
Mitarbeitenden gehört, die gerade geöffnete Seite und die Anleitung zu den Seiten der
jeweiligen Rolle. Niemals die E-Mail-Adresse der Person, der Schlüssel oder Daten aus der
Datenbank.

Ein Anwendungsbeispiel (die tatsächliche Antwort hängt vom Modell ab):

```text
Person: Wie storniere ich eine Bestellung, die ich schon bestätigt habe?
Assistent: 1. Öffne Bestellungen und dann die Bestellung.
           2. Wähle unter „Status der Bestellung“ die Option „Bestellung stornieren“ (das geht, solange sie nicht Übergeben ist).
           3. Der Bestand wird automatisch zurückgebucht.
```

Fragt jemand „Wie viele Bestellungen hatte ich heute?“, antwortet der Assistent, dass er
die Daten nicht sieht, und nennt die Seite, auf der sie stehen (Dashboard).

### 19.2 Variablen

Nur im **Verwaltungsbereich**. Keine beginnt mit `NEXT_PUBLIC_`, also gelangt keine in den
Browser. Kommentiert sind sie in `backoffice/.env.example`. Wie jede Variable übernimmt
der Hoster sie, wenn du den Verwaltungsbereich neu startest oder neu deployst.

| Variable | Wofür | Standard | Geheim? |
|---|---|---|---|
| `ASISTENTE_PROVEEDOR` | `desactivado`, `openai`, `anthropic`, `gemini` oder `demo`. Ein unbekannter Wert zählt als `desactivado` | `desactivado` | Nein |
| `ASISTENTE_MODELO` | Name des Modells genau so, wie ihn der Anbieter verlangt. Pflicht, außer bei `demo` | (leer) | Nein |
| `ASISTENTE_LLAVE` | API-Schlüssel. Pflicht bei `anthropic` und `gemini`; optional bei `openai` (lokale Modelle brauchen keinen) | (leer) | **Ja** |
| `ASISTENTE_URL` | Basisadresse der API, ohne `/` am Ende. Muss mit `http://` oder `https://` beginnen | Die des Anbieters: `https://api.openai.com/v1`, `https://api.anthropic.com/v1` oder `https://generativelanguage.googleapis.com/v1beta` | Nein |
| `ASISTENTE_MAX_TOKENS` | Maximale Länge jeder Antwort in Tokens (positive ganze Zahl, höchstens 8000). Ein ungewöhnlicher Wert wird ignoriert | `800` | Nein |

Fehlt etwas, fällt der Verwaltungsbereich nicht aus: Der Assistent bleibt aus, und die
Administration sieht beim Öffnen, was fehlt (zum Beispiel „Der Name des Modells fehlt in
der Variable ASISTENTE_MODELO.“).

### 19.3 So aktivierst du ihn bei jedem Anbieter

Die Modellnamen in den Beispielen sind Platzhalter: Sieh in der Dokumentation des
Anbieters nach, welche aktuell sind, und trage den Namen genau so ein. Deinen echten
Schlüssel trägst du immer nur beim Hoster ein, niemals im Repository.

**OpenAI**

```bash
ASISTENTE_PROVEEDOR=openai
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

**Jede OpenAI-kompatible API** (OpenRouter, Groq, Together, Mistral, DeepSeek…). Du
nimmst `openai` und änderst `ASISTENTE_URL`:

```bash
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=https://openrouter.ai/api/v1
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

| Anbieter | Beispiel für `ASISTENTE_URL` |
|---|---|
| OpenRouter | `https://openrouter.ai/api/v1` |
| Groq | `https://api.groq.com/openai/v1` |
| Together | `https://api.together.xyz/v1` |
| Mistral | `https://api.mistral.ai/v1` |
| DeepSeek | `https://api.deepseek.com/v1` |

Vergewissere dich in der Dokumentation des Anbieters, dass die URL stimmt. Der
Verwaltungsbereich hängt `/chat/completions` an. Bei der offiziellen API von OpenAI wird
die Obergrenze für Tokens als `max_completion_tokens` gesendet, bei kompatiblen als `max_tokens`.

**Anthropic (Claude)**

```bash
ASISTENTE_PROVEEDOR=anthropic
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

**Gemini (Google)**

```bash
ASISTENTE_PROVEEDOR=gemini
ASISTENTE_MODELO=nombre-del-modelo     # "models/nombre-del-modelo" geht auch
ASISTENTE_LLAVE=tu-llave-aqui
```

**Eigenes oder lokales Modell.** Ollama, LM Studio, vLLM und llama.cpp sprechen dieselbe
Sprache wie OpenAI. Du nimmst also `openai` mit der passenden URL und ohne Schlüssel:

```bash
# Ollama: Lade zuerst das Modell auf den Server
#   ollama pull <modelo>
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:11434/v1
ASISTENTE_MODELO=<modelo>
```

```bash
# LM Studio: Lade ein Modell und starte den lokalen Server
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:1234/v1
ASISTENTE_MODELO=identificador-que-muestra-lm-studio
```

```bash
# vLLM (vllm serve <modelo>, Port 8000) oder llama.cpp (llama-server, Port 8080)
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:8000/v1      # llama.cpp: http://localhost:8080/v1
ASISTENTE_MODELO=<modelo>
# ASISTENTE_LLAVE=tu-llave-aqui             # nur, wenn du den Server mit einem Schlüssel gestartet hast
```

> [!IMPORTANT]
> „Lokal“ heißt: **auf dem Server, auf dem der Verwaltungsbereich läuft**, nicht auf
> deinem Computer. Läuft der Verwaltungsbereich bei einem Cloud-Hoster (Vercel, Render…), dann
> ist `localhost` dieser Hoster, und dort gibt es kein Ollama: Die URL muss vom Hoster aus
> erreichbar sein. Laufen Verwaltungsbereich und Modell auf demselben Server oder im
> selben Docker-Netzwerk, nimm `localhost` oder den Namen des Dienstes (`http://ollama:11434/v1`).
> Ollama verlangt keinen Schlüssel: Machst du es im Internet erreichbar, schalte etwas
> davor, das einen verlangt, und trage ihn in `ASISTENTE_LLAVE` ein (er wird als `Authorization: Bearer` gesendet).

Bei einem Modell unter `localhost`, in einem internen Netz (10.x, 172.16 bis 31.x,
192.168.x), mit einem Namen ohne Punkt oder mit `.local` steht im Hinweis des
Verwaltungsbereichs, dass der Text „auf dem Server deiner Organisation verarbeitet wird“
(`esProveedorLocal`). Bei einem Anbieter in der Cloud steht dort, dass er „an den
KI-Anbieter gesendet wird, den deine Organisation eingerichtet hat“.

### 19.4 Demomodus und deaktivierter Modus

| Modus | Wie | Was passiert |
|---|---|---|
| `desactivado` | `ASISTENTE_PROVEEDOR` ist leer, `desactivado` oder hat einen unbekannten Wert. Auch wenn Modell oder Schlüssel fehlen | Mitarbeitende sehen den Button nicht. Die Administration sieht ihn, samt Hinweis, was fehlt und wie sie ihn aktiviert. `/api/asistente` antwortet mit 503 |
| `demo` | `ASISTENTE_PROVEEDOR=demo` (ohne Modell und Schlüssel) | Antwortet mit einem festen Text, der die Frage wiederholt, ohne Netzwerk und ohne Modell. Gedacht zum Testen der Seite, für die CI (`.github/workflows/ci.yml`) und für die Screenshots der Handbücher. Die Schutzmaßnahmen der API gelten genauso |

Antwort im Demomodus:

```text
Testantwort (Demomodus): Der Assistent funktioniert, aber es wurde kein KI-Modell
befragt. Deine Frage war: „Was bedeutet Ausstehend?“. Für echte Antworten richte
einen Anbieter in ASISTENTE_PROVEEDOR ein.
```

### 19.5 Der Weg einer Frage

```mermaid
flowchart TD
  N["Browser: Seitenfenster des Assistenten"] -->|"POST /api/asistente"| O{"Origin des Verwaltungsbereichs?"}
  O -- Nein --> X1["403"]
  O -- Ja --> S{"Im Team angemeldet?"}
  S -- Nein --> X2["401 oder 403"]
  S -- Ja --> C{"Eingerichtet?"}
  C -- Nein --> X3["503"]
  C -- Ja --> V{"JSON, höchstens 64 KB, gültige Nachrichten und innerhalb des Limits pro Minute?"}
  V -- Nein --> X4["415, 413, 400 oder 429"]
  V -- Ja --> M{"Demomodus?"}
  M -- Ja --> DM["Fester Text, ohne Netzwerk"]
  M -- Nein --> I["Anweisungen mit der Anleitung für die Rolle der Sitzung"]
  I --> P["KI-Anbieter, höchstens 30 s"]
  P --> T["Nur der Text wird übernommen"]
  T --> R["JSON-Antwort mit no-store"]
  DM --> R
  R --> N
```

### 19.6 Sicherheit und Datenschutz

Der wichtigste Schutz ist, dass es **nichts zu holen gibt**: Der Assistent hat keine
Werkzeuge, er liest die Datenbank nicht, und das Modell bekommt den Schlüssel nie zu
sehen. Selbst wenn jemand das Modell „überreden“ würde, könnte es nicht mehr tun oder
sehen als die Person selbst. Dazu kommen weitere Schichten, jede mit eigenem Test
(`npm test` führt `packages/shared/asistente.test.ts` aus; der E2E-Test ist
`e2e/pruebas/27-asistente.spec.ts`; die Testnamen stehen wie im Code auf Spanisch, die Bedeutung steht in Klammern):

| Schutz | Wie er funktioniert | Test |
|---|---|---|
| Berechtigungen je Rolle auf dem Server | Nötig ist eine aktive Sitzung aus dem Team (`leerSesionStaff`): ohne Sitzung 401, Konto außerhalb des Teams 403. Die Rolle kommt aus der Sitzung (`rolDelPanel`), nie aus dem Browser; ein unbekannter Wert zählt als `staff`. Mitarbeitende bekommen die Anleitung zu Erscheinungsbild und Einstellungen nicht, und wenn sie eine Route der Administration anfragen, erhalten sie die Anleitung zum Dashboard | "un rol desconocido se trata como staff" (eine unbekannte Rolle gilt als staff), "el personal (staff) no recibe Apariencia ni Configuración" (Mitarbeitende bekommen weder Erscheinungsbild noch Einstellungen), "si el personal manda una ruta de administración…" (wenn Mitarbeitende eine Route der Administration senden …), "solo administración: /apariencia y /settings…" (nur Administration: /apariencia und /settings …); E2E "sin sesión la API del asistente responde 401" (ohne Sitzung antwortet die API des Assistenten mit 401) und "mandar proveedor, url o rol en el cuerpo no cambia nada" (Anbieter, URL oder Rolle im Body zu senden ändert nichts) |
| Keine Werkzeuge, keine Aktionen | Keine Anfrage enthält `tools`, `functions`, `tool_choice` oder die Entsprechungen von Claude und Gemini. Will der Anbieter ein Werkzeug nutzen, ignoriert `leerRespuesta` das und übernimmt nur Text | "capacidades: solo responde texto…" (Fähigkeiten: antwortet nur mit Text …), "ninguna petición declara herramientas…" (keine Anfrage deklariert Werkzeuge …), "si el proveedor pide usar una herramienta, se ignora" (will der Anbieter ein Werkzeug nutzen, wird das ignoriert) |
| *Prompt injection* | Aus dem Body werden nur `mensajes` und `ruta` gelesen; jede Nachricht kann nur von `usuario` oder `asistente` stammen (niemand schmuggelt eine Systemnachricht ein). Die Route aus dem Browser landet nicht in den Anweisungen (dort steht die aus der Anleitung). Als zusätzliche Schicht enthalten die Anweisungen Sicherheitsregeln (`REGLAS_SEGURIDAD`) | "validarMensajes ignora campos extra del cuerpo…" (validarMensajes ignoriert zusätzliche Felder im Body …), "los mensajes solo pueden ser de usuario o asistente…" (Nachrichten können nur von Nutzer oder Assistent stammen …), "la ruta que manda el navegador no entra en las instrucciones" (die Route aus dem Browser landet nicht in den Anweisungen), "las instrucciones traen la sección de Seguridad" (die Anweisungen enthalten den Abschnitt zur Sicherheit) |
| CSRF über `Origin` | Schickt der Browser `Origin` mit, muss der Host der des Verwaltungsbereichs sein (`Host` oder `X-Forwarded-Host`); sonst 403 | "CSRF: un Origin de otro sitio se rechaza…" (CSRF: ein Origin einer anderen Website wird abgelehnt …); E2E "la API rechaza lo que no es JSON (415), cuerpos enormes (413) y otros sitios (403)" (die API lehnt alles außer JSON, riesige Bodys und andere Websites ab) |
| 415 | Nur `Content-Type: application/json` | "solo se acepta Content-Type: application/json" (nur Content-Type: application/json wird akzeptiert); derselbe E2E-Test |
| 413 | Body über 64 KB; gezählt werden die echten Bytes, auch wenn `Content-Length` etwas anderes behauptet | "cuerpo: se lee si cabe; null si pasa de 64 KB…" (Body: wird gelesen, wenn er passt; null über 64 KB …); derselbe E2E-Test |
| 400 | Fehlerhaftes JSON, keine Nachrichten, mehr als 20 Nachrichten, leere Nachrichten oder solche mit über 2000 Zeichen, oder die letzte stammt nicht von der Person | "rechaza cuerpos y mensajes inválidos" (lehnt ungültige Bodys und Nachrichten ab), "máximo 20 mensajes" (höchstens 20 Nachrichten); E2E "la API rechaza mensajes inválidos" (die API lehnt ungültige Nachrichten ab) |
| 429 | Mehr als 20 Nachrichten pro Minute und Person (gezählt nach `user_id`; eine Person beeinflusst die andere nicht) | "el límite de uso cuenta por persona y se reinicia con la ventana" (das Limit zählt pro Person und beginnt mit jedem Zeitfenster neu) |
| `no-store` | Jede Antwort trägt `Cache-Control: no-store` und `X-Content-Type-Options: nosniff` | E2E zu 415/413/403 und "mandar proveedor, url o rol…" |
| XSS | Nachrichten werden mit React als Text ausgegeben; nichts wird in HTML umgewandelt (auch kein Markdown) | E2E "XSS: el código que se escribe se muestra como texto y no se ejecuta" (XSS: eingegebener Code erscheint als Text und wird nicht ausgeführt) |
| SSRF | Anbieter, URL und Modell kommen nur aus den Variablen des Servers; ein Feld `url` im Body wird ignoriert | "SSRF: un campo url en el cuerpo no cambia a dónde se llama" (SSRF: ein Feld url im Body ändert nicht, wohin der Aufruf geht); E2E "mandar proveedor, url o rol…" |
| Schlüssel nicht in Logs | Der Schlüssel steht nur in Headern (nie in der URL, im Body oder in den Anweisungen). In der Konsole landen der Code und bis zu 500 Zeichen der Fehlermeldung des Anbieters ohne den Schlüssel (`detalleParaConsola`); fällt das Netzwerk aus, nur der Host. Niemals die Nachrichten | "la llave nunca va en la URL" (der Schlüssel steht nie in der URL), "la llave solo va en los encabezados…" (der Schlüssel steht nur in den Headern …), "detalleParaConsola quita la llave y recorta…" (detalleParaConsola entfernt den Schlüssel und kürzt …) |

Weitere Grenzen: An den Anbieter gehen nur die letzten 12 Nachrichten, jede Antwort hat
die Obergrenze aus `ASISTENTE_MAX_TOKENS`, und gewartet wird höchstens 30 s (danach 504).

> [!NOTE]
> Das Limit von 20 Nachrichten pro Minute wird **im Speicher jedes Prozesses** gezählt
> (`backoffice/lib/limite-uso.ts`). Bei einem Serverless-Hoster zählt jede Instanz für
> sich, das tatsächliche Limit kann also etwas höher liegen. Für einen internen
> Verwaltungsbereich reicht das; brauchst du ein exaktes Limit, speichere den Zähler in
> Redis oder in der Datenbank.

Datenschutz: Der Verwaltungsbereich bittet das Team, keine personenbezogenen Daten der
Kundschaft einzugeben, und die Anweisungen verlangen vom Modell, solche Daten nicht zu
wiederholen. Bei einem Anbieter in der Cloud geht der Text an diesen Anbieter, und es
gelten dessen Bedingungen; passt das nicht, nimm ein eigenes Modell.

### 19.7 Wenn etwas nicht stimmt

| Was du siehst | Was du prüfen solltest |
|---|---|
| Mitarbeitende sehen den Button **Assistent** nicht | Er ist deaktiviert. Melde dich mit einem Administrationskonto an und öffne den Button: Dort steht, was fehlt |
| „Der Assistent konnte nicht antworten. Prüfe die Einrichtung des Anbieters.“ (502) | In der Konsole des Verwaltungsbereichs steht `[asistente] <proveedor> respondió <código>: …`. Bei 401 oder 403 liegt es meist am Schlüssel, bei 404 am Namen des Modells oder an der URL |
| Die Antwort dauert, und dann kommt derselbe Fehler (504) | Der Anbieter hat nicht innerhalb von 30 s geantwortet: sehr langsames lokales Modell oder eine URL, die vom Hoster aus nicht erreichbar ist |
| „Du hast viele Nachrichten hintereinander gesendet. Warte eine Minute.“ (429) | Das Limit pro Person; es hebt sich von selbst auf |

### 19.8 Ändern, was der Assistent weiß, und einen Anbieter hinzufügen

**Der Text der Anleitung.** Alles, was das Modell über den Verwaltungsbereich „weiß“,
steht in `packages/shared/asistente.ts`:

- `GUIA_PANEL`: ein Eintrag pro Seite (`ruta`, `titulo`, `ayuda`). Fügst du eine Seite
  hinzu oder änderst sie, passe ihren Text hier an. Setze `soloAdmin: true` bei denselben
  Bereichen, die auch das Menü nur für die Administration kennzeichnet
  (`components/layout/sidebar.tsx` und `requireAdmin()`), und passe den Test
  "solo administración: /apariencia y /settings…" an.
- `instruccionesSistema()`: Vorstellung, Branche und allgemeine Regeln.
- `REGLAS_SEGURIDAD`: Entferne sie nicht; ein Test prüft, ob sie noch in den Anweisungen stehen.
- Die Beispielfragen einer leeren Unterhaltung stehen in `SUGERENCIAS` in
  `backoffice/components/asistente/asistente.tsx`.

Führe danach `npm test` und `npm run mapa:check` aus.

**Ein weiterer Anbieter.** Spricht er das Format von OpenAI (Chat Completions), musst du
nichts programmieren: Nimm `openai` mit seiner `ASISTENTE_URL`. Wenn nicht:

1. Ergänze ihn bei `PROVEEDORES_ASISTENTE` und seine Adresse bei `URL_POR_DEFECTO`.
2. Lege in `leerConfigAsistente` fest, ob er einen Schlüssel verlangt.
3. Ergänze seinen Zweig in `armarPeticion` (keine Werkzeuge, Schlüssel nur in Headern)
   und in `leerRespuesta` (nur Text).
4. Teste in `asistente.test.ts` die Form seiner Anfrage und das Einlesen der Antwort, und
   nimm ihn in `configs` auf, damit ihn die Tests zu Werkzeugen und Schlüsseln abdecken.
5. Dokumentiere ihn in `backoffice/.env.example` und in diesem Abschnitt.
6. `npm test`, `npm run type-check` und `npm run mapa:check` (schlägt das fehl: `npm run mapa`).

---

## 20. Sprachen

Beide Apps, die Handbücher und das README gibt es auf Spanisch (Original),
Englisch, vereinfachtem Chinesisch, Japanisch, brasilianischem Portugiesisch und
Deutsch, dazu die kurzen Varianten `es-419`, `en-GB` und `pt-PT`. Die vollständige
Anleitung steht in [scripts/idiomas/README.md](../../scripts/idiomas/README.md).

**Welche Sprache verwendet wird**, in dieser Reihenfolge:

1. Die, die die Person in ihrem Konto gespeichert hat. Mit Sitzung (Kundschaft im
   Shop oder Team im Verwaltungsbereich) speichert die Auswahl sie in der Tabelle
   `idioma_usuario` (Migration 008), und die Person sieht sie auf jedem Gerät, auf
   dem sie sich anmeldet.
2. Die, die jemand in der Auswahl gewählt hat (Fußzeile des Shops; Menü,
   Anmeldeseite und `/instalar` des Verwaltungsbereichs), auch ohne Sitzung. Sie
   wird ein Jahr lang im Cookie `idioma` des Browsers gespeichert, für die Domain
   der jeweiligen App.
3. Die allgemeine Sprache der Plattform, die die Administration unter
   **Verwaltungsbereich → Einstellungen** festlegt (`app_config`, Schlüssel `idioma_general`).
4. `IDIOMA_POR_DEFECTO`, die Reserve der Installation: `es-MX`, `es-419`, `en`,
   `en-GB`, `zh-CN`, `ja`, `pt-BR`, `pt-PT` oder `de`. Ein unbekannter Wert wird ignoriert.
5. Wenn auch der fehlt, `es-MX`.

So kommt die Sprache des Kontos an: Das `proxy.ts` jeder App liest `idioma_usuario`,
wenn das Cookie `idioma_sync` nicht zu dieser Person gehört, und kopiert die Sprache
in das Cookie `idioma`; `idioma_sync` gilt 10 Minuten. So wird die Datenbank nicht
bei jeder Seite abgefragt, eine Anmeldung auf einem anderen Gerät übernimmt die
Sprache sofort, und eine Änderung auf einem anderen Gerät kommt nach spätestens
10 Minuten an. Die allgemeine Sprache wird mit dem öffentlichen Schlüssel gelesen
und 10 Sekunden zwischengespeichert, genau wie das Erscheinungsbild.

Die Sprache wird nicht aus dem Browser abgeleitet. Setz in Shop und
Verwaltungsbereich denselben Wert für `IDIOMA_POR_DEFECTO` und veröffentliche
beide nach einer Änderung neu. Die Slack-Benachrichtigung kommt in der allgemeinen
Sprache (oder in `IDIOMA_POR_DEFECTO`, wenn keine festgelegt ist). Konto-E-Mails
kommen aus der Supabase-Vorlage, die es nur einmal pro Installation gibt: Sie folgen
weder der Sprache jeder Person noch der allgemeinen Sprache
([docs/correos/README.md](correos/README.md)). Währung und Zeitzone ändern sich
nicht mit der Sprache.

Die Administration kann die Sprache einer anderen Person absichtlich nicht ändern:
Sie ist eine persönliche Einstellung, und im Shop entscheidet die Kundschaft selbst
über ihre Sprache. Die Richtlinien von `idioma_usuario` erlauben nur, die eigene
Zeile zu lesen und zu schreiben.

**Eine Übersetzung korrigieren.**

- Oberfläche: Such den Text in `packages/shared/idiomas/<LANG>.json`. Der
  Schlüssel ist der spanische Text (was nach `||` steht, ist Kontext); ändere nur
  den Wert und lass `{variables}` und die Markierungen `<1>…</1>` unverändert.
  `es-419`, `en-GB` und `pt-PT` enthalten nur das Abweichende und erben den Rest.
  Danach `npm run idiomas:revisa` ausführen.
- Handbücher und README: Korrigiere `docs/<idioma>/…` oder `README.<idioma>.md` und
  versiegle die Datei mit `node scripts/idiomas/revisa-idiomas.mjs <archivo> --sellar`.
- Wenn du es nicht selbst ändern willst, eröffne ein Issue mit Sprache, Seite,
  aktuellem Text und deinem Vorschlag.

---

## Voraussetzungen und kompatible Geräte (Übersicht)

**Zum Benutzen (Kundschaft und Team).** Es läuft im Browser, du musst nichts
installieren. Das Betriebssystem ist egal (Windows, macOS, Linux, ChromeOS, Android, iOS
und iPadOS), solange der Browser mindestens diese Version hat:

| Browser | Mindestversion | In der Praxis |
|---|---|---|
| Chrome / Edge (und andere auf Chromium-Basis: Brave, Opera, aktuelles Samsung Internet) | 111 (März 2023) | Android-Handys mit aktuellem Chrome |
| Firefox | 111 (März 2023) | |
| Safari | 16.4 (März 2023) | iPhone und iPad mit iOS/iPadOS 16.4 oder neuer; auf dem iPhone nutzen alle Browser die Engine von Safari |

Die Versionen ergeben sich aus den Anforderungen von Next.js 16 ([unterstützte Browser](https://nextjs.org/docs/architecture/supported-browsers));
festgelegt sind sie unter `browserslist` in `storefront/package.json` und `backoffice/package.json`. Internet Explorer
und ältere Browser funktionieren nicht.

**Bildschirme.** Das Layout passt sich an, vom Handy mit 360 px Breite bis zum großen
Monitor: Am Handy öffnest du das Menü des Verwaltungsbereichs mit dem Button ☰, Checkout
und Formulare werden einspaltig, und Tabellen lassen sich seitlich scrollen. Der
Verwaltungsbereich (Bestellungen, Bestand, Produkte) ist am Tablet oder Computer bequem
und am Handy gut nutzbar; ein Tablet im Querformat genügt. Es ist keine App aus dem
App-Store (und keine PWA): Du nutzt es im Browser und kannst dir eine Verknüpfung auf den
Startbildschirm legen.

**Zum Installieren und Hosten.**

- Server: jeder Hoster mit **Node.js 20.9 oder neuer** (empfohlen: 22 LTS), unter Linux,
  macOS oder Windows und auf x64- oder ARM64-Prozessoren. Eine eigene Mindestarchitektur
  gibt es nicht, die bestimmt Node.js ([unterstützte Plattformen](https://github.com/nodejs/node/blob/main/BUILDING.md#platform-list)).
- Datenbank: ein Supabase-Projekt (kostenlos oder bezahlt).
- Zum Entwickeln: Node.js 20.9+, npm, Git und für die lokale Datenbank die Supabase CLI mit Docker.
