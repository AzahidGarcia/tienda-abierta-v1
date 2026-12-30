# Plantillas de correo en español

**Español** · [English](../en/correos/README.md) · [简体中文](../zh-CN/correos/README.md) · [日本語](../ja/correos/README.md) · [Português](../pt-BR/correos/README.md) · [Deutsch](../de/correos/README.md)

Supabase manda los correos de cuenta (confirmar registro, recuperar contraseña).
Estas plantillas los ponen en español y hacen que el enlace funcione aunque la
persona abra el correo en otro dispositivo (por ejemplo, pidió el enlace en la
computadora y lo abre en el celular).

## Cómo instalarlas

1. Supabase → *Authentication* → *Emails* (*Email Templates*).
2. En **Confirm signup** pega `confirmar-registro.html` y como asunto
   `Confirma tu cuenta`.
3. En **Reset password** pega `recuperar-contrasena.html` y como asunto
   `Crea una contraseña nueva`.
4. Supabase → *Authentication* → *URL Configuration*:
   - **Site URL**: la dirección de la tienda (por ejemplo `https://tu-tienda.mx`).
   - **Redirect URLs**: agrega `https://tu-tienda.mx/**` y `https://panel.tu-tienda.mx/**`
     (y `http://localhost:3000/**`, `http://localhost:3001/**` para desarrollo).

Sin el paso 4 Supabase cambia el destino por la *Site URL* y el enlace queda roto.

## En otro idioma

Supabase usa una sola plantilla para todas las personas, así que los correos van
en el idioma por defecto de la tienda. Para tenerlos en otro:

```bash
node scripts/idiomas/genera-correos.mjs en   # escribe docs/correos/en/ y dice el asunto
```

## Por qué funcionan

Las dos apps mandan el correo con un destino `…/auth/confirm?next=…`. La plantilla
arma el enlace con `{{ .RedirectTo }}` (ese destino) y le agrega `token_hash` y `type`.
La ruta `/auth/confirm` de cada app valida el token en el servidor con
`verifyOtp`, abre la sesión y manda a la persona a `next`.

Si no instalas las plantillas, los correos por defecto de Supabase (en inglés)
también funcionan, pero solo en el mismo navegador donde se pidió el enlace.

## Antes de producción: SMTP propio

El servidor de correo que trae Supabase solo entrega a las direcciones del
equipo del proyecto y unos pocos correos por hora: tus clientes **no** recibirán
nada. Configura un SMTP propio (gratis) como explica el manual técnico,
sección *Correo*.
