<!-- fuente: docs/correos/README.md 075e1da64f21 -->
# 西班牙语邮件模板

[Español](../../correos/README.md) · [English](../../en/correos/README.md) · **简体中文** · [日本語](../../ja/correos/README.md) · [Português](../../pt-BR/correos/README.md) · [Deutsch](../../de/correos/README.md)

账号相关的邮件（确认注册、找回密码）由 Supabase 发送。这些模板把邮件内容换成西班牙语，并让链接在另一台设备上打开时也能用（比如在电脑上申请链接，在手机上打开）。

## 怎么安装

1. Supabase → *Authentication* → *Emails*（*Email Templates*）。
2. 在 **Confirm signup** 里粘贴 `confirmar-registro.html`，主题填 `Confirma tu cuenta`。
3. 在 **Reset password** 里粘贴 `recuperar-contrasena.html`，主题填 `Crea una contraseña nueva`。
4. Supabase → *Authentication* → *URL Configuration*：
   - **Site URL**：网店的地址（例如 `https://tu-tienda.mx`）。
   - **Redirect URLs**：添加 `https://tu-tienda.mx/**` 和 `https://panel.tu-tienda.mx/**`（开发环境再加上 `http://localhost:3000/**`、`http://localhost:3001/**`）。

如果跳过第 4 步，Supabase 会把跳转地址换成 *Site URL*，链接就坏了。

## 换成其他语言

Supabase 对所有人只用一套模板，所以邮件会用商店的默认语言发送。想换成其他语言：

```bash
node scripts/idiomas/genera-correos.mjs en   # 写入 docs/correos/en/ 并给出邮件主题
```

## 为什么能用

两个应用发邮件时，都带一个 `…/auth/confirm?next=…` 形式的跳转地址。模板用 `{{ .RedirectTo }}`（就是这个地址）拼出链接，再加上 `token_hash` 和 `type`。各应用的 `/auth/confirm` 路由在服务器上用 `verifyOtp` 校验 token，建立登录会话，再把人带到 `next`。

不安装这些模板的话，Supabase 默认的邮件（英文）也能用，但链接只能在申请时用的那个浏览器里打开。

## 上线之前：配置自己的 SMTP

Supabase 自带的邮件服务器只给项目团队成员的地址发信，而且每小时只能发几封：你的顾客什么都**收不到**。请按技术手册*邮件*一节的说明，配置自己的 SMTP（免费）。
