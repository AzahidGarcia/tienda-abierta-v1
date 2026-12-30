<!-- fuente: docs/DECISIONES.md f8e8a5874b48 -->
# Standardentscheidungen

[Español](../DECISIONES.md) · [English](../en/DECISIONES.md) · [简体中文](../zh-CN/DECISIONES.md) · [日本語](../ja/DECISIONES.md) · [Português](../pt-BR/DECISIONES.md) · **Deutsch**

> Die Screenshots in den Handbüchern zeigen die App auf Spanisch. Klingt hier etwas
> schief? Dann eröffne gern ein Issue mit deinem Korrekturvorschlag.

Wie Tienda Abierta nach der Installation eingestellt ist und warum. Jede Entscheidung
lässt sich ändern; hier steht, wo.

| # | Entscheidung | Standard | Wo du es änderst |
|---|---|---|---|
| 1 | Online-Zahlung | Aus | `PAGOS_EN_LINEA` im Shop |
| 2 | Branche | `generico` | `NEXT_PUBLIC_NICHO` in beiden Apps |
| 3 | Lieferung | Was die Branche vorschlägt | `NEXT_PUBLIC_ENTREGA` |
| 4 | Kosten für landesweiten Versand | 0 (kostenlos), wenn nichts festgelegt ist | Panel → Einstellungen, oder `NEXT_PUBLIC_COSTO_ENVIO` |
| 5 | Erstes Administrationskonto | Nur mit `CLAVE_INSTALACION` | Variable des Verwaltungsbereichs |
| 6 | Marke ohne Code | Variablen `NEXT_PUBLIC_*` | Beim Hoster der jeweiligen App |
| 7 | Installation der Datenbank | Eine einzige SQL-Datei | `supabase/instalacion-completa.sql` |
| 8 | Hosting | Entscheidet, wer installiert | README, „Wo du es veröffentlichen kannst“ |
| 9 | Datenschutzhinweise | Vorlage mit sichtbarem Hinweis | Variablen für die rechtlichen Angaben und anwaltliche Prüfung |
| 10 | Automatische Backups | Aus | Secrets `RESPALDO_DB_URL` und `RESPALDO_CLAVE` in GitHub ([OPERACION.md](OPERACION.md)) |
| 11 | Visuelle Identität | Neutral, mit dem Thema Lino | Panel → Erscheinungsbild |

---

## 1. Die Online-Zahlung ist ab Werk aus

**Warum**: Wer online kassiert, muss ein Konto bei einem Anbieter eröffnen, dessen
Gebühren und Bedingungen akzeptieren und sich um Rückerstattungen kümmern. Das
entscheidet, wem der Shop gehört, nicht die Software. Auch ohne Online-Zahlung
funktioniert der Shop vollständig: Er nimmt die Bestellung an und sagt Bescheid, damit
außerhalb des Systems kassiert wird. So fangen viele Geschäfte an.

**Damit das Einschalten sicher ist, gilt**:
- Fehlt ein Schlüssel, fällt der Shop nicht aus: Er läuft ohne Online-Zahlung weiter
  und vermerkt es im Log (nur die Namen der Variablen).
- Bei Stripe ist das Webhook-Secret Pflicht: Ohne es lässt sich nicht sicher
  feststellen, ob eine Zahlung echt ist. Bei Mercado Pago ist es empfohlen, weil der
  Shop die Zahlung immer mit dem Token über dessen API bestätigt.
- Die Meldung setzt die Zahlung nur dann auf „Bezahlt“, wenn die Signatur gültig ist
  und der Betrag genau der Gesamtsumme der Bestellung entspricht.
- Die Meldung ändert weder den Status der Bestellung noch den Bestand: Das läuft
  weiterhin über `cambiar_estado_pedido()` im Verwaltungsbereich, wie bei jeder anderen
  Bestellung.
- Kann die Zahlung nicht angelegt werden, wird die Bestellung nicht gelöscht: Sie
  bleibt ausstehend.
- Nur `fetch` und `node:crypto`, keine SDKs: weniger Abhängigkeiten, die gepflegt werden
  müssen, und dasselbe Muster für jeden weiteren Anbieter.

