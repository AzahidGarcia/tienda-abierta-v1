<!-- fuente: README.md 1c6de758e13e -->
# Tienda Abierta

[Español](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Português](README.pt-BR.md) · **Deutsch**

> App und Handbücher gibt es jetzt auf Deutsch. Jede Person wählt ihre Sprache in der App;
> mit Konto bleibt sie dort gespeichert. Die allgemeine Sprache der Plattform legt die
> Administration unter **Einstellungen** fest. Die Screenshots sind vorerst noch auf Spanisch. Klingt hier etwas schief? Dann
> eröffne bitte ein Issue mit deinem Korrekturvorschlag.

![Ein Laden um die Ecke mit seinem Katalog auf dem Handy, daneben die Bestellübersicht mit Beispieldaten](docs/img/portada.png)

**Dein Onlineshop samt Verwaltungsbereich, bereit zum Verkaufen.** Tienda Abierta
(spanisch für „offener Laden“) bringt Katalog, Warenkorb, Checkout mit Gutscheinen,
Kundenkonten und einen Verwaltungsbereich für Bestellungen, Bestand und Produkte mit.
Du installierst es ohne Programmieren, passt es an deine Branche an und entscheidest
selbst, ob du Online-Zahlung brauchst.

> **In 30 Sekunden**
> - **Was es ist:** ein Open-Source-Onlineshop mit Verwaltungsbereich (Bestellungen, Bestand, Produkte, Gutscheine).
> - **Für wen:** kleine Geschäfte, die über WhatsApp oder soziale Netzwerke verkaufen und einen eigenen Shop wollen, und alle, die ihn für sie installieren.
> - **So installierst du es:** Du fügst eine SQL-Datei in Supabase ein und veröffentlichst die beiden Apps per Button ([ohne Programmieren](#ohne-programmieren-für-selbstständige)).
> - **Du programmierst oder bist ein KI-Agent:** Fang mit [AGENTS.md](AGENTS.md) an (und mit [llms.txt](llms.txt)).

| Der Shop, den deine Kundschaft sieht | Der Verwaltungsbereich, in dem du Bestellungen bearbeitest |
|---|---|
| ![Startseite des Shops](docs/img/escritorio/tienda-inicio.png) | ![Dashboard](docs/img/escritorio/panel-inicio.png) |

> Ein Open-Source-Projekt von [Strivark](https://strivark.com), entwickelt von
> [Azahid García](https://github.com/AzahidGarcia) (MIT-Lizenz). Die Screenshots sind echt und zeigen
> Beispieldaten mit erfundenen Namen.

**Inhalt:** [Für wen](#für-wen-es-gedacht-ist) · [Funktionen](#was-alles-dabei-ist-funktionen) ·
[Galerie](#galerie) · [Erscheinungsbild](#dein-eigenes-erscheinungsbild) · [KI-Assistent](#ki-assistent-optional) · [Mit KI-Hilfe](#mit-hilfe-einer-ki-anpassen) ·
[So funktioniert es](#in-einer-minute-erklärt) ·
[Installieren ohne Programmieren](#ohne-programmieren-für-selbstständige) · [Für die Entwicklung](#für-die-entwicklung) ·
[Voraussetzungen](#voraussetzungen-und-kompatible-geräte) · [Handbücher](#handbücher) · [Lizenz](#lizenz)

---

## Für wen es gedacht ist

| Du bist … | Das hast du davon |
|---|---|
| ein kleines Geschäft, das über WhatsApp oder soziale Netzwerke verkauft | Katalog, Warenkorb und Bestellungen geordnet an einem Ort. |
| ein Betrieb, der in der Umgebung liefert | Lieferbestellungen nur aus den Stadtvierteln, die du belieferst. |
| eine Marke mit landesweitem Versand | Eine feste Versandpauschale und, wenn du willst, Online-Zahlung. |
| in der Softwareentwicklung oder eine Agentur | Eine getestete Basis, die du um das ergänzt, was deinem Kunden noch fehlt. |

**Mitgelieferte Branchen** (du wählst sie über eine Variable, ohne den Code anzufassen):

| Branche | Beispielkategorien | So heißt die Variante |
|---|---|---|
| Allgemein | Neuheiten, Bestseller, Angebote, Pakete | Packungsgröße (*Presentación*) |
| Lebensmittel und Getränke | Backwaren, Vorräte, Getränke, Pakete | Packungsgröße |
| Kleidung und Accessoires | Damen, Herren, Kinder, Accessoires | Größe (*Talla*) |
| Kunsthandwerk und Geschenke | Textilien, Keramik, Holz, Geschenke | Modell (*Modelo*) |
| Lebensmittelladen | Vorräte, Getränke, Putzmittel, Snacks | Packungsgröße |
| Kosmetik | Haut, Haare, Make-up, Sets | Packungsgröße |

---

## Was alles dabei ist (Funktionen)

| Für deine Kundschaft | Für dein Team |
|---|---|
| Katalog mit Kategorien und Produktseiten | Dashboard: Bestellungen und Einnahmen des Tages, Warnungen bei knappem Bestand |
| Warenkorb, der im Browser gespeichert bleibt | Bestellungen mit Filter nach Status und allen Details |
| Checkout mit drei Lieferarten: Lieferung nach Gebieten, Abholung im Laden oder landesweiter Versand | Statuswechsel Schritt für Schritt; der Bestand wird automatisch ab- und zurückgebucht |
| Gutscheine über einen Prozentsatz oder festen Betrag | Produkte mit Feldern, die sich deiner Branche anpassen |
| Online-Zahlung mit Stripe oder Mercado Pago (optional) oder „Wir melden uns wegen der Zahlung“ | Bestand mit protokollierten Korrekturen; Ausverkauftes lässt sich ausblenden |
| Optionales Konto: Verlauf, Details und Stornieren einer ausstehenden Bestellung | Gutscheine, Kundschaft, Texte der Startseite und Liefergebiete |
| Datenschutzhinweise mit deinen Angaben | `/instalar`: prüft die Installation und legt das erste Konto an |
| Dein eigenes Erscheinungsbild: Farben, Schriften und Startseite | Editor für das Erscheinungsbild mit Vorschau und 5 Themen |
| | Optionaler KI-Assistent: erklärt den Verwaltungsbereich und hilft beim Formulieren (OpenAI, Claude, Gemini oder ein eigenes Modell) |

Es läuft auf Handy, Tablet und Computer, mit jedem Betriebssystem und einem aktuellen
Browser ([Voraussetzungen](#voraussetzungen-und-kompatible-geräte)). End-to-End
getestet in Chromium, Firefox und Safari, auf Handy, Tablet und Desktop
([Tests](e2e/README.md)).

---

## Galerie

**Einkaufen**

| Katalog | Produktseite und Warenkorb | Checkout: Lieferung und Zahlung |
|---|---|---|
| ![Katalog](docs/img/escritorio/tienda-catalogo.png) | ![Warenkorb](docs/img/escritorio/tienda-carrito.png) | ![Checkout](docs/img/escritorio/checkout-6-pago-en-linea.png) |

**Bestellungen bearbeiten**

| Bestellungen (*Pedidos*) | Details einer Bestellung | Bestand (*Inventario*) |
|---|---|---|
| ![Bestellungen](docs/img/escritorio/panel-pedidos.png) | ![Details einer Bestellung](docs/img/escritorio/panel-pedido-detalle.png) | ![Bestand korrigieren](docs/img/escritorio/panel-inventario-ajustar.png) |

**Am Handy**

| Shop | Checkout | Meine Bestellungen (*Mis pedidos*) | Verwaltungsbereich |
|---|---|---|---|
| <img src="docs/img/celular/tienda-catalogo.png" width="180" alt="Katalog am Handy"> | <img src="docs/img/celular/checkout-4-recoger.png" width="180" alt="Checkout am Handy"> | <img src="docs/img/celular/cuenta-pedidos.png" width="180" alt="Meine Bestellungen am Handy"> | <img src="docs/img/celular/panel-pedido-detalle.png" width="180" alt="Verwaltungsbereich am Handy"> |

Alle Seiten sind im [Benutzerhandbuch](docs/de/manual-usuario.md) Schritt für Schritt erklärt.

---

## Dein eigenes Erscheinungsbild

Der Shop bringt keine fremde Marke mit: Wähle ein Thema und passe es unter
**Panel → Erscheinungsbild** (*Panel → Apariencia*) an deine eigene an, ohne zu
programmieren. Du siehst das Ergebnis vor dem Speichern, und der Shop aktualisiert
sich in wenigen Sekunden.

| Lino (Standard) | Grafito | Bosque | Coral |
|---|---|---|---|
| ![Thema Lino](docs/img/escritorio/tienda-inicio.png) | ![Thema Grafito](docs/img/escritorio/tema-grafito.png) | ![Thema Bosque](docs/img/escritorio/tema-bosque.png) | ![Thema Coral](docs/img/escritorio/tema-coral.png) |

![Editor für das Erscheinungsbild mit Vorschau](docs/img/escritorio/apariencia-1-tema.png)

| Wer | Was sich ändern lässt | Wo |
|---|---|---|
| Ohne Programmieren | Thema, 5 Farben, Schrift für Überschriften und Text, Großschreibung, Ecken, Produkte pro Reihe, Reihenfolge und Sichtbarkeit der Bereiche auf der Startseite | Panel → Erscheinungsbild ([Handbuch](docs/de/manual-usuario.md#erscheinungsbild-nur-administration)) |
| Mit Programmieren | Neue Themen, neue Schriften, neue Bereiche für die Startseite, Design-Tokens | `packages/shared/apariencia.ts`, `globals.css` und `lib/fuentes.ts` jeder App ([technisches Handbuch](docs/de/manual-tecnico.md#17-erscheinungsbild-themen-und-design-tokens)) |

Der Editor warnt, wenn eine Farbe schlecht lesbar ist (Kontrast unter 4,5:1), und
lehnt falsch geschriebene Farbwerte ab. Nur die Administration kann Änderungen
speichern.

---

## KI-Assistent (optional)

Ein Chat im Verwaltungsbereich, der deinem Team jede Seite erklärt und beim
Formulieren von Beschreibungen, Mitteilungen und Antworten hilft. Er ist ab Werk
ausgeschaltet; du aktivierst ihn über Variablen des Verwaltungsbereichs, mit OpenAI
oder jeder kompatiblen API, Claude, Gemini oder einem eigenen Modell (Ollama, LM
Studio). Er antwortet nur mit Text: Er liest die Datenbank nicht, ändert nichts und
kennt nur die Seiten, die das jeweilige Konto mit seiner Rolle nutzen darf.

![KI-Assistent im Verwaltungsbereich (Testmodus)](docs/img/escritorio/asistente.png)

Variablen, Anbieter und Schutzmaßnahmen: [technisches Handbuch, Abschnitt 19](docs/de/manual-tecnico.md#19-ki-assistent).

---

## Mit Hilfe einer KI anpassen

Jeder KI-Assistent (ChatGPT, Claude, Gemini, Copilot oder ein anderer) kann dir
helfen, Texte, Farben, die Branche, Felder oder Abläufe zu ändern. Am besten klappt
es mit Kontext: was du verkaufst, was du ändern willst und die passenden Dateien.

| Ich möchte ändern … | Dateien, die du der KI gibst |
|---|---|
| Farben und Schriften | `packages/shared/apariencia.ts`, `storefront/app/globals.css` |
| Texte, Kategorien oder die Branche | `packages/shared/nichos.ts`, `packages/shared/site-config.ts` |
| ein Feld bei Produkten oder Bestellungen | Das Formular, seine Action in `backoffice/app/actions/` und eine neue Migration |
| einen Ablauf (Checkout, Status, Gutscheine) | `docs/MAPA.md` und die Regel in `packages/shared/` samt Tests |

Bevor du veröffentlichst, was die KI geändert hat: Sieh dir den Diff an, führe
`npm test`, `npm run type-check` und die E2E-Tests aus und probiere es in einem Branch
aus. Die vollständige Anleitung mit Beispielanweisungen zum Kopieren steht im
[Benutzerhandbuch](docs/de/manual-usuario.md#so-bittest-du-eine-ki-um-hilfe-beim-bearbeiten-oder-anpassen-an-dein-geschäft)
(ohne Programmieren) und im [technischen Handbuch](docs/de/manual-tecnico.md#18-so-bittest-du-eine-ki-um-hilfe-beim-bearbeiten-oder-anpassen-an-dein-geschäft) (mit Programmieren).

---

## In einer Minute erklärt

```mermaid
flowchart LR
  A[Kunde wählt Produkte aus] --> B[Checkout: Lieferung und Zahlung]
  B -- "Wir melden uns" --> C["Bestellung im Verwaltungsbereich: Ausstehend (Pendiente)"]
  B -- "Online bezahlen" --> P[Stripe oder Mercado Pago]
  P -- "signierte Meldung: Bezahlt (Pagado)" --> C
  C --> D[Team bestätigt: Bestand wird abgebucht]
  D --> E["In Vorbereitung (Preparando)"] --> F["Bereit (Listo)"] --> G["Übergeben (Entregado)"]
```

---

## Handbücher

| Handbuch | Für wen | Was drinsteht |
|---|---|---|
| [Benutzerhandbuch](docs/de/manual-usuario.md) | Kundschaft, Team und Inhaber | Jede Seite mit Screenshots, Ablaufdiagramme, Rollen und Berechtigungen, Beispiele je Branche, Problemlösung, häufige Fragen und Glossar. |
| [Technisches Handbuch](docs/de/manual-tecnico.md) | Wer installiert oder wartet | Architektur in Diagrammen, Installation mit Screenshots, Variablen, E-Mail, Backups, Online-Zahlung, KI-Assistent, Tests und technisches Glossar. |
| [Standardentscheidungen](docs/de/DECISIONES.md) | Wer es anpasst | Warum es so voreingestellt ist. |
| [Betrieb](docs/de/OPERACION.md) | Wer es wartet | Backups, Monitoring und Wiederherstellung. |

---

## Installieren

Es gibt zwei Wege. Such dir deinen aus:

| Weg | Für wen | Was du brauchst |
|---|---|---|
| [Ohne Programmieren](#ohne-programmieren-für-selbstständige) | Inhaberinnen und Inhaber: alles im Browser, per Button | Konten bei GitHub, Supabase und einem Hoster |
| [Für die Entwicklung](#für-die-entwicklung) | Wer mit Terminal und Git arbeitet | Node.js 20.9+, Supabase CLI und Docker |

---

## Ohne Programmieren (für Selbstständige)

Du brauchst ein Konto bei GitHub, eines bei Supabase und eines beim Hoster (Vercel
oder Render). Alle haben für den Anfang einen kostenlosen Tarif; lies den Hinweis zum
[Hosting](#wo-du-es-veröffentlichen-kannst-hosting), bevor du verkaufst.

1. **Lege deine Kopie des Projekts an.** Klicke auf GitHub in diesem Repository auf
   **Fork**. Die Deploy-Buttons weiter unten funktionieren, wenn dieses Repository
   öffentlich ist. Willst du lieber aus deiner Kopie deployen, ersetze in der Adresse
   der Buttons `AzahidGarcia` durch deinen GitHub-Benutzernamen.
2. **Lege ein Projekt bei Supabase an** (kostenlos): [supabase.com](https://supabase.com).
   Bewahre das Datenbankpasswort an einem sicheren Ort auf.
3. **Lege die Datenbank an.** Öffne die Datei
   [`supabase/instalacion-completa.sql`](supabase/instalacion-completa.sql),
   kopiere den ganzen Inhalt, füge ihn in Supabase > **SQL Editor** ein und klicke genau
   einmal auf **Run**. Dort muss „Success“ stehen.
4. **Kopiere deine Supabase-Schlüssel** aus *Project Settings > API*: die Projekt-URL,
   den Schlüssel `anon` und den Schlüssel `service_role` (dieser ist geheim).
5. **Veröffentliche Shop und Verwaltungsbereich** mit den Buttons und fülle die
   Variablen aus, die das Formular abfragt (was jede bedeutet: [Variablen](docs/de/manual-tecnico.md#5-umgebungsvariablen)).

   | Vercel (ein Button pro App) | Render (beide Apps zusammen) |
   |---|---|
   | [![Den Shop auf Vercel deployen](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1&root-directory=storefront&project-name=tienda&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_NICHO,NEXT_PUBLIC_NOMBRE_NEGOCIO&envDefaults=%7B%22NEXT_PUBLIC_NICHO%22%3A%22generico%22%7D&envDescription=Llaves%20de%20tu%20proyecto%20de%20Supabase%2C%20el%20tipo%20de%20negocio%20y%20su%20nombre.&envLink=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1%2Fblob%2Fmain%2Fdocs%2Fmanual-tecnico.md%235-variables-de-entorno) Shop<br><br>[![Den Verwaltungsbereich auf Vercel deployen](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1&root-directory=backoffice&project-name=panel&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_NICHO,NEXT_PUBLIC_NOMBRE_NEGOCIO,CLAVE_INSTALACION&envDefaults=%7B%22NEXT_PUBLIC_NICHO%22%3A%22generico%22%7D&envDescription=Las%20mismas%20llaves%20de%20Supabase%20que%20la%20tienda%20y%20una%20clave%20para%20crear%20la%20primera%20cuenta%20en%20%2Finstalar.&envLink=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1%2Fblob%2Fmain%2Fdocs%2Fmanual-tecnico.md%235-variables-de-entorno) Verwaltungsbereich | [![Auf Render deployen](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/AzahidGarcia/tienda-abierta-v1) |

   Denke dir für den Verwaltungsbereich einen **Installationsschlüssel** aus
   (`CLAVE_INSTALACION`), zum Beispiel vier zufällige Wörter. Du brauchst ihn weiter
   unten, wenn du dein Konto anlegst.
6. **Öffne `/instalar` in deinem Verwaltungsbereich** (zum Beispiel `https://tu-panel.vercel.app/instalar`).
   Du siehst eine Liste mit ✓ und ✗: Variablen, Datenbank, Administrationskonto,
   Branche, Lieferung, Online-Zahlung und E-Mail. Korrigiere alles, was ein ✗ hat.
7. **Lege dein Administrationskonto an**, auf derselben Seite: Gib den
   Installationsschlüssel, deinen Namen, deine E-Mail-Adresse und ein Passwort mit
   mindestens 12 Zeichen ein. Lösche danach `CLAVE_INSTALACION` bei deinem Hoster.

   | 6. Prüfung in `/instalar` | 7. Erstes Konto |
   |---|---|
   | ![Prüfung der Installation](docs/img/instalacion/instalar-1-revision.png) | ![Das erste Konto anlegen](docs/img/instalacion/instalar-2-formulario.png) |
8. **Lege deine Produkte an**, direkt im Verwaltungsbereich (*Produkte > Produkt hinzufügen*,
   spanisch *Productos > Agregar producto*), und stelle *Bestand*, *Inhalte*
   (*Contenido*, Texte der Startseite) und *Einstellungen* (*Configuración*,
   Liefergebiete und Versandkosten) ein.
9. **Richte die E-Mail ein**, damit deine Kundschaft die Kontobestätigung bekommt
   ([technisches Handbuch, Abschnitt 6](docs/de/manual-tecnico.md#6-e-mail-konto-bestätigen-und-passwort-zurücksetzen)).
10. **(Optional) Aktiviere die Online-Zahlung** mit Stripe oder Mercado Pago:
    [Online-Zahlung](#online-zahlung-optional).

Bevor du verkaufst, fülle die Angaben für die Datenschutzhinweise aus
(`NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO`, `NEXT_PUBLIC_CORREO_PRIVACIDAD`)
und **lass sie anwaltlich prüfen**: `/aviso-de-privacidad` ist nur eine Vorlage.

### Wo du es veröffentlichen kannst (Hosting)

Du entscheidest, wo es läuft; das Projekt funktioniert bei jedem Node.js-Hoster. Das
sagen die kostenlosen Tarife heute (abgerufen am 18. Dezember 2026):

| Hoster | Was auf der Seite steht | Quelle |
|---|---|---|
| Vercel Hobby (kostenlos) | Laut den Bedingungen ist der Hobby-Tarif nur für private oder nicht kommerzielle Nutzung gedacht. Ein Shop, der verkauft, braucht Vercel Pro oder einen anderen Hoster. | [Bedingungen von Vercel, Abschnitt 4](https://vercel.com/terms) |
| Render Free | Schläft nach 15 Minuten ohne Besuche ein und braucht rund eine Minute zum Aufwachen; 750 kostenlose Stunden im Monat. Render schreibt: „Do not use them for production applications“ (nicht für den Produktivbetrieb verwenden). | [render.com/docs/free](https://render.com/docs/free) |
| Netlify Free | 300 Credits im Monat mit festem Limit, ohne automatisches Nachladen; laut Netlify ideal für kleine Experimente. Kommerzielle Nutzung erwähnt die Preisseite nicht. | [Preise](https://netlify.com/pricing) und [Tarife mit Credits](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) |

Für Netlify gibt es keinen Button: Lege zwei Sites aus demselben Repository an, eine mit
`storefront` als *Base directory* und eine mit `backoffice` ([technisches Handbuch, 4.3](docs/de/manual-tecnico.md#43-shop-und-verwaltungsbereich)).

---

## Voraussetzungen und kompatible Geräte

**Zum Benutzen (Kundschaft und Team).** Es läuft im Browser, du musst nichts
installieren. Das Betriebssystem ist egal (Windows, macOS, Linux, ChromeOS, Android,
iOS und iPadOS), solange der Browser mindestens diese Version hat:

| Browser | Mindestversion | In der Praxis |
|---|---|---|
| Chrome / Edge (und andere auf Chromium-Basis: Brave, Opera, aktuelles Samsung Internet) | 111 (März 2023) | Android-Handys mit aktuellem Chrome |
| Firefox | 111 (März 2023) | |
| Safari | 16.4 (März 2023) | iPhone und iPad mit iOS/iPadOS 16.4 oder neuer; auf dem iPhone nutzen alle Browser die Engine von Safari |

Die Versionen ergeben sich aus den Anforderungen von Next.js 16 ([unterstützte Browser](https://nextjs.org/docs/architecture/supported-browsers));
festgelegt sind sie unter `browserslist` in `storefront/package.json` und `backoffice/package.json`. Internet Explorer
und ältere Browser funktionieren nicht.

**Bildschirme.** Das Layout passt sich an, vom Handy mit 360 px Breite bis zum großen
Monitor: Am Handy öffnest du das Menü des Verwaltungsbereichs mit dem Button ☰,
Checkout und Formulare werden einspaltig und Tabellen lassen sich seitlich scrollen. Der
Verwaltungsbereich (Bestellungen, Bestand, Produkte) ist am Tablet oder Computer bequem
und am Handy brauchbar; ein Tablet im Querformat genügt. Es ist keine App aus dem
App-Store (und keine PWA): Du nutzt es im Browser und kannst dir eine Verknüpfung auf den
Startbildschirm legen.

**Zum Installieren und Hosten.**

- Server: jeder Hoster mit **Node.js 20.9 oder neuer** (empfohlen: 22 LTS), unter Linux,
  macOS oder Windows und auf x64- oder ARM64-Prozessoren. Eine eigene Mindestarchitektur
  gibt es nicht, die bestimmt Node.js ([unterstützte Plattformen](https://github.com/nodejs/node/blob/main/BUILDING.md#platform-list)).
- Datenbank: ein Supabase-Projekt (kostenlos oder bezahlt).
- Zum Entwickeln: Node.js 20.9+, npm, Git und für die lokale Datenbank die Supabase CLI mit Docker.

---

## Für die Entwicklung

### Was im Repo steckt

| Ordner | Was es ist |
|---|---|
| `storefront/` | Next.js 16: öffentlicher Shop, Warenkorb, Checkout und Kundenkonto (Port 3000). |
| `backoffice/` | Next.js 16: Verwaltungsbereich für das Team mit Bestellungen, Bestand, Produkten, Gutscheinen, Einstellungen, KI-Assistent und `/instalar` (Port 3001). |
| `packages/shared/` | Geschäftsregeln, die sich beide Apps teilen (siehe *Aufbau*). |
| `supabase/migrations/` | Schema, RLS, Funktionen und Buckets, die sich beide Apps teilen. |
| `supabase/instalacion-completa.sql` | Alle Migrationen in einer (erzeugten) Datei, zum Installieren ohne CLI. |
| `supabase/seed.sql` | Fiktive Beispieldaten (Branche `alimentos`) für die lokale Entwicklung. |
| `render.yaml` | Render-Blueprint mit beiden Diensten. |

### So läuft eine Bestellung ab

1. Der Warenkorb liegt im Browser (`localStorage`).
2. Der Checkout ist eine *Server Action*: Sie berechnet Preise, Bestand, Gutschein und
   die **Lieferart mit ihren Kosten** auf dem Server neu und legt die Bestellung mit dem
   Service-Schlüssel an. Der Browser schreibt Bestellungen nie direkt.
3. Die Bestellung steht auf `pending`. Hat die Kundin oder der Kunde **Jetzt online bezahlen**
   (*Pagar en línea ahora*) gewählt und ist ein Anbieter aktiv, legt der Server die Zahlung
   an und leitet zur Seite von Stripe oder Mercado Pago weiter. Die Meldung des Anbieters
   (`/api/pagos-en-linea/aviso`) setzt `payment_status = paid` nur, wenn die Signatur
   gültig ist und der Betrag stimmt.
4. Das Team bestätigt die Bestellung und führt sie im Verwaltungsbereich weiter. Jeder
   Statuswechsel (auch eine Stornierung durch die Kundschaft) läuft über eine einzige
   Datenbankfunktion, `cambiar_estado_pedido()` (Migration 004), die die Tabelle der
   erlaubten Übergänge prüft; der Bestand wird automatisch ab- und zurückgebucht.

### Aufbau: packages/shared ist die einzige Quelle der Regeln

Jede Geschäftsregel steht in **einer einzigen Datei**, die beide Apps importieren, wie die
gespeicherten Befehle eines WMS: Änderst du die Regel, ändert sie sich im Shop und im
Verwaltungsbereich zugleich.

| Modul (`@tienda/shared/...`) | Welche Regel dort steht |
|---|---|
| `site-config` | Marke, Texte, Kontakt, aktive Lieferarten. Priorität: Variable `NEXT_PUBLIC_*` > Preset der Branche > Standardwert. |
| `nichos` | Presets je Branche: Kategorien, Variante, Typen, Produktabschnitte, Siegel und vorgeschlagene Lieferart. |
| `entrega` | Lieferarten `zonas` / `recoger` / `envio`, Versandkosten und Prüfung der Adresse. |
| `pagos-config` | Welcher Zahlungsanbieter aktiv ist und welche Variablen ihm fehlen (nur Namen). |
| `firmas-pago` | Prüfung der Signaturen von Stripe und Mercado Pago (nur auf dem Server, `node:crypto`). |
| `database.types` | Typen für Tabellen, Enums und Funktionen der Datenbank. |
| `dinero` | Centavos ↔ Pesos, `formatCurrency`, Rabatte. |
| `cupones` | Gültigkeit, Einlösungen und Rabattberechnung eines Gutscheins. |
| `estados-pedido` | Status der Bestellung und welche Optionen der Verwaltungsbereich zeigt. |
| `rutas` | Sicheres Ziel für Links in E-Mails und Mindestlänge des Passworts. |

Die Online-Zahlung steckt in `storefront/lib/pagos-en-linea/` (gemeinsames Interface in
`tipos.ts` und ein Adapter pro Anbieter, nur mit `fetch`). **Maßgeblich** für die
Statusübergänge einer Bestellung ist die SQL-Funktion `cambiar_estado_pedido()`.

### Branchen

`NEXT_PUBLIC_NICHO` (in beiden Apps) wählt das Preset. Alles lässt sich mit Variablen
überschreiben (`NEXT_PUBLIC_NOMBRE_NEGOCIO`, `NEXT_PUBLIC_ESLOGAN`, `NEXT_PUBLIC_ENTREGA`...).

| Branche | Beispielkategorien | Variante | Produktseite | Vorgeschlagene Lieferart |
|---|---|---|---|---|
| `generico` (Standard) | Neuheiten, Bestseller, Angebote, Pakete | Packungsgröße | Beschreibung, Anwendung, Warnhinweise | Abholung, Liefergebiete |
| `alimentos` | Backwaren, Vorräte, Getränke, Pakete | Packungsgröße | Wie oben, dazu Zutaten, Nährwerttabelle, Siegel (hausgemacht, ohne Zuckerzusatz, ohne Konservierungsstoffe) und Nettofüllmenge | Liefergebiete, Abholung |
| `ropa` | Damen, Herren, Kinder, Accessoires | Größe | Beschreibung, Pflege, Warnhinweise | Versand, Abholung |
| `artesanias` | Textilien, Keramik, Holz, Geschenke | Modell | Beschreibung, Pflege, Warnhinweise | Versand, Abholung |
| `abarrotes` | Vorräte, Getränke, Putzmittel, Snacks | Packungsgröße | Wie oben, dazu Zutaten, Nährwerttabelle, Siegel (ohne Zucker, ohne Konservierungsstoffe) und Nettofüllmenge | Liefergebiete, Abholung |
| `belleza` | Haut, Haare, Make-up, Sets | Packungsgröße | Wie oben, dazu Inhaltsstoffe, Siegel „ohne Konservierungsstoffe“ und Nettofüllmenge | Versand, Abholung |

Eine Branche hinzufügen: Kopiere ein Preset in `packages/shared/nichos.ts`. Die Datenbank
musst du dafür nicht anfassen ([technisches Handbuch, Abschnitt 12](docs/de/manual-tecnico.md#12-branchen-und-anpassung-ohne-code)).

### Befehle

Im Stammverzeichnis (npm Workspaces, eine einzige `package-lock.json`):

```bash
npm install                # installiert alles und verlinkt @tienda/shared
npm run dev:tienda         # storefront :3000
npm run dev:panel          # backoffice :3001
npm run build              # baut beide Apps
npm run lint               # ESLint in beiden Apps
npm run type-check         # TypeScript in beiden Apps und in packages/shared
npm test                   # reine Tests von packages/shared (node --test)
npm run mapa               # erzeugt docs/MAPA.md neu
npm run impacto -- <fn>    # was betroffen ist, wenn du eine Funktion änderst
npm run sql:instalacion    # erzeugt supabase/instalacion-completa.sql neu
psql "$DB_URL" -f supabase/tests/rls_test.sql   # Berechtigungen (RLS) auf der lokalen Datenbank
```

### Lokal starten

Voraussetzungen: Node.js ≥ 20.9, [Supabase CLI](https://supabase.com/docs/guides/cli) und Docker.

```bash
git clone <este-repo> && cd tienda-abierta-v1
supabase init && supabase start
supabase db reset                        # Migrationen + Beispiel-Seed

npm install                              # EINMAL, im Stammverzeichnis
cp storefront/.env.example storefront/.env.local
cp backoffice/.env.example backoffice/.env.local
# Die Beispieldaten stammen von einer Bäckerei: setze NEXT_PUBLIC_NICHO=alimentos in beiden .env.local
npm run dev:tienda                       # storefront auf :3000
npm run dev:panel                        # backoffice auf :3001 (in einem zweiten Terminal)
```

Beispielkonto für das Team: `admin@example.org` / `dev-password-123` (**nur für die lokale Entwicklung**).

### Geschäftsregeln und Nachvollziehbarkeit

Bevor du eine Regel änderst:

```bash
npm run impacto -- <nombreDeLaFuncion>   # ganze Aufrufkette und welche Seiten/APIs du neu testen musst
npm run mapa                              # erzeugt docs/MAPA.md neu (listet auch SQL-Funktionen, Trigger, Policies und .rpc())
```

[docs/MAPA.md](docs/MAPA.md) wird automatisch erzeugt, und die CI schlägt fehl, wenn die
Datei veraltet ist, genau wie bei `supabase/instalacion-completa.sql`.

---

## Online-Zahlung (optional)

Standardmäßig ausgeschaltet. So schaltest du sie im **Shop** ein:

```
PAGOS_EN_LINEA=stripe          # oder mercadopago
NEXT_PUBLIC_SITE_URL=https://tu-tienda.mx
STRIPE_SECRET_KEY=...           # oder MERCADOPAGO_ACCESS_TOKEN=...
STRIPE_WEBHOOK_SECRET=...       # oder MERCADOPAGO_WEBHOOK_SECRET=... (empfohlen)
```

Trage dann beim Anbieter die URL für die Meldungen ein: `<url-de-tu-tienda>/api/pagos-en-linea/aviso`.
Fehlt etwas, fällt der Shop nicht aus: Er läuft ohne Online-Zahlung weiter und vermerkt es
im Log. Testschlüssel, Echtbetrieb und Gebühren:
[technisches Handbuch, Abschnitt 14](docs/de/manual-tecnico.md#14-online-zahlung-optional).

## Betrieb

Backups, Monitoring, Wiederherstellung und Aufbewahrung von Daten: [docs/OPERACION.md](docs/de/OPERACION.md).

## Sicherheit

Siehe die Migration `003_oss_security_hardening.sql` (Härtung von RLS, Funktionen und
Storage) und [SECURITY.md](SECURITY.md).

## Lizenz

[MIT](LICENSE)

### Das Projekt unterstützen

Wenn es dir hilft, kannst du das Projekt über den Button **Sponsor** in diesem Repository
unterstützen ([GitHub Sponsors](https://github.com/sponsors/AzahidGarcia)). Für
maßgeschneiderte Umsetzungen oder Support besuche [strivark.com](https://strivark.com).
