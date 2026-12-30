<!-- fuente: docs/manual-usuario.md 26125ff533ce -->
# Benutzerhandbuch · Tienda Abierta

[Español](../manual-usuario.md) · [English](../en/manual-usuario.md) · [简体中文](../zh-CN/manual-usuario.md) · [日本語](../ja/manual-usuario.md) · [Português](../pt-BR/manual-usuario.md) · **Deutsch**

> Die Screenshots zeigen die App auf Spanisch. Klingt hier etwas schief? Dann
> eröffne gern ein Issue mit deinem Korrekturvorschlag.

Eine Anleitung für den täglichen Umgang mit dem Shop, geschrieben für alle, die
**nicht programmieren**. Jede Aufgabe ist Schritt für Schritt erklärt, mit echten
Screenshots des laufenden Systems am Computer und am Handy.

> [!NOTE]
> Die Screenshots zeigen Beispieldaten mit erfundenen Namen (Ana, Luis, Carmen…)
> und die Branche **Lebensmittel und Getränke** (eine Bäckerei mit Vorräten als
> Beispiel). In deinem Shop sind der Name, die Kategorien, einige Bezeichnungen
> (Größe, Format, Modell…) und das Erscheinungsbild anders; Letzteres wählst du im
> Verwaltungsbereich ([Erscheinungsbild](#erscheinungsbild-nur-administration)). Die Funktionen sind dieselben.
> Siehe [An dein Geschäft anpassen](#10-an-dein-geschäft-anpassen-beispiele-je-branche).

---

## Inhalt

1. [Bevor du loslegst: So liest du dieses Handbuch](#1-bevor-du-loslegst-so-liest-du-dieses-handbuch)
2. [Der Shop in einem Bild](#2-der-shop-in-einem-bild)
3. [Rollen und Berechtigungen](#3-rollen-und-berechtigungen)
4. [Kundschaft: im Shop einkaufen](#4-kundschaft-im-shop-einkaufen)
5. [Kundschaft: dein Konto](#5-kundschaft-dein-konto)
6. [Team: im Verwaltungsbereich anmelden](#6-team-im-verwaltungsbereich-anmelden)
7. [Team: Bestellungen bearbeiten](#7-team-bestellungen-bearbeiten)
8. [Team: Produkte, Bestand und Gutscheine](#8-team-produkte-bestand-und-gutscheine)
9. [Team: Kundschaft, Inhalte, Erscheinungsbild und Einstellungen](#9-team-kundschaft-inhalte-erscheinungsbild-und-einstellungen) (mit dem [KI-Assistenten](#ki-assistent))
10. [An dein Geschäft anpassen: Beispiele je Branche](#10-an-dein-geschäft-anpassen-beispiele-je-branche) (mit der Anleitung, [wie du eine KI um Hilfe bittest](#so-bittest-du-eine-ki-um-hilfe-beim-bearbeiten-oder-anpassen-an-dein-geschäft))
11. [Komplette Abläufe (Anwendungsbeispiele)](#11-komplette-abläufe-anwendungsbeispiele)
12. [Für Inhaberinnen und Inhaber: ohne Code installieren und anpassen](#12-für-inhaberinnen-und-inhaber-ohne-code-installieren-und-anpassen)
13. [Am Handy nutzen](#13-am-handy-nutzen)
14. [Problemlösung](#14-problemlösung)
15. [Häufige Fragen](#15-häufige-fragen)
16. [Glossar](#16-glossar)
17. [Sprachen](#17-sprachen)

---

## 1. Bevor du loslegst: So liest du dieses Handbuch

| Du bist… | Lies zuerst | Danach |
|---|---|---|
| Kundin oder Kunde | [4. Einkaufen](#4-kundschaft-im-shop-einkaufen) | [5. Dein Konto](#5-kundschaft-dein-konto) und [15. Fragen](#15-häufige-fragen) |
| im Team und bearbeitest Bestellungen | [6. Anmelden](#6-team-im-verwaltungsbereich-anmelden) und [7. Bestellungen](#7-team-bestellungen-bearbeiten) | [11. Abläufe](#11-komplette-abläufe-anwendungsbeispiele) |
| in der Administration | [3. Rollen](#3-rollen-und-berechtigungen) und [9. Einstellungen](#9-team-kundschaft-inhalte-erscheinungsbild-und-einstellungen) | Alles Übrige |
| Inhaberin oder Inhaber und installierst den Shop | [12. Ohne Code installieren](#12-für-inhaberinnen-und-inhaber-ohne-code-installieren-und-anpassen) | [10. An dein Geschäft anpassen](#10-an-dein-geschäft-anpassen-beispiele-je-branche) |

Das bedeuten die hervorgehobenen Hinweise:

> [!TIP]
> Eine Abkürzung oder etwas, das sich bewährt hat.

> [!IMPORTANT]
> Etwas, das du nicht übersehen solltest.

> [!WARNING]
> Etwas, das Ärger machen kann (Geld, Bestand oder Datenschutz), wenn es falsch gemacht wird.

---

## 2. Der Shop in einem Bild

Tienda Abierta besteht aus zwei Teilen mit eigener Adresse: dem **Shop** (für alle
sichtbar) und dem **Verwaltungsbereich** (nur für das Team). Die Kundschaft kauft im
Shop ein; die Bestellung erscheint im Verwaltungsbereich, wo das Team sie abrechnet,
vorbereitet und übergibt.

```mermaid
flowchart LR
  subgraph Tienda["Shop (Kundschaft)"]
    T1[Startseite] --> T2[Produkte]
    T2 --> T3[Produktseite]
    T3 --> T4[Warenkorb]
    T4 --> T5[Checkout]
    T6["Mein Konto: Bestellungen und Profil"]
  end
  subgraph Pago["Online-Zahlung (optional)"]
    S[Stripe oder Mercado Pago]
  end
  subgraph Panel["Verwaltungsbereich (Team)"]
    P1[Dashboard]
    P2[Bestellungen]
    P3[Produkte und Bestand]
    P4[Gutscheine und Kundschaft]
    P5[Inhalte und Einstellungen]
  end
  T5 -- "neue Bestellung" --> P2
  T5 -. "bei Online-Zahlung" .-> S
  S -. "Meldung: bezahlt" .-> P2
  P2 -- "Bestätigen bucht Bestand ab" --> P3
  P3 -- "Bestand und Preise" --> T2
  P5 -- "Texte, Gebiete und Versand" --> T5
```

### Übersicht der Seiten

| Shop | Mein Konto (Kundschaft) | Verwaltungsbereich (Team) |
|---|---|---|
| Startseite | Anmelden oder Konto erstellen | Dashboard |
| Produkte und Kategorien | Passwort zurücksetzen | Bestellungen und Details |
| Produktseite | Kontoübersicht | Produkte (neu und bearbeiten) |
| Warenkorb | Meine Bestellungen und Details | Bestand |
| Checkout | Mein Profil | Gutscheine |
| Zahlung: Danke / nicht abgeschlossen | Meine Abos (reserviert) | Kundschaft |
| Datenschutzhinweise | | Inhalte · Erscheinungsbild · Einstellungen · Installation |

---

## 3. Rollen und Berechtigungen

| Rolle | Zugang | Wofür |
|---|---|---|
| Gast | Shop | Einkaufen, ohne ein Konto anzulegen. |
| Kundschaft mit Konto | Shop → **Mein Konto** | Einkaufen, den Verlauf ansehen, eine ausstehende Bestellung stornieren, das Profil bearbeiten. |
| Mitarbeitende (staff) | Verwaltungsbereich | Bestellungen bearbeiten und den Katalog pflegen. |
| Administration | Verwaltungsbereich | Alles, was Mitarbeitende dürfen, dazu **Erscheinungsbild** und **Einstellungen**. |

### Wer darf was

| Aktion | Gast | Kundschaft mit Konto | Mitarbeitende | Administration |
|---|:-:|:-:|:-:|:-:|
| Katalog ansehen und einkaufen | ✓ | ✓ | | |
| Einen Gutschein einlösen | ✓ | ✓ | | |
| Den Bestellverlauf ansehen | | ✓ | | |
| Die eigene ausstehende Bestellung stornieren | | ✓ | | |
| Bestellungen ansehen und weiterführen | | | ✓ | ✓ |
| Produkte anlegen und bearbeiten | | | ✓ | ✓ |
| Bestand korrigieren | | | ✓ | ✓ |
| Gutscheine anlegen und bearbeiten | | | ✓ | ✓ |
| Kundschaft ansehen | | | ✓ | ✓ |
| Texte der Startseite bearbeiten | | | ✓ | ✓ |
| Erscheinungsbild: Farben, Schriften und Startseite | | | | ✓ |
| Einstellungen: Liefergebiete, Versand und Weiteres | | | | ✓ |
| Den KI-Assistenten nutzen (falls aktiviert) | | | ✓ | ✓ |
| Eine Bestellung als **Bezahlt** markieren | | | | |

> [!IMPORTANT]
> Niemand setzt eine Zahlung von Hand auf **Bezahlt**. Das macht nur die Meldung des
> Anbieters für die Online-Zahlung (Stripe oder Mercado Pago), und auch nur, wenn der
> eingezogene Betrag mit der Gesamtsumme übereinstimmt. Kassierst du außerhalb des
> Systems (Überweisung, Bargeld), bestätigst du einfach die Bestellung, und das war's.

Die Konten für das Team legt die Administration an. Das erste entsteht in
`/instalar` (Abschnitt 12), die weiteren so, wie es im technischen Handbuch unter
*Das erste Konto für den Verwaltungsbereich* steht.

---

## 4. Kundschaft: im Shop einkaufen

### So läuft ein Einkauf ab

```mermaid
flowchart TD
  A[Shop öffnen] --> B[Produkte auswählen]
  B --> C[In den Warenkorb]
  C --> D{"Noch etwas?"}
  D -- Ja --> B
  D -- Nein --> E[Zum Checkout]
  E --> F[Kontaktdaten]
  F --> G{"Wie kommt die Ware an?"}
  G -- Nach Hause --> G1[Adresse in einem Liefergebiet]
  G -- Abholung --> G2[Adresse des Ladens wird angezeigt]
  G -- Landesweiter Versand --> G3["Vollständige Adresse, Versandkosten kommen dazu"]
  G1 --> H[Gutschein, optional]
  G2 --> H
  G3 --> H
  H --> I{"Wie wird bezahlt?"}
  I -- Jetzt online bezahlen --> J[Bezahlseite von Stripe oder Mercado Pago]
  I -- Wir melden uns --> K["Bestellung eingegangen, der Shop meldet sich"]
  J --> L["Zurück im Shop, die Zahlung wird in Sekunden bestätigt"]
```

### 4.1 Im Katalog stöbern

Die Startseite stellt den Shop vor und führt dich zu **Produkte ansehen** oder
**Kategorien ansehen**.

![Startseite des Shops am Computer](../img/escritorio/tienda-inicio.png)

Unter **Produkte** filterst du nach Typ (im Beispiel: Lebensmittel, Getränke und
Pakete), unter **Kategorien** siehst du jede Gruppe für sich. Auf den Produktkarten
steht **Wenige übrig**, wenn der Bestand knapp wird.

![Produktkatalog](../img/escritorio/tienda-catalogo.png)

### 4.2 Die Produktseite

Hier stehen Preis, Packungsgröße, Beschreibung und je nach Branche auch Zutaten,
Siegel oder die Nährwerttabelle. Die Menge stellst du mit **−** und **+** ein, dann
tippst du auf **In den Warenkorb**.

![Produktseite](../img/escritorio/tienda-ficha.png)

### 4.3 Der Warenkorb

Sobald du etwas hinzufügst, öffnet sich rechts der Warenkorb. Dort änderst du Mengen,
entfernst Produkte und siehst die Zwischensumme. **Zum Checkout** bringt dich zur
Bestellung, **Weiter einkaufen** schließt den Warenkorb. Über das Warenkorb-Symbol
oben rechts öffnest du ihn wieder.

![Geöffneter Warenkorb](../img/escritorio/tienda-carrito.png)

> [!TIP]
> Der Warenkorb wird in deinem Browser gespeichert. Schließt du den Tab und kommst
> später am selben Gerät zurück, sind deine Produkte noch da.

### 4.4 Checkout Schritt für Schritt

**Schritt 1. Kontaktdaten.** Vollständiger Name, E-Mail-Adresse und eine
Telefonnummer mit 10 Ziffern. Rechts siehst du die Zusammenfassung deiner Bestellung.

![Leerer Checkout](../img/escritorio/checkout-1-vacio.png)

**Schritt 2. Wie du deine Bestellung bekommen möchtest.** Welche dieser drei
Möglichkeiten es gibt, entscheidet der Shop:

| Möglichkeit | Was du angibst | Kosten | Wann sie passt |
|---|---|---|---|
| **Lieferung nach Hause** | Straße, Hausnummer, **Liefergebiet** und Postleitzahl | Kostenlos | Du wohnst in einem Gebiet, das der Shop beliefert |
| **Abholung im Laden** | Nichts weiter; die Adresse wird dir angezeigt | Kostenlos | Du holst deine Bestellung lieber selbst ab |
| **Landesweiter Versand** | Vollständige Adresse mit Stadt und Bundesstaat | Was der Shop festlegt (im Beispiel 150 Pesos) | Du wohnst in einer anderen Stadt |

| Lieferung nach Hause | Landesweiter Versand | Abholung im Laden |
|---|---|---|
| ![Lieferung nach Hause](../img/escritorio/checkout-2-domicilio.png) | ![Landesweiter Versand](../img/escritorio/checkout-3-envio.png) | ![Abholung im Laden](../img/escritorio/checkout-4-recoger.png) |

> [!NOTE]
> Steht dein Stadtviertel nicht unter **Liefergebiet**, liefert der Shop dort noch
> nicht nach Hause. Wähle Abholung oder Versand, oder schreib dem Shop.

**Schritt 3. Gutschein (optional).** Gib den Code ein und tippe auf **Einlösen**. Den
Rabatt siehst du, bevor du bezahlst. Der Gutschein gilt für die Produkte, nicht für
den Versand.

![Eingelöster Gutschein](../img/escritorio/checkout-5-cupon.png)

**Schritt 4. Wie du bezahlen möchtest.**

| Jetzt online bezahlen | Wir melden uns wegen der Zahlung |
|---|---|
| ![Online bezahlen](../img/escritorio/checkout-6-pago-en-linea.png) | ![SPEI auswählen](../img/escritorio/checkout-7-te-contactamos.png) |
| Erscheint nur, wenn der Shop es aktiviert hat. Der Button heißt **Zur Zahlung** und bringt dich zur sicheren Seite von Stripe oder Mercado Pago. Deine Kartendaten laufen nie über den Shop. | Du wählst PayPal, SPEI (Banküberweisung in Mexiko) oder OXXO (Barzahlung in der gleichnamigen Ladenkette). Der Button heißt **Bestellung senden**: In diesem Moment wird nichts abgebucht, und der Shop meldet sich bei dir. |

Du kannst auch **Weitere Hinweise** hinterlassen (zum Beispiel „bitte zweimal klingeln“).

**Schritt 5. Bestellung eingegangen.** Du siehst deine Bestellnummer. Heb sie auf:
Danach fragt dich der Shop, wenn du dich nach deiner Bestellung erkundigst.

![Bestellung eingegangen](../img/escritorio/checkout-8-recibido.png)

Hast du die Online-Zahlung gewählt, landest du am Ende auf einer dieser beiden Seiten:

| Zahlung abgeschlossen | Zahlung nicht abgeschlossen |
|---|---|
| ![Danke für deinen Einkauf](../img/escritorio/pago-gracias.png) | ![Die Zahlung wurde nicht abgeschlossen](../img/escritorio/pago-cancelado.png) |
| Die Zahlung wird in wenigen Sekunden bestätigt und erscheint unter **Meine Bestellungen**. | Deine Bestellung ist **trotzdem** erfasst, nur ohne Zahlung. Der Shop meldet sich, um sie abzuschließen. |

> [!IMPORTANT]
> Preise, Bestand und Gutschein werden beim Absenden der Bestellung neu berechnet. Hat
> sich während deines Einkaufs etwas geändert (ein Produkt ist ausverkauft, der
> Gutschein abgelaufen), sagt dir der Shop Bescheid und speichert nichts Halbfertiges.

---

## 5. Kundschaft: dein Konto

Ein Konto ist freiwillig. Damit siehst du deine Bestellungen und musst deine Daten
nicht jedes Mal neu eintippen. Du erreichst es über **Mein Konto** ganz unten auf
jeder Seite.

| Anmelden | Konto erstellen | Passwort vergessen |
|---|---|---|
| ![Anmelden](../img/escritorio/cuenta-login.png) | ![Konto erstellen](../img/escritorio/cuenta-crear.png) | ![Passwort zurücksetzen](../img/escritorio/cuenta-recuperar.png) |

### Konto erstellen

1. **Konto erstellen**: Name, E-Mail-Adresse und ein Passwort mit mindestens 8 Zeichen.
2. Du bekommst eine E-Mail, um **dein Konto zu bestätigen**. Öffne den Link (das
   klappt auch auf einem anderen Gerät). Ohne Bestätigung kannst du dich nicht anmelden.

### Passwort vergessen

1. Tippe unter **Anmelden** auf **Passwort vergessen?**
2. Gib deine E-Mail-Adresse ein und tippe auf **Link senden**. Gibt es dazu ein Konto, bekommst du eine E-Mail.
3. Öffne sie und lege dein neues Passwort fest. Der Link gilt nur einmal und läuft bald ab.

### Was du unter Mein Konto siehst

![Übersicht von Mein Konto](../img/escritorio/cuenta-inicio.png)

- **Letzte Bestellungen** mit ihrem Status.
- **Alle Bestellungen ansehen**: der ganze Verlauf mit Produkten, Gesamtsumme und Zahlungsart.
- **Profil bearbeiten**: Name und Telefonnummer (die E-Mail-Adresse lässt sich nicht ändern).

| Meine Bestellungen | Details einer Bestellung | Mein Profil |
|---|---|---|
| ![Bestellverlauf](../img/escritorio/cuenta-pedidos.png) | ![Details einer Bestellung](../img/escritorio/cuenta-pedido-detalle.png) | ![Mein Profil](../img/escritorio/cuenta-perfil.png) |

In den Details siehst du einen Fortschrittsbalken (Eingegangen → Bestätigt → In Vorber.
→ Bereit → Übergeben), die Produkte, den Rabatt, den Versand, die Adresse
und den Zahlungsstatus.

### Status einer Bestellung

```mermaid
stateDiagram-v2
  [*] --> Ausstehend: Bestellung wird abgeschickt
  Ausstehend --> Bestätigt: der Shop nimmt an und bucht den Bestand ab
  Ausstehend --> Storniert: Kundschaft oder Shop storniert
  Bestätigt --> Vorbereitung
  Vorbereitung --> Bereit
  Bereit --> Übergeben
  Bestätigt --> Storniert: Bestand wird zurückgebucht
  Vorbereitung --> Storniert: Bestand wird zurückgebucht
  Bereit --> Storniert: Bestand wird zurückgebucht
  Übergeben --> [*]
  Storniert --> [*]
```

| Status | Was er für dich als Kundin oder Kunde bedeutet |
|---|---|
| Ausstehend | Der Shop hat die Bestellung bekommen. Hast du nicht online bezahlt, meldet er sich wegen der Zahlung. Noch kannst du selbst stornieren. |
| Bestätigt | Die Zahlung ist eingegangen oder vereinbart. Über dein Konto kannst du nicht mehr stornieren: Schreib dem Shop. |
| In Vorbereitung | Deine Bestellung wird gerade zusammengestellt. |
| Bereit zur Übergabe | Sie kann ausgeliefert oder von dir abgeholt werden. |
| Übergeben | Du hast sie bekommen. |
| Storniert | Sie wurde storniert und wird nicht berechnet. |

In den **Datenschutzhinweisen** (Link ganz unten im Shop) steht, welche Daten
gespeichert werden und wie du sie berichtigen oder löschen lassen kannst.

---

## 6. Team: im Verwaltungsbereich anmelden

1. Öffne die Adresse des **Verwaltungsbereichs** (sie ist eine andere als die des Shops).
2. Gib deine E-Mail-Adresse und dein Passwort ein und tippe auf **Anmelden**.
3. Hinein kommen nur Konten, die für das Team angelegt wurden; alle anderen sehen
   „Dein Konto hat keinen Zugang zum Verwaltungsbereich“.

| Im Verwaltungsbereich anmelden | Passwort zurücksetzen |
|---|---|
| ![Im Verwaltungsbereich anmelden](../img/escritorio/panel-login.png) | ![Passwort für den Verwaltungsbereich zurücksetzen](../img/escritorio/panel-recuperar.png) |

Der Link **Zum ersten Mal hier? Installation prüfen** führt zu `/instalar`, der Liste,
die zeigt, ob alles bereit ist (Abschnitt 12).

### Das Dashboard

Das siehst du nach dem Anmelden als Erstes: Bestellungen von heute, Einnahmen von
heute, ausstehende Bestellungen und Warnungen bei knappem Bestand, dazu die letzten
Bestellungen und die Produkte, die bald ausverkauft sind. Über das Menü links kommst
du in jeden Bereich.

![Dashboard](../img/escritorio/panel-inicio.png)

---

## 7. Team: Bestellungen bearbeiten

### 7.1 Die Liste der Bestellungen

Unter **Bestellungen** steht alles, was eingegangen ist. Oben filterst du nach Status
(Ausstehend, Bestätigt, In Vorbereitung…). Jede Zeile zeigt Nummer, Kundin oder Kunde,
Datum, Status, Zahlung und Gesamtsumme; mit **Ansehen** öffnest du die Details. Auf
schmalen Bildschirmen werden einige Spalten ausgeblendet.

![Liste der Bestellungen](../img/escritorio/panel-pedidos.png)

### 7.2 Die Details einer Bestellung

![Details einer Bestellung im Verwaltungsbereich](../img/escritorio/panel-pedido-detalle.png)

| Bereich | Was dort steht |
|---|---|
| **Kundendaten** | Name, E-Mail-Adresse und Telefonnummer für Rückfragen. |
| **Zahlung** | Zahlungsstatus (Offen, Bezahlt oder Fehlgeschlagen), Zahlungsart und bei Online-Zahlung die Zahlungsnummer beim Anbieter. |
| **Lieferung** | Nach Hause, Abholung oder Versand, mit den Kosten. |
| **Lieferadresse** | Straße, Stadtviertel, Stadt, Postleitzahl und Wegbeschreibung. |
| **Produkte** | Was bestellt wurde, Zwischensumme, eingelöster Gutschein, Versand und Gesamtsumme. |
| **Status** (oben rechts) | Die Auswahlliste, mit der du die Bestellung weiterführst. |

### 7.3 Zahlungsstatus

| Zahlungsstatus | Was er bedeutet | Was du tust |
|---|---|---|
| Offen | Es gibt keine bestätigte Online-Zahlung. | Melde dich bei der Kundin oder dem Kunden, um zu kassieren (Überweisung, Bargeld, Zahlungslink). |
| **Bezahlt** | Der Anbieter hat die Zahlung über genau die Gesamtsumme bestätigt. | Bestätige die Bestellung und bereite sie vor. |
| Fehlgeschlagen | Der Anbieter hat die Zahlung abgelehnt. | Melde dich bei der Kundin oder dem Kunden; du kannst auch außerhalb des Systems kassieren. |

### 7.4 Eine Bestellung weiterführen

Öffne die Bestellung und ändere die Auswahl unter **Status**. Angeboten werden nur die
erlaubten Schritte, und die Datenbank prüft jede Änderung. Du kannst also weder einen
Schritt überspringen noch eine übergebene Bestellung wieder öffnen.

| Von | Möglich ist | Was mit dem Bestand passiert |
|---|---|---|
| Ausstehend | Bestätigt oder Storniert | Beim Bestätigen wird er abgebucht. |
| Bestätigt | In Vorbereitung oder Storniert | Beim Stornieren wird er automatisch zurückgebucht. |
| In Vorbereitung | Bereit zur Übergabe oder Storniert | Beim Stornieren wird er automatisch zurückgebucht. |
| Bereit zur Übergabe | Übergeben oder Storniert | Beim Stornieren wird er automatisch zurückgebucht. |
| Übergeben oder Storniert | (Ende) | |

> [!WARNING]
> Bestätige eine Bestellung erst, wenn die Zahlung eingegangen oder vereinbart ist: Mit
> dem Bestätigen wird der Bestand abgebucht. Reicht der Bestand nicht, lässt die
> Datenbank das Bestätigen nicht zu, und du bekommst einen Hinweis.

Hat der Shop Slack eingerichtet, kommt jede neue Bestellung zusätzlich als Nachricht
in einen Kanal.

---

## 8. Team: Produkte, Bestand und Gutscheine

### 8.1 Produkte

**Produkte** listet den Katalog mit Typ, Grundpreis, Bestand und der Angabe auf, ob
das Produkt aktiv ist. Zu jedem gibt es einen Link zum Bearbeiten.

![Liste der Produkte](../img/escritorio/panel-productos.png)

**Produkt hinzufügen** öffnet das Formular. Die Felder passen sich der Branche an: Ein
Lebensmittelgeschäft sieht Zutaten, Nährwerttabelle und Siegel, ein Modegeschäft sieht
die Größe und keine Zutaten.

| Neues Produkt | Produkt bearbeiten |
|---|---|
| ![Formular für ein neues Produkt](../img/escritorio/panel-producto-nuevo.png) | ![Ein Produkt bearbeiten](../img/escritorio/panel-producto-editar.png) |

| Feld | Wofür es da ist | Beispiel |
|---|---|---|
| Name | Was die Kundschaft sieht | Sauerteigbrot |
| Kategorie | Gruppiert die Produkte im Shop | Backwaren |
| Typ | Produkt, Getränk, Paket… je nach Branche | Lebensmittel |
| Tagline | Kurzer Satz unter dem Namen | Laib mit langer Teigruhe |
| Lange Beschreibung | Text auf der Produktseite | Knusprige Kruste und weiche Krume… |
| Farbe | Akzentfarbe auf Karten und Produktseite | Bernstein |
| Variante und Preis | Größe, Format, Packungsgröße oder Modell, jeweils mit Preis | Laib 800 g · 85 Pesos |
| *Slug* | Der Teil der Webadresse, der zum Produkt gehört | `pan-masa-madre` |

> [!TIP]
> Willst du ein Produkt verbergen, ohne es zu löschen, dann deaktiviere es. Frühere
> Bestellungen bleiben unverändert.

### 8.2 Bestand

Der Bestand je Produkt mit seiner Warnschwelle. Orange markiert ist, was bald
ausverkauft ist.

![Bestand](../img/escritorio/panel-inventario.png)

**Anpassen** öffnet ein Fenster, in dem du Einheiten dazu- oder abbuchst:

![Bestand korrigieren](../img/escritorio/panel-inventario-ajustar.png)

1. Nutze **−** und **+** (oder tippe die Menge ein): Positive Zahlen buchen dazu, negative ab.
2. **Warnen, wenn weniger übrig sind als**: die Schwelle für „knapper Bestand“.
3. **Bei Ausverkauf automatisch ausblenden**: Das Produkt verschwindet aus dem Shop,
   sobald der Bestand bei null ist.
4. **Interne Notiz**: warum sich der Bestand geändert hat (Schwund, neue Produktion). Sie wird mitgespeichert.
5. **Änderungen speichern**.

### 8.3 Gutscheine

| Liste der Gutscheine | Neuer Gutschein |
|---|---|
| ![Gutscheine](../img/escritorio/panel-cupones.png) | ![Neuer Gutschein](../img/escritorio/panel-cupon-nuevo.png) |

| Feld | Beispiel | Hinweis |
|---|---|---|
| Code | `VERANO25` | Wird in Großbuchstaben gespeichert. |
| Art und Wert | 10 % oder fester Betrag von 50 Pesos | |
| Mindestbestellwert | 200 Pesos | Leer = kein Mindestwert. |
| Maximale Einlösungen | 100 | Leer = unbegrenzt. |
| Ablaufdatum | 31.12. | Leer = läuft nicht ab. |
| Gutschein aktiv | ✓ | Deaktiviere ihn, um ihn zu pausieren, ohne ihn zu löschen. |

Gültigkeit, Einlösungen und Mindestbestellwert prüft der Shop in der Vorschau des
Checkouts und beim Abrechnen nach derselben Regel.

---

## 9. Team: Kundschaft, Inhalte, Erscheinungsbild und Einstellungen

### Kundschaft

Eine Liste aller, die ein Konto haben: E-Mail-Adresse, Telefonnummer, Anzahl der
Bestellungen und seit wann sie dabei sind. Gäste stehen hier nicht; ihre Daten findest
du in der jeweiligen Bestellung.

![Kundschaft](../img/escritorio/panel-clientes.png)

### Inhalte

Texte und Bilder der Startseite und von „Über uns“, ganz ohne Code. Jedes Feld hat
seinen eigenen Button **Speichern**.

![Inhalte des Shops](../img/escritorio/panel-contenido.png)

### Erscheinungsbild (nur Administration)

Hier legst du ohne Programmieren fest, wie der Shop aussieht: Farben, Schriften, Ecken,
Produkte pro Reihe und die Reihenfolge der Bereiche auf der Startseite. Der
Verwaltungsbereich übernimmt dieselbe Akzentfarbe und dieselben Schriften.

![Editor für das Erscheinungsbild mit gewähltem Thema und Vorschau](../img/escritorio/apariencia-1-tema.png)

Links wählst du aus, rechts siehst du eine **Vorschau** des Shops. Für deine Kundschaft
ändert sich nichts, bis du speicherst.

```mermaid
flowchart LR
  A[Thema wählen] --> B[Farben und Schriften anpassen]
  B --> C[Form und Produkte pro Reihe]
  C --> D[Startseite ordnen]
  D --> E{Gefällt dir die Vorschau?}
  E -- Nein --> F[Änderungen verwerfen]
  F --> A
  E -- Ja --> G[Änderungen speichern]
  G --> H[Der Shop aktualisiert sich in wenigen Sekunden]
```

**Schritt für Schritt**

1. Öffne im Menü des Verwaltungsbereichs **Erscheinungsbild**.
2. **Thema**: Tippe eines als Ausgangspunkt an (Farben, Schriften und Ecken).
3. **Farben**: Tippe auf das Farbfeld und such dir eine aus, oder gib den Farbcode ein
   (zum Beispiel `#B4532A`). Es sind fünf: Akzent (Buttons und Links), Text,
   Hintergrund, Rahmen und Nebentext.
4. **Schrift**: eine für Überschriften und eine für den Text, jeweils mit Schriftprobe.
   Auf Wunsch stehen Überschriften in Großbuchstaben.
5. **Form und Katalog**: eckige, leicht abgerundete oder runde Ecken und wie viele Produkte am
   Computer in einer Reihe stehen (am Handy sind es immer 2).
6. **Bereiche der Startseite**: Verschiebe sie mit den Pfeilen nach oben oder unten und
   entferne das Häkchen bei denen, die du nicht brauchst.
7. Tippe auf **Änderungen speichern** und dann auf **Shop ansehen**, um das Ergebnis zu prüfen.

![Bereiche der Startseite: Produkte ist nach oben gerückt, Kategorien ist ausgeblendet](../img/escritorio/apariencia-2-portada.png)

**Die mitgelieferten Themen**

| Thema | Wie es aussieht | Für welches Geschäft |
|---|---|---|
| **Lino** (Standard) | Terrakotta auf Creme, Überschriften mit Serifen | Bäckereien, Cafés, Handgemachtes |
| **Grafito** | Kräftiges Blau und Grau, moderne Schrift, 4 pro Reihe | Technik, Schreibwaren, große Kataloge |
| **Bosque** | Tiefes Grün, elegante Serifen, runde Ecken | Naturprodukte, Pflanzen, Kosmetik |
| **Coral** | Korallenrot, Überschriften in Großbuchstaben, 4 pro Reihe | Kleidung, Accessoires, junge Marken |
| **Arena** | Ocker und Sand, klassische Serifen, eckige Ecken | Kunsthandwerk, Deko, Geschenke |

| Grafito | Bosque | Coral | Arena |
|---|---|---|---|
| ![Shop mit dem Thema Grafito](../img/escritorio/tema-grafito.png) | ![Shop mit dem Thema Bosque](../img/escritorio/tema-bosque.png) | ![Shop mit dem Thema Coral](../img/escritorio/tema-coral.png) | ![Shop mit dem Thema Arena](../img/escritorio/tema-arena.png) |

**Anwendungsbeispiele**

- *Die Farben deines Logos*: Wähle das Thema, das am besten passt, und ersetze nur den
  **Akzent** durch deine Markenfarbe.
- *Großer Katalog*: 4 Produkte pro Reihe und der Bereich **Produkte** ganz oben.
- *Shop mit einem einzigen Hauptprodukt*: Blende **Kategorien** aus und behalte
  Titelbereich, Produkte und „Über uns“.

> [!TIP]
> Erscheint ein gelber Hinweis („schlecht lesbar“), hat diese Farbe zu wenig Kontrast,
> und manchen wird das Lesen schwerfallen. Passe sie vor dem Speichern an.

> [!NOTE]
> **Änderungen verwerfen** bringt dich zum zuletzt gespeicherten Stand zurück. **Zum
> Originalthema** stellt das Thema Lino ein. Ein falsch geschriebener Farbcode wird
> nicht gespeichert: Du bekommst einen Hinweis.

### Einstellungen (nur Administration)

![Einstellungen](../img/escritorio/panel-configuracion.png)

| Einstellung | Was sie bewirkt |
|---|---|
| Allgemeine Schwelle für knappen Bestand | Ab wie vielen Einheiten „Knapper Bestand“ gilt, wenn das Produkt keine eigene Schwelle hat. |
| Kosten für landesweiten Versand | Werden zur Gesamtsumme addiert, wenn Versand gewählt wird. Leer = der Wert aus der Variable beim Hoster. |
| Rabatt für Abos | Reserviert für die Zeit, wenn Abos eingeschaltet werden. |
| Allgemeine Sprache der Plattform | Die Sprache für alle, die noch keine gewählt haben, und für die Slack-Benachrichtigung. „Der der Installation“ = die aus der Variable beim Hosting. Jede Person kann ihre eigene über die Sprachauswahl ändern (Abschnitt 17). |
| **Liefergebiete** | Stadtviertel oder Gebiete, in die du nach Hause lieferst. Du kannst sie hinzufügen oder entfernen. Fehlt ein Gebiet, nimmt der Checkout dort keine Bestellungen mit Lieferung nach Hause an. |

### KI-Assistent

Ein Chat im Verwaltungsbereich, der dir jede Seite erklärt und beim Formulieren von
Texten hilft. Er erscheint nur, wenn er bei der Installation aktiviert wurde (siehe
[Wenn er nicht aktiviert ist](#wenn-er-nicht-aktiviert-ist)).

**So öffnest du ihn**

1. Tippe auf einer beliebigen Seite des Verwaltungsbereichs auf den Button **Assistent** (unten rechts).
2. Rechts öffnet sich ein Seitenfenster; am Handy füllt es den ganzen Bildschirm.
3. Schreib deine Frage und tippe auf **Senden**, oder tippe eine der Beispielfragen an.
   Auch Enter sendet ab; Shift + Enter macht einen Zeilenumbruch.
4. Zum Schließen tippst du auf das **X** oder drückst Esc. Willst du von vorn anfangen,
   tippe auf den Papierkorb (**Unterhaltung löschen**).

| Am Computer | Am Handy |
|---|---|
| ![Geöffneter Assistent mit einer Frage und der Antwort](../img/escritorio/asistente.png) | <img src="../img/celular/asistente.png" width="200" alt="Assistent am Handy"> |

*Screenshots im Testmodus (Demo): Die Antwort ist ein fester Text, der die Frage
wiederholt. Mit einem eingerichteten KI-Anbieter antwortet der Assistent wirklich.*

**Was du ihn fragen kannst** (Beispiele aus der Bäckerei in den Screenshots):

- „Wie markiere ich eine Bestellung als übergeben?“
- „Ein Kunde möchte seine Bestellung stornieren. Was passiert mit dem Bestand?“
- „Es sind 30 Conchas (süße Brötchen) gekommen. Wie buche ich sie in den Bestand?“
- „Wie lege ich einen Gutschein über 10 % für Neukunden an, der Ende des Monats abläuft?“
- „Schreib eine Beschreibung für ein Pan de Muerto (süßes Brot zum Tag der Toten) mit 500 g, in warmem Ton und in drei Zeilen.“
- „Hilf mir, einem Kunden zu antworten, dass seine Bestellung morgen Nachmittag ankommt.“

In anderen Branchen: „Schreib eine Beschreibung für ein Baumwoll-T-Shirt in den Größen
S bis L“ (Kleidung), „Formuliere einen Aushang, dass wir am Montag wegen Inventur
geschlossen haben“ (überall) oder „Was bedeutet Bereit zur Übergabe?“.

**Was er nicht tut**

- **Er sieht deine Daten nicht.** Er kennt weder deine Bestellungen noch deine Produkte
  oder deine Kundschaft. Fragst du „Wie viele Bestellungen habe ich heute?“, sagt er
  dir, auf welcher Seite du das findest.
- **Er ändert nichts.** Er bestätigt keine Bestellungen, ändert keine Preise und legt
  keine Gutscheine an: Er nennt dir die Schritte, und du führst sie aus.
- **Er speichert die Unterhaltung nicht.** Sie ist weg, sobald du die Seite neu lädst
  oder den Tab schließt.
- **Er kann sich irren.** Prüfe, was er dir sagt, vor allem wenn es um Geld oder
  Bestand geht.

> [!WARNING]
> Schreib keine personenbezogenen Daten deiner Kundschaft hinein (vollständiger Name,
> Telefonnummer, Adresse, E-Mail-Adresse). Sie sind nicht nötig: Schreib „der Kunde“
> oder „die Kundin“. Der Hinweis oben im Chat sagt dir, wohin dein Text geht: an den
> KI-Anbieter, den deine Organisation gewählt hat, oder an ihren eigenen Server, wenn
> sie ein eigenes Modell nutzt.

**Was jede Rolle sieht**

| | Mitarbeitende | Administration |
|---|:-:|:-:|
| Button **Assistent**, wenn er aktiviert ist | ✓ | ✓ |
| Hilfe zu Bestellungen, Produkten, Bestand, Kundschaft, Gutscheinen und Inhalten | ✓ | ✓ |
| Hilfe zu **Erscheinungsbild** und **Einstellungen** | | ✓ |
| Button **Assistent**, solange er noch nicht aktiviert ist, mit dem, was fehlt | | ✓ |

Fragen Mitarbeitende nach Erscheinungsbild oder Einstellungen, antwortet der Assistent,
dass dieser Bereich für ihr Konto nicht verfügbar ist und sie sich an die
Administration wenden sollen.

#### Wenn er nicht aktiviert ist

Mitarbeitende sehen den Button nicht. Die Administration dagegen schon: Beim Öffnen
steht dort „Der Assistent ist noch nicht aktiviert“ und was noch fehlt. Zum Aktivieren
trägt die Person, die den Shop installiert hat, beim Hoster des Verwaltungsbereichs
einige Variablen ein. Die Schritte für OpenAI, Claude, Gemini oder ein eigenes Modell
stehen im [technischen Handbuch, Abschnitt 19](manual-tecnico.md#19-ki-assistent).

---

## 10. An dein Geschäft anpassen: Beispiele je Branche

Die Branche wählst du über eine Variable (`NEXT_PUBLIC_NICHO`, Abschnitt 12). Sie
bestimmt die Kategorien, die Bezeichnungen im Formular und die Abschnitte der
Produktseite.

| Branche | Beispielkategorien | So heißt die Variante | Das zeigt die Produktseite | Vorgeschlagene Lieferart |
|---|---|---|---|---|
| `generico` | Neuheiten, Bestseller, Angebote, Pakete | Packungsgröße | Warnhinweise | Abholung, Liefergebiete |
| `alimentos` | Backwaren, Vorräte, Getränke, Pakete | Packungsgröße | Zutaten, Nährwerttabelle, Siegel, Nettofüllmenge, Warnhinweise | Liefergebiete, Abholung |
| `ropa` | Damen, Herren, Kinder, Accessoires | Größe | Warnhinweise | Versand, Abholung |
| `artesanias` | Textilien, Keramik, Holz, Geschenke | Modell | Warnhinweise | Versand, Abholung |
| `abarrotes` | Vorräte, Getränke, Putzmittel, Snacks | Packungsgröße | Zutaten, Nährwerttabelle, Siegel, Nettofüllmenge, Warnhinweise | Liefergebiete, Abholung |
| `belleza` | Haut, Haare, Make-up, Sets | Packungsgröße | Inhaltsstoffe, Siegel, Nettofüllmenge, Warnhinweise | Versand, Abholung |

In jeder Branche zeigt die Produktseite außerdem die Beschreibung und **Anwendung und
Pflege**, wenn du beides ausfüllst. Die vorgeschlagene Lieferart gilt nur, wenn du `NEXT_PUBLIC_ENTREGA` nicht festlegst.

### Anwendungsbeispiele

- **Bäckerei im Viertel (alimentos).** Lieferung nach Hause in 5 nahe Stadtviertel und
  Abholung im Geschäft. Keine Online-Zahlung: Kassiert wird per Überweisung beim
  Bestätigen. Dazu ein Gutschein über 10 % für Neukunden.
- **Modemarke (ropa).** Landesweiter Versand für 150 Pesos und Online-Zahlung mit
  Mercado Pago. *Bei Ausverkauf automatisch ausblenden* ist eingeschaltet, damit nichts
  verkauft wird, was nicht mehr da ist.
- **Keramikwerkstatt (artesanias).** Einzelstücke mit 1 Einheit Bestand und
  *Bei Ausverkauf automatisch ausblenden*. Landesweiter Versand und Abholung in der Werkstatt.
- **Kleiner Lebensmittelladen (abarrotes).** Abholung und Lieferung im Viertel;
  bestellt wird als Gast. Das Team sieht jeden Morgen unter **Bestellungen → Ausstehend** nach.
- **Kosmetik (belleza).** Sets als Pakete, Zahlung mit Stripe und ein Gutschein über
  einen festen Betrag mit Mindestbestellwert (50 Pesos Rabatt ab 200 Pesos).

### So bittest du eine KI um Hilfe beim Bearbeiten oder Anpassen an dein Geschäft

Ein KI-Assistent (ChatGPT, Claude, Gemini, Copilot oder ein anderer) kann dir helfen,
Farben auszusuchen, Produktbeschreibungen zu schreiben oder Änderungen für jemanden
vorzubereiten, der programmiert. Du musst nicht programmieren können: Du musst der KI
nur **guten Kontext** geben.

```mermaid
flowchart LR
  A[1. Dein Geschäft beschreiben] --> B[2. Sagen, was sich ändern soll]
  B --> C[3. Screenshots oder Dateien teilen]
  C --> D[4. Ein klares Format für das Ergebnis verlangen]
  D --> E[5. Vor dem Veröffentlichen prüfen und testen]
```

**1. Was du erzählen solltest**

- Was du verkaufst, an wen und in welcher Stadt; wie du lieferst und kassierst.
- Dass du **Tienda Abierta** nutzt, einen Open-Source-Onlineshop.
- Was du erreichen willst („es soll eleganter aussehen“, „die Variante soll *Größe* heißen“).
- Was sich nicht ändern darf (zum Beispiel die Preise oder die Online-Zahlung).

**2. Was du mitgeben solltest**

| Für… | Gib mit |
|---|---|
| Farben und Schriften | Einen Screenshot deines Shops und dein Logo |
| Produktbeschreibungen | Name, Preis, Packungsgröße und was das Produkt besonders macht |
| Anpassungen, die jemand programmiert | Die Dateien, die im [technischen Handbuch](manual-tecnico.md#18-so-bittest-du-eine-ki-um-hilfe-beim-bearbeiten-oder-anpassen-an-dein-geschäft) stehen |

> [!WARNING]
> Gib niemals Passwörter, Schlüssel (`SUPABASE_SERVICE_ROLE_KEY`, Schlüssel von
> Stripe oder Mercado Pago), die Datei `.env` oder Daten deiner Kundschaft weiter.

**3. Beispielanweisungen zum Kopieren**

- *Farben*: „Ich verkaufe handgemachte Kerzen in Oaxaca. Mein Logo ist weinrot
  (#7A2E3B). Ich nutze Tienda Abierta mit einem Editor für 5 Farben: Akzent, Text,
  Hintergrund, Rahmen und Nebentext. Schlag mir die 5 Codes im Format #RRGGBB so vor,
  dass der Text gut lesbar ist (Kontrast von mindestens 4,5 zu 1), und erkläre jeden.“
- *Produkte*: „Schreib Name, kurzen Satz (höchstens 8 Wörter) und eine Beschreibung aus
  2 Sätzen für diese 6 Produkte aus meinem Laden für Spezialitätenkaffee: …“
- *Branche*: „Ich möchte Tienda Abierta für ein Blumengeschäft nutzen. Welche
  Kategorien, welchen Namen für die Variante (Größe, Gesteck…) und welche Lieferarten
  empfiehlst du mir?“

**4. Bevor du veröffentlichst**

1. Trage die Farben unter **Erscheinungsbild** ein und sieh dir die Vorschau an:
   Erscheint ein Hinweis zum Kontrast, bitte die KI um eine andere Lösung.
2. Prüfe Preise, Namen und Beschreibungen: Die KI kann Angaben erfinden.
3. Änderungen am Code gibst du an jemanden weiter, der programmiert, zusammen mit der
   Prüfliste aus dem technischen Handbuch: Ohne Test wird nichts veröffentlicht.

---

## 11. Komplette Abläufe (Anwendungsbeispiele)

### Ablauf A: Bestellung mit Online-Zahlung

```mermaid
sequenceDiagram
  actor C as Kundschaft
  participant T as Shop
  participant P as Stripe oder Mercado Pago
  participant B as Datenbank
  actor E as Team im Verwaltungsbereich
  C->>T: Checkout mit „Jetzt online bezahlen“
  T->>B: Speichert die Bestellung als Ausstehend, Zahlung ausstehend
  T->>P: Öffnet die Bezahlseite mit der Gesamtsumme
  C->>P: Bezahlt
  P->>T: Signierte Meldung: Zahlung genehmigt
  T->>B: Prüft den Betrag und setzt die Zahlung auf Bezahlt
  P-->>C: Zurück zu „Danke für deinen Einkauf“
  E->>B: Sieht die Zahlung als Bezahlt und bestätigt die Bestellung
  B->>B: Bucht den Bestand ab
  E->>B: In Vorbereitung, Bereit, Übergeben
```

1. Sofía kauft einen **Geschenkkorb** und wählt **Abholung im Laden** und
   **Jetzt online bezahlen**.
2. Sie bezahlt auf der Seite von Stripe und kehrt zu „Danke für deinen Einkauf!“ zurück.
3. Im Verwaltungsbereich sieht Mariana die Bestellung mit der Zahlung **Bezahlt**. Sie
   setzt sie auf **Bestätigt** und dann auf **In Vorbereitung**.
4. Ist alles fertig, setzt sie die Bestellung auf **Bereit zur Übergabe**. Sofía holt
   sie ab, und der Status lautet am Ende **Übergeben**.

### Ablauf B: Bestellung mit Überweisung (ohne Online-Zahlung)

1. Carmen bestellt ein Brot und eine Marmelade mit **Lieferung nach Hause** im Gebiet Zona Centro und wählt **SPEI**.
2. Die Bestellung kommt als **Ausstehend** an. Mariana schickt ihr die Kontodaten.
3. Carmen überweist; Mariana prüft den Eingang bei ihrer Bank und bestätigt die Bestellung.
4. In Vorbereitung → Bereit zur Übergabe → Übergeben.

### Ablauf C: Ein Kunde storniert

1. Luis hat bestellt und es sich anders überlegt. Er öffnet **Mein Konto → Meine Bestellungen**.
2. Da die Bestellung noch **Ausstehend** ist, storniert er sie in den Details. Sie steht danach auf **Storniert**.
3. Wäre sie schon **Bestätigt**, müsste er dem Shop schreiben; das Team storniert sie
   dann im Verwaltungsbereich, und der Bestand wird automatisch zurückgebucht.

### Ablauf D: Neue Ware aus der Produktion

1. Von der **hausgemachten Granola** sind noch 3 Beutel da, und das Dashboard zeigt die Warnung.
2. Unter **Bestand** tippt Mariana bei der Granola auf **Anpassen**, bucht 30 dazu und
   schreibt „Produktion vom Montag“.
3. Die Warnung verschwindet, und im Shop steht beim Produkt nicht mehr **Wenige übrig**.

---

## 12. Für Inhaberinnen und Inhaber: ohne Code installieren und anpassen

Die Installation Schritt für Schritt findest du im README (Weg „Ohne Programmieren“).
Das Wichtigste in Kürze:

```mermaid
flowchart LR
  A["1. Datenbank<br/>eine Datei in Supabase einfügen und Run"] --> B["2. Veröffentlichen<br/>Button von Vercel oder Render und Variablen"]
  B --> C["3. /instalar im Verwaltungsbereich<br/>Liste prüfen und Konto anlegen"]
  C --> D["4. Anpassen<br/>Produkte, Liefergebiete, Texte"]
  D --> E["5. Testkauf<br/>vor der Eröffnung"]
```

### Die Prüfung in `/instalar`

Öffne `https://tu-panel/instalar`. Die Liste markiert mit **✓**, was bereit ist, mit
**✗**, was fehlt, und mit **!**, was du dir ansehen solltest: Variablen, Datenbank,
Administrationskonto, Branche, Lieferung, Online-Zahlung, E-Mail und
Datenschutzhinweise. Bei jedem Punkt steht, was zu tun ist.

![Prüfung der Installation](../img/instalacion/instalar-1-revision.png)

Solange es kein Administrationskonto gibt, erscheint darunter das Formular, um es
anzulegen. Es fragt nach dem **Installationsschlüssel** (die Variable
`CLAVE_INSTALACION`, die du bei deinem Hoster eingetragen hast), deinem Namen, deiner
E-Mail-Adresse und einem Passwort mit mindestens 12 Zeichen.

| Formular | Konto angelegt |
|---|---|
| ![Das erste Konto anlegen](../img/instalacion/instalar-2-formulario.png) | ![Konto angelegt](../img/instalacion/instalar-3-listo.png) |

> [!WARNING]
> Hast du dein Konto angelegt, dann lösche die Variable `CLAVE_INSTALACION` bei deinem
> Hoster und deploye neu. Das Formular erscheint zwar nicht mehr, sobald es ein
> Administrationskonto gibt, aber so bleibt kein überflüssiger Schlüssel zurück.

### Was du ohne Programmieren ändern kannst

| Was | Wo |
|---|---|
| Branche | Variable `NEXT_PUBLIC_NICHO` (`generico`, `alimentos`, `ropa`, `artesanias`, `abarrotes`, `belleza`) |
| Name, Slogan, Stadt, E-Mail-Adresse | `NEXT_PUBLIC_NOMBRE_NEGOCIO`, `NEXT_PUBLIC_ESLOGAN`, `NEXT_PUBLIC_CIUDAD`, `NEXT_PUBLIC_CORREO_CONTACTO` |
| Lieferarten | `NEXT_PUBLIC_ENTREGA` (`zonas`, `recoger`, `envio`, durch Komma getrennt) |
| Adresse für die Abholung | `NEXT_PUBLIC_DIRECCION_TIENDA` |
| Versandkosten und Liefergebiete | Panel → **Einstellungen** |
| Online-Zahlung | Variablen aus dem technischen Handbuch, Abschnitt 14 |
| Texte und Bilder der Startseite | Panel → **Inhalte** |
| Farben, Schriften, Ecken, Reihenfolge der Startseite | Panel → **Erscheinungsbild** |
| Angaben für die Datenschutzhinweise | `NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO`, `NEXT_PUBLIC_CORREO_PRIVACIDAD` |

Hast du bei deinem Hoster eine Variable geändert, musst du **neu deployen** (Button
*Redeploy*), damit man die Änderung sieht. Trage im Shop und im Verwaltungsbereich
dieselben Werte ein.

> [!IMPORTANT]
> Die Datenschutzhinweise enthalten einen Beispieltext und zeigen einen gelben Kasten,
> solange deine Angaben fehlen. Fülle die Variablen aus und lass den Text anwaltlich
> prüfen, bevor du verkaufst.

![Datenschutzhinweise mit dem Kasten für fehlende Angaben](../img/escritorio/aviso-privacidad.png)

### Online-Zahlung: was du entscheidest

| Entscheidung | Möglichkeiten | Empfehlung |
|---|---|---|
| Nutzt du sie? | Aus (Standard) oder an | Starte ohne, wenn du schon per Überweisung kassierst. |
| Mit wem? | Stripe oder Mercado Pago | Beide verlangen eine Gebühr pro Verkauf und ändern sie von Zeit zu Zeit: Sieh auf ihrer Website nach. |
| Wo veröffentlichst du den Shop? | Vercel, Render oder ein anderer Hoster | Der kostenlose Tarif von Vercel ist für nicht kommerzielle Nutzung gedacht; Render schläft im kostenlosen Tarif ohne Besuche ein. Details im README. |
| Test- oder Echtbetrieb? | Zuerst Testschlüssel | Mach einen kompletten Testkauf, bevor du die echten Schlüssel nutzt. |

---

## 13. Am Handy nutzen

Shop und Verwaltungsbereich passen sich dem Bildschirm an. Am Handy öffnest du das Menü
mit dem Button **☰** oben rechts.

| Startseite | Menü des Shops | Katalog | Produktseite |
|---|---|---|---|
| <img src="../img/celular/tienda-inicio.png" width="200" alt="Startseite am Handy"> | <img src="../img/celular/tienda-menu.png" width="200" alt="Menü am Handy"> | <img src="../img/celular/tienda-catalogo.png" width="200" alt="Katalog am Handy"> | <img src="../img/celular/tienda-ficha.png" width="200" alt="Produktseite am Handy"> |

| Warenkorb | Lieferung | Zahlung | Bestellung eingegangen |
|---|---|---|---|
| <img src="../img/celular/tienda-carrito.png" width="200" alt="Warenkorb am Handy"> | <img src="../img/celular/checkout-4-recoger.png" width="200" alt="Lieferart am Handy wählen"> | <img src="../img/celular/checkout-7-te-contactamos.png" width="200" alt="Zahlungsart am Handy wählen"> | <img src="../img/celular/checkout-8-recibido.png" width="200" alt="Bestellung eingegangen, am Handy"> |

| Mein Konto | Meine Bestellungen | Details | Profil |
|---|---|---|---|
| <img src="../img/celular/cuenta-inicio.png" width="200" alt="Mein Konto am Handy"> | <img src="../img/celular/cuenta-pedidos.png" width="200" alt="Meine Bestellungen am Handy"> | <img src="../img/celular/cuenta-pedido-detalle.png" width="200" alt="Details einer Bestellung am Handy"> | <img src="../img/celular/cuenta-perfil.png" width="200" alt="Profil am Handy"> |

Im Verwaltungsbereich wischst du breite Tabellen (Bestellungen, Bestand) mit dem Finger zur Seite.

| Anmelden | Menü des Verwaltungsbereichs | Dashboard | Bestellungen |
|---|---|---|---|
| <img src="../img/celular/panel-login.png" width="200" alt="Am Handy im Verwaltungsbereich anmelden"> | <img src="../img/celular/panel-menu.png" width="200" alt="Menü des Verwaltungsbereichs am Handy"> | <img src="../img/celular/panel-inicio.png" width="200" alt="Dashboard am Handy"> | <img src="../img/celular/panel-pedidos.png" width="200" alt="Bestellungen am Handy"> |

| Details der Bestellung | Produkte | Bestand | Gutscheine |
|---|---|---|---|
| <img src="../img/celular/panel-pedido-detalle.png" width="200" alt="Details einer Bestellung im Verwaltungsbereich am Handy"> | <img src="../img/celular/panel-productos.png" width="200" alt="Produkte am Handy"> | <img src="../img/celular/panel-inventario.png" width="200" alt="Bestand am Handy"> | <img src="../img/celular/panel-cupones.png" width="200" alt="Gutscheine am Handy"> |

> [!TIP]
> Bearbeitest du den ganzen Tag Bestellungen am Handy, dann lege dir den
> Verwaltungsbereich über den Browser auf den Startbildschirm („Zum Startbildschirm hinzufügen“).

---

## 14. Problemlösung

| Was passiert | Woran es meistens liegt | Was du tun kannst |
|---|---|---|
| Die E-Mail zum Bestätigen oder Zurücksetzen kommt nicht an | Sie liegt im Spam, oder der Shop hat seinen Mailserver noch nicht eingerichtet | Sieh im Spam nach. Bis dahin kannst du als Gast einkaufen. Team: technisches Handbuch, *E-Mail*. |
| „Der Link aus der E-Mail ist ungültig oder abgelaufen“ | Er wurde schon benutzt oder ist abgelaufen | Fordere einen neuen an. |
| „Dein Konto hat keinen Zugang zum Verwaltungsbereich“ | Das Konto ist nicht für das Team angelegt oder ist inaktiv | Die Administration legt es an (technisches Handbuch, 4.2). |
| **Einstellungen** fehlt, oder du landest wieder auf der Startseite | Dein Konto hat die Rolle für Mitarbeitende, nicht für die Administration | Bitte die Administration, deine Rolle zu ändern. |
| Ein Produkt erscheint nicht im Shop | Es ist deaktiviert, oder es ist ausverkauft und *Bei Ausverkauf automatisch ausblenden* ist an | Sieh unter **Produkte** und **Bestand** nach. |
| Der Checkout sagt, dass in dein Gebiet nicht geliefert wird | Das Stadtviertel steht nicht unter **Liefergebiete** | Trage es unter **Einstellungen** ein oder wähle eine andere Lieferart. |
| „Jetzt online bezahlen“ wird nicht angezeigt | Der Shop hat es nicht aktiviert, oder es fehlen Schlüssel | Technisches Handbuch, Abschnitt 14. |
| Ich habe online bezahlt, und bei der Bestellung steht „Ausstehend“ | Den **Status der Bestellung** führt der Shop weiter; die **Zahlung** siehst du in den Details | In den Details muss bei der Zahlung **Bezahlt** stehen. Steht sie nach ein paar Minuten immer noch aus, prüft der Shop die Meldung des Anbieters (technisches Handbuch, 14.5). |
| Eine Bestellung lässt sich nicht bestätigen | Der Bestand reicht nicht | Korrigiere den Bestand und bestätige noch einmal. |
| Der Versand wird als „kostenlos“ angezeigt | Es sind keine Versandkosten eingestellt | **Einstellungen → Kosten für landesweiten Versand**. |
| Ich sehe den Button **Assistent** nicht | Er ist nicht aktiviert (solange er nicht eingerichtet ist, sieht ihn nur die Administration) | Die Administration öffnet ihn und sieht, was fehlt (technisches Handbuch, Abschnitt 19). |
| Der Assistent sagt, dass er nicht antworten konnte | Die Verbindung zum KI-Anbieter oder dessen Einrichtung hat ein Problem | Versuch es gleich noch einmal. Bleibt es dabei, sag der Administration Bescheid. |
| Ich habe eine Variable geändert und sehe keinen Unterschied | Es wurde noch nicht neu deployt | *Redeploy* bei deinem Hoster, für den Shop und den Verwaltungsbereich. |

---

## 15. Häufige Fragen

**Brauche ich ein Konto, um einzukaufen?** Nein. Du kannst als Gast einkaufen; das
Konto ist nur dafür da, deinen Verlauf zu sehen.

**Kann ich online bezahlen?** Hat der Shop es aktiviert, siehst du „Jetzt online
bezahlen“. Wenn nicht, meldet er sich wegen der Zahlung bei dir.

**Sieht der Shop meine Karte?** Nein. Die Online-Zahlung läuft auf der Seite von Stripe
oder Mercado Pago; der Shop bekommt nur die Meldung, dass bezahlt wurde.

**Gilt der Gutschein auch für den Versand?** Nein, nur für die Produkte.

**Kann ich meine Bestellung ändern?** Solange sie **Ausstehend** ist, kannst du sie
stornieren und neu bestellen. Danach schreibst du am besten dem Shop.

**Team: Kann ich eine Bestellung löschen?** Nein. Sie wird storniert, damit der Verlauf
erhalten bleibt und der Bestand zurückgebucht wird.

**Team: Sieht der Assistent meine Bestellungen oder meine Kundschaft?** Nein. Er weiß
nur, wie der Verwaltungsbereich funktioniert und was du ihm schreibst; ändern kann er
nichts ([KI-Assistent](#ki-assistent)).

**Team: Wie lege ich ein Konto für jemand anderen an?** Das macht die Administration,
wie im technischen Handbuch (4.2) beschrieben, mit der Rolle `staff` oder `admin`.

**Inhaber: Kann ich Farben und Schriften ohne Programmieren ändern?** Ja, unter
**Erscheinungsbild** ([Abschnitt 9](#erscheinungsbild-nur-administration)).

**Inhaber: Kann ich mein Logo einsetzen?** Der Shop zeigt den Anfangsbuchstaben des
Namens in der Akzentfarbe. Für ein Logo als Bild muss jemand mit
Programmierkenntnissen eine Datei ändern (technisches Handbuch, *Erscheinungsbild*).

**Inhaber: Kann mir eine KI beim Anpassen helfen?** Ja, mit gutem Kontext und wenn du
vor dem Veröffentlichen alles prüfst ([Anleitung](#so-bittest-du-eine-ki-um-hilfe-beim-bearbeiten-oder-anpassen-an-dein-geschäft)).

**Inhaber: Was kostet das?** Der Code ist kostenlos. Du bezahlst, soweit es auf dich
zutrifft, das Hosting, die Domain und die Gebühr des Anbieters für die Online-Zahlung.
Details im README.

---

## 16. Glossar

| Begriff | Was er hier bedeutet |
|---|---|
| Shop | Die öffentlichen Seiten, auf denen die Kundschaft einkauft. |
| Verwaltungsbereich | Der geschützte Teil, in dem das Team Bestellungen bearbeitet. |
| Checkout | Die Seite, auf der man seine Daten eingibt, Lieferung und Zahlung wählt und die Bestellung abschickt. |
| Gast | Wer einkauft, ohne ein Konto anzulegen. |
| Variante | Eine Ausführung eines Produkts mit eigenem Preis: Größe, Format, Packungsgröße oder Modell. |
| Paket | Ein Produkt, das mehrere andere zusammenfasst (zum Beispiel ein Korb mit Brot, Marmelade und Granola). |
| Thema | Eine Kombination aus Farben, Schriften und Ecken, die du unter **Erscheinungsbild** auswählst. |
| Akzent | Die Hauptfarbe für Buttons, Links und Details. |
| Kontrast | Wie deutlich sich eine Farbe von einer anderen abhebt. Bei wenig Kontrast ist Text schlecht lesbar. |
| Liefergebiet | Stadtviertel oder Gegend, in die der Shop nach Hause liefert. |
| Schwelle | Anzahl der Einheiten, ab der „knapper Bestand“ gilt. |
| Gutschein | Rabattcode, in Prozent oder als fester Betrag. |
| Status der Bestellung | Bei welchem Schritt sie ist: ausstehend, bestätigt, in Vorbereitung, bereit, übergeben oder storniert. |
| Zahlungsstatus | Ob die Online-Zahlung bestätigt ist: ausstehend, bezahlt oder fehlgeschlagen. |
| Online-Zahlung | Kartenzahlung auf der Seite von Stripe oder Mercado Pago. |
| SPEI | Banküberweisung in Mexiko. |
| Slug | Der Teil der Webadresse, der ein Produkt kennzeichnet, etwa `pan-masa-madre`. |
| Branche | Die Einstellung, die Bezeichnungen, Kategorien und Felder an dein Geschäft anpasst. |
| Umgebungsvariable | Eine Einstellung, die du beim Hoster (Vercel, Render) einträgst und die den Shop ändert, ohne dass du Code anfasst. |
| Redeploy | Den Shop neu veröffentlichen, damit er geänderte Variablen übernimmt. |
| KI-Assistent | Der Chat im Verwaltungsbereich, der jede Seite erklärt und beim Formulieren von Texten hilft. |
| `/instalar` | Die Seite im Verwaltungsbereich, die die Installation prüft und das erste Konto anlegt. |

---

## 17. Sprachen

Shop und Verwaltungsbereich gibt es auf Spanisch, Englisch, Chinesisch, Japanisch,
Portugiesisch und Deutsch, dazu Varianten für Lateinamerika, Großbritannien und Portugal.

**Sprache wechseln.** Wähl deine Sprache in der Sprachauswahl:

| Wo | Wo die Auswahl ist |
|---|---|
| Shop | In der Fußzeile, ganz unten. |
| Verwaltungsbereich | Unten im Menü, über **Abmelden** (auf dem Handy im Menü ☰). Außerdem unter dem Anmeldeformular des Verwaltungsbereichs und auf `/instalar`. |

Die Seite wechselt sofort. Wenn du mit deinem Konto angemeldet bist (im Shop oder
im Verwaltungsbereich), wird die Sprache dort gespeichert und begleitet dich: In
einem anderen Browser oder auf einem anderen Handy siehst du sie gleich nach der
Anmeldung. Eine Änderung auf einem anderen Gerät, auf dem du schon angemeldet warst,
kommt nach ein paar Minuten an (höchstens 10). Ohne Konto merkt sich dein Browser
die Auswahl ein Jahr lang (Cookie `idioma`); in einem anderen Browser musst du sie
noch einmal treffen.

Wer noch nichts gewählt hat, sieht die **allgemeine Sprache der Plattform**, die die
Administration unter **Verwaltungsbereich → Einstellungen** ändert. Gibt es keine,
erscheint die Sprache der Installation (`IDIOMA_POR_DEFECTO`) oder, wenn sie nicht
gesetzt ist, mexikanisches Spanisch.

> [!NOTE]
> Es ändern sich nur die Texte des Systems: Buttons, Menüs und Hinweise. Was
> Menschen schreiben (Produkte, Texte unter **Inhalte**, Notizen zu Bestellungen),
> bleibt so, wie es geschrieben wurde, und die Preise bleiben in der Währung des
> Shops. Die Slack-Benachrichtigung kommt in der allgemeinen Sprache. Konto-E-Mails
> kommen in der Sprache der Installation: Es gibt nur eine Vorlage für den ganzen Shop.

Die Administration kann die Sprache einer anderen Person nicht ändern: Jede Person
wählt ihre eigene.

**Eine Übersetzung korrigieren.** Die Übersetzungen sind mit Hilfe von KI
entstanden und wurden noch von keiner Muttersprachlerin und keinem Muttersprachler
geprüft. Wenn ein Text seltsam klingt oder falsch ist:

1. Eröffne auf GitHub ein Issue mit Sprache, Seite, dem Text, den du siehst, und
   wie er lauten sollte.
2. Wenn du Dateien bearbeiten kannst: Die Texte der Oberfläche stehen in
   `packages/shared/idiomas/<idioma>.json`, die dieses Handbuchs in `docs/<idioma>/`.
   Die Schritte stehen im [technischen Handbuch](manual-tecnico.md#20-sprachen).