## 2. Allgemeine Branche als Standard

**Warum**: Das Projekt ist aus einem Shop für eine sehr spezielle Branche entstanden,
aber die meisten, die es installieren, verkaufen etwas anderes. Mit `generico` ist im
Shop keine Rede von Zutaten oder Siegeln, bis eine Branche gewählt wird, die sie nutzt.

- Das Beispiel mit Lebensmitteln bleibt als Branche `alimentos` erhalten, und `seed.sql`
  liefert eine Bäckerei mit Vorräten für alle, die lokal einen gefüllten Shop sehen wollen.
- Es wurde keine Spalte gelöscht: Daten, die eine Branche nicht nutzt, werden
  ausgeblendet und gehen nicht verloren. Ein Wechsel der Branche macht nichts kaputt.
- Der Produkttyp `simple` kam hinzu, ohne `shot`, `juice` oder `bundle` zu entfernen
  (Migration 006), damit vorhandene Daten weiter funktionieren.

## 3. Lieferung je nach Branche

**Warum**: Ein Laden um die Ecke liefert im eigenen Viertel, ein Shop für Kleidung oder
Kunsthandwerk verschickt Pakete ins ganze Land. Jede Branche schlägt das Übliche vor,
und `NEXT_PUBLIC_ENTREGA` überschreibt es.

- `generico` schlägt `recoger` und `zonas` vor: Das ist ohne Vertrag mit einem
  Paketdienst am einfachsten umzusetzen.
- Der Server prüft Lieferart, Adresse und Kosten; der Browser macht nur einen Vorschlag.
- Der landesweite Versand hat einen festen Preis und wird nicht bei Paketdiensten
  angefragt: So kommt ein kleines Geschäft ohne Schnittstellen aus. Eine Berechnung nach
  Gewicht oder Ziel wäre eine Erweiterung.
- Der Gutschein senkt den Preis der Produkte, nicht des Versands: So hängen die
  Paketkosten nicht von Aktionen ab.

## 4. Die Versandkosten stehen im Verwaltungsbereich und in einer Variable

**Warum**: Wem der Shop gehört, der möchte die Kosten ändern, ohne neu zu deployen
(Verwaltungsbereich); wer installiert, möchte sie vom ersten Tag an fertig eingestellt
haben (Variable). Der Verwaltungsbereich hat Vorrang, weil das die jüngste und
bewussteste Änderung ist. Sind beide leer, ist der Versand kostenlos.

## 5. Das erste Administrationskonto braucht `CLAVE_INSTALACION`

**Warum**: `/instalar` lässt sich ohne Anmeldung öffnen (es gibt ja noch keine Konten).
Ohne Schlüssel könnte jede Person, die die URL zuerst findet, den Verwaltungsbereich
übernehmen. Mit dem Schlüssel gilt:

- Nur wer Zugang zum Hoster hat (wo die Variable eingetragen wird), kann das erste
  Konto anlegen.
- Der Vergleich läuft in konstanter Zeit, und die Zahl der Versuche ist begrenzt.
- Sobald es ein Administrationskonto gibt, verschwindet das Formular für immer, und die
  Seite zeigt ohne Anmeldung als Administration keine Details mehr.
- Es empfiehlt sich, die Variable danach zu löschen.

Weitere Konten für das Team werden nach wie vor in Supabase angelegt (technisches
Handbuch, 4.2): Eine Benutzerverwaltung im Verwaltungsbereich ist ein nächster Schritt.

## 6. Die Marke wird über Variablen `NEXT_PUBLIC_*` geändert

**Warum**: Wer selbstständig ist, kann Variablen in das Formular des Hosters eintragen,
aber keine TypeScript-Datei bearbeiten. Priorität: Variable > Preset der Branche >
Standardwert (dokumentiert in `packages/shared/site-config.ts`).

