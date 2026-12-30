<!-- fuente: docs/correos/README.md 075e1da64f21 -->
# Email templates in Spanish

[Español](../../correos/README.md) · **English** · [简体中文](../../zh-CN/correos/README.md) · [日本語](../../ja/correos/README.md) · [Português](../../pt-BR/correos/README.md) · [Deutsch](../../de/correos/README.md)

Supabase sends the account emails (sign-up confirmation, password reset). These
templates put them in Spanish and make the link work even if the person opens the
email on another device (for example, they asked for the link on their computer and
open it on their phone).

## How to install them

1. Supabase → *Authentication* → *Emails* (*Email Templates*).
2. In **Confirm signup**, paste `confirmar-registro.html` and set the subject to
   `Confirma tu cuenta`.
3. In **Reset password**, paste `recuperar-contrasena.html` and set the subject to
   `Crea una contraseña nueva`.
4. Supabase → *Authentication* → *URL Configuration*:
   - **Site URL**: the store's address (for example `https://tu-tienda.mx`).
   - **Redirect URLs**: add `https://tu-tienda.mx/**` and `https://panel.tu-tienda.mx/**`
     (plus `http://localhost:3000/**` and `http://localhost:3001/**` for development).

Without step 4, Supabase replaces the destination with the *Site URL* and the link is broken.

## In another language

Supabase uses a single template for everyone, so the emails go out in the store's
default language. To get them in another one:

```bash
node scripts/idiomas/genera-correos.mjs en   # writes docs/correos/en/ and tells you the subject
```

## Why they work

Both apps send the email with a destination of `…/auth/confirm?next=…`. The template
builds the link with `{{ .RedirectTo }}` (that destination) and adds `token_hash` and `type`.
Each app's `/auth/confirm` route validates the token on the server with
`verifyOtp`, signs the person in and sends them to `next`.

If you don't install the templates, Supabase's default emails (in English) also work,
but only in the same browser where the link was requested.

## Before production: your own SMTP

The mail server that comes with Supabase only delivers to the addresses of the
project's team, and only a few emails per hour: your customers will **not** receive
anything. Set up your own SMTP (free) as explained in the *Email* section of the
technical manual.
