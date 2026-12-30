<!-- fuente: docs/correos/README.md 075e1da64f21 -->
# Modelos de e-mail em espanhol

[Español](../../correos/README.md) · [English](../../en/correos/README.md) · [简体中文](../../zh-CN/correos/README.md) · [日本語](../../ja/correos/README.md) · **Português** · [Deutsch](../../de/correos/README.md)

> As capturas de tela dos manuais mostram o aplicativo em espanhol. Se alguma frase
> soar estranha, abra uma issue com a correção.

O Supabase envia os e-mails da conta (confirmar o cadastro, recuperar a senha).
Estes modelos deixam os e-mails em espanhol e fazem o link funcionar mesmo que a
pessoa abra o e-mail em outro dispositivo (por exemplo, pediu o link no
computador e abre no celular).

## Como instalar

1. Supabase → *Authentication* → *Emails* (*Email Templates*).
2. Em **Confirm signup**, cole `confirmar-registro.html` e use como assunto
   `Confirma tu cuenta`.
3. Em **Reset password**, cole `recuperar-contrasena.html` e use como assunto
   `Crea una contraseña nueva`.
4. Supabase → *Authentication* → *URL Configuration*:
   - **Site URL**: o endereço da loja (por exemplo `https://tu-tienda.mx`).
   - **Redirect URLs**: acrescente `https://tu-tienda.mx/**` e `https://panel.tu-tienda.mx/**`
     (e `http://localhost:3000/**`, `http://localhost:3001/**` para desenvolvimento).

Sem o passo 4, o Supabase troca o destino pela *Site URL* e o link fica quebrado.

## Em outro idioma

O Supabase usa um único modelo para todo mundo, então os e-mails saem no idioma
padrão da loja. Para tê-los em outro:

```bash
node scripts/idiomas/genera-correos.mjs en   # grava em docs/correos/en/ e mostra o assunto
```

## Por que funcionam

Os dois aplicativos enviam o e-mail com um destino `…/auth/confirm?next=…`. O modelo
monta o link com `{{ .RedirectTo }}` (esse destino) e acrescenta `token_hash` e `type`.
A rota `/auth/confirm` de cada aplicativo valida o token no servidor com
`verifyOtp`, abre a sessão e leva a pessoa para `next`.

Se você não instalar os modelos, os e-mails padrão do Supabase (em inglês)
também funcionam, mas só no mesmo navegador em que o link foi pedido.

## Antes de ir para produção: SMTP próprio

O servidor de e-mail que vem com o Supabase só entrega para os endereços da
equipe do projeto, e poucos e-mails por hora: seus clientes **não** vão receber
nada. Configure um SMTP próprio (grátis) como explica o manual técnico,
seção *E-mail*.