- Der Preis dafür: Next.js übernimmt diese Variablen beim Build, also braucht jede
  Änderung ein neues Deployment. Die Wahl fiel darauf, weil so nicht jede Seite eine
  zusätzliche Datenbankabfrage braucht. Texte, die sich oft ändern (Startseite), stehen
  bereits im Verwaltungsbereich (*Inhalte*).
- Farben und Schriften gehören nicht mehr hierher: Du wählst sie im Verwaltungsbereich
  (*Erscheinungsbild*, siehe Entscheidung 11).

## 7. Die Datenbank wird mit einer einzigen SQL-Datei installiert

**Warum**: Die Supabase CLI braucht ein Terminal, Docker oder `supabase link`. Eine
Datei in den SQL Editor einfügen können alle. Die Datei wird aus den Migrationen erzeugt
(nicht von Hand bearbeitet), und die CI prüft, ob sie aktuell ist und in einer neuen
Datenbank vollständig durchläuft, in einer einzigen Anfrage wie im SQL Editor.

- Für alle, die programmieren, bleiben die Migrationen maßgeblich
  (`supabase db push`).
- Keine Migration verwendet einen neuen Enum-Wert in derselben Datei, in der er
  angelegt wird: Postgres erlaubt das innerhalb einer Transaktion nicht, und der SQL
  Editor führt alles am Stück aus.

## 8. Über das Hosting entscheidet, wer installiert

**Warum**: Die Bedingungen kostenloser Tarife ändern sich, und keiner ist perfekt für
einen Shop, der verkauft (siehe README). Das Projekt enthält einen Button für Vercel,
`render.yaml` für Render und eine Anleitung für Netlify. Es hält mit Quelle fest, was
jeder Anbieter heute angibt, ohne einen davon zu bevorzugen.
`netlify.toml` ist nicht enthalten, weil die Datei für zwei Apps im selben Repository
keine einfache Lösung ist.

## 9. Die Datenschutzhinweise sind eine Vorlage

**Warum**: Der rechtliche Text hängt davon ab, was das jeweilige Geschäft mit den Daten
macht und welches Gesetz gilt. Das Projekt liefert eine Grundlage (LFPDPPP, das
mexikanische Datenschutzgesetz) mit den Angaben des Geschäfts in Variablen, zeigt einen
sichtbaren Hinweis, solange diese leer sind, und nennt den Zahlungsanbieter, wenn die
Online-Zahlung aktiv ist. Vor dem ersten Verkauf muss der Text immer anwaltlich geprüft
werden.

## 10. Automatische Backups sind aus

**Warum:** Das Backup enthält personenbezogene Daten deiner Kundschaft. Der Workflow
`.github/workflows/respaldo.yml` tut nichts, bis du seine beiden Secrets einträgst. Ist
er aktiv, verschlüsselt er jedes Backup mit einem Passwort, das nur du kennst, und
bewahrt es 7 Tage auf. Nutze ihn nur in einem privaten Repository. Supabase Free macht
keine Backups.


## 11. Eigene visuelle Identität und Editor für das Erscheinungsbild

Das Projekt ist aus einem echten Shop mit eigener Marke entstanden. Damit die offene
Version diese Identität nicht kopiert, wurde sie durch eine neutrale ersetzt: das helle
Thema „Lino“, freie Schriften von Google, ein Markenzeichen mit dem Anfangsbuchstaben
des Namens und ein neuer Beispielkatalog (Backwaren und Vorräte). Jede Installation
ändert ihr Aussehen ohne Programmieren unter **Panel → Erscheinungsbild** (5 Themen,
5 Farben, 2 Schriften, Ecken, Produkte pro Reihe und Reihenfolge der Startseite).

- Gespeichert wird es in `app_config` (Schlüssel `apariencia`). Dort gab es schon eine
  Liste öffentlicher Schlüssel; Migration 007 ergänzt diesen.
- Die Werte laufen immer durch `normalizarApariencia`: Nur Farben im Format `#RRGGBB`
  und fest vorgegebene Optionen gelangen ins CSS.
- Der Shop hält das Erscheinungsbild 10 Sekunden lang im Cache, damit nicht jeder Besuch
  eine Datenbankabfrage auslöst.
