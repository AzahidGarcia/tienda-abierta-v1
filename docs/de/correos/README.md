<!-- fuente: docs/correos/README.md 075e1da64f21 -->
# E-Mail-Vorlagen auf Spanisch

[Español](../../correos/README.md) · [English](../../en/correos/README.md) · [简体中文](../../zh-CN/correos/README.md) · [日本語](../../ja/correos/README.md) · [Português](../../pt-BR/correos/README.md) · **Deutsch**

> Die Vorlagen und die App in den Screenshots der Handbücher sind auf Spanisch. Klingt
> hier etwas schief? Dann eröffne gern ein Issue mit deinem Korrekturvorschlag.

Supabase verschickt die E-Mails rund um das Konto (Registrierung bestätigen, Passwort
zurücksetzen). Mit diesen Vorlagen kommen sie auf Spanisch an, und der Link
funktioniert auch dann, wenn die E-Mail auf einem anderen Gerät geöffnet wird (zum
Beispiel, wenn jemand den Link am Computer anfordert und ihn am Handy öffnet).

## So richtest du sie ein

1. Supabase → *Authentication* → *Emails* (*Email Templates*).
2. Füge unter **Confirm signup** den Inhalt von `confirmar-registro.html` ein, mit dem
   Betreff `Confirma tu cuenta`.
3. Füge unter **Reset password** den Inhalt von `recuperar-contrasena.html` ein, mit dem
   Betreff `Crea una contraseña nueva`.
4. Supabase → *Authentication* → *URL Configuration*:
   - **Site URL**: die Adresse des Shops (zum Beispiel `https://tu-tienda.mx`).
   - **Redirect URLs**: Ergänze `https://tu-tienda.mx/**` und `https://panel.tu-tienda.mx/**`
     (für die Entwicklung auch `http://localhost:3000/**` und `http://localhost:3001/**`).

Ohne Schritt 4 ersetzt Supabase das Ziel durch die *Site URL*, und der Link funktioniert nicht.

## In einer anderen Sprache

Supabase nutzt eine einzige Vorlage für alle, deshalb gehen die E-Mails in der
Standardsprache des Shops raus. Für eine andere Sprache:

```bash
node scripts/idiomas/genera-correos.mjs en   # schreibt docs/correos/en/ und nennt den Betreff
```

## Warum das funktioniert

Beide Apps lassen die E-Mail mit einem Ziel der Form `…/auth/confirm?next=…` verschicken.
Die Vorlage baut den Link aus `{{ .RedirectTo }}` (diesem Ziel) und hängt `token_hash` und `type` an.
Die Route `/auth/confirm` der jeweiligen App prüft das Token auf dem Server mit
`verifyOtp`, startet die Sitzung und leitet zu `next` weiter.

Richtest du die Vorlagen nicht ein, funktionieren auch die Standard-E-Mails von
Supabase (auf Englisch), aber nur im selben Browser, in dem der Link angefordert wurde.

## Vor dem Echtbetrieb: eigenes SMTP

Der Mailserver, den Supabase mitbringt, stellt nur an die Adressen des Projektteams zu
und verschickt nur wenige E-Mails pro Stunde: Deine Kundschaft bekommt also **nichts**.
Richte ein eigenes SMTP ein (kostenlos), wie es im technischen Handbuch im Abschnitt
*E-Mail* beschrieben ist.
