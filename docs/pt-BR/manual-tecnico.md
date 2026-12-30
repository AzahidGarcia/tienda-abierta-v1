<!-- fuente: docs/manual-tecnico.md 6f977760892b -->
# Manual técnico · Tienda Abierta

[Español](../manual-tecnico.md) · [English](../en/manual-tecnico.md) · [简体中文](../zh-CN/manual-tecnico.md) · [日本語](../ja/manual-tecnico.md) · **Português** · [Deutsch](../de/manual-tecnico.md)

> As capturas de tela mostram o aplicativo em espanhol. Se alguma frase soar
> estranha, abra uma issue com a correção.

Para quem instala, publica ou mantém a Tienda Abierta. Traz diagramas da
arquitetura e dos fluxos, e capturas reais da instalação guiada. As
seções 4, 5, 12 a 14 e 19 também servem para quem não programa; as demais partem do princípio de que
você sabe usar um terminal e Git, não que conhece este código. O uso diário (loja
e painel) está no [manual do usuário](manual-usuario.md).

**Índice**

1. [Como tudo se encaixa](#1-como-tudo-se-encaixa)
2. [A stack gratuita e seus limites](#2-a-stack-gratuita-e-seus-limites)
3. [Instalação local](#3-instalação-local)
4. [Instalação em produção, passo a passo](#4-instalação-em-produção-passo-a-passo)
5. [Variáveis de ambiente](#5-variáveis-de-ambiente)
6. [E-mail: confirmar a conta e recuperar a senha](#6-e-mail-confirmar-a-conta-e-recuperar-a-senha)
7. [Verificação em duas etapas](#7-verificação-em-duas-etapas)
8. [Backups e recuperação](#8-backups-e-recuperação)
9. [Mapa de dependências e `npm run impacto`](#9-mapa-de-dependências-e-npm-run-impacto)
10. [Testes e verificação automática](#10-testes-e-verificação-automática)
11. [Problemas comuns](#11-problemas-comuns)
12. [Nichos e personalização sem código](#12-nichos-e-personalização-sem-código)
13. [Modos de entrega](#13-modos-de-entrega)
14. [Pagamento online (opcional)](#14-pagamento-online-opcional)
15. [Capturas de tela dos manuais](#15-capturas-de-tela-dos-manuais)
16. [Glossário técnico](#16-glossário-técnico)
17. [Aparência: temas e tokens de design](#17-aparência-temas-e-tokens-de-design)
18. [Como pedir a uma IA que ajude você a editar ou adaptar a loja ao seu negócio](#18-como-pedir-a-uma-ia-que-ajude-você-a-editar-ou-adaptar-a-loja-ao-seu-negócio)
19. [Assistente de IA](#19-assistente-de-ia)
20. [Idiomas](#20-idiomas)
21. [Requisitos e dispositivos compatíveis](#requisitos-e-dispositivos-compatíveis-resumo)

### Caminho rápido: por onde começo?

```mermaid
flowchart TD
  A[Quero usar a Tienda Abierta] --> B{"Você sabe usar um terminal e Git?"}
  B -- Não --> C["Caminho sem programar (README)<br/>Supabase + hospedagem com botão"]
  C --> D["4.0 Colar instalacion-completa.sql no Supabase"]
  D --> E["4.3 Publicar loja e painel com o botão da hospedagem"]
  E --> F["4.0 Abrir /instalar e criar a primeira conta"]
  B -- Sim --> G{"Para testar ou para produção?"}
  G -- Testar --> H["3. Instalação local com Supabase CLI e Docker"]
  G -- Produção --> I["4.1 a 4.3 Instalação com a CLI"]
  F --> J["Depois: 12. Nicho · 13. Entrega · 6. E-mail · 14. Pagamento online"]
  I --> J
```

> [!WARNING]
> Nunca rode `supabase/seed.sql` em produção (ele cria contas de exemplo com uma
> senha conhecida) e nunca coloque a chave `service_role` no navegador nem em
> um repositório público.

---

## 1. Como tudo se encaixa

```mermaid
flowchart LR
  C["Clientes<br/>celular ou PC"] --> SF
  E["Equipe<br/>celular, tablet ou PC"] --> BO
  subgraph SF["storefront/ · Next.js 16 · :3000"]
    SF1["Catálogo, página do produto, carrinho"]
    SF2["checkout.ts<br/>recalcula preços, estoque e cupom"]
    SF3["/api/pagos-en-linea/aviso"]
    SF4["Minha conta"]
  end
  subgraph BO["backoffice/ · Next.js 16 · :3001"]
    BO1["proxy.ts<br/>só staff ativo"]
    BO2["Pedidos, estoque, produtos,<br/>cupons, conteúdo, configurações"]
    BO3["/instalar"]
  end
  SH["packages/shared<br/>dinheiro, cupons, status,<br/>entrega, nichos, assinaturas de pagamento"]
  SF -.-> SH
  BO -.-> SH
  subgraph SB["Supabase (um único projeto)"]
    DB[("Postgres + RLS<br/>cambiar_estado_pedido()")]
    AU[Auth: clientes e staff]
    ST[Storage: imagens]
  end
  SF --> SB
  BO --> SB
  PAY["Stripe ou Mercado Pago<br/>(opcional)"]
  SF2 -. "cria a cobrança" .-> PAY
  PAY -. "notificação assinada" .-> SF3
  BO2 -. "pedido novo" .-> SL["Slack (opcional)"]
```

**Um pedido, do começo ao fim:**

```mermaid
sequenceDiagram
  participant N as Navegador
  participant A as checkout.ts (servidor)
  participant D as Postgres
  participant L as Painel
  N->>A: Carrinho, dados, entrega, cupom, forma de pagamento
  A->>D: Lê preços, estoque, cupom e zonas (não confia no navegador)
  A->>D: Insere orders + order_items com a chave de serviço
  A-->>N: "Pedido recebido" ou a página do provedor de pagamento
  L->>D: cambiar_estado_pedido(id, 'confirmed')
  D->>D: Valida a transição e, com o trigger, dá baixa no estoque
  L->>D: preparing, ready, delivered (ou cancelled: o trigger devolve o estoque)
```

**Tabelas principais:**

```mermaid
erDiagram
  customers ||--o{ orders : "faz"
  customers ||--o{ addresses : "salva"
  addresses ||--o{ orders : "é entregue em"
  coupons ||--o{ orders : "dá desconto"
  orders ||--|{ order_items : "contém"
  product_variants ||--o{ order_items : "é vendida como"
  products ||--|{ product_variants : "tem"
  product_variants ||--|| inventory : "estoque"
  product_variants ||--o{ inventory_adjustments : "histórico"
  products ||--o{ bundle_items : "kit"
  products ||--o{ reviews : "avaliações"
  staff_profiles }o--|| AUTH_USERS : "é"
  customers }o--|| AUTH_USERS : "é"
```

Além dessas: `delivery_zones` (zonas de entrega), `app_config` (configurações como o
custo do envio), `cms_content` (textos da página inicial), `product_images`,
`notification_log` e as tabelas de assinaturas (desativadas).

- **Monorepo com npm workspaces**: um único `npm install` na raiz.
- **O checkout não confia no navegador.** `storefront/app/actions/checkout.ts`
  recalcula preços, estoque e cupom no servidor e cria o pedido com a
  chave de serviço.
- **Uma única autoridade para os status do pedido**: a função SQL
  `cambiar_estado_pedido()` (migração 004) valida cada transição. Um trigger
  dá baixa no estoque ao confirmar e devolve ao cancelar.
  `packages/shared/estados-pedido.ts` é a cópia para a interface, e um teste
  verifica se as duas são iguais.
- **Staff**: tabela `staff_profiles` (perfis `admin` e `staff`). `backoffice/proxy.ts`
  tira do painel quem não é staff ativo, e cada página e ação confere de novo
  com `requireStaff()` ou `requireAdmin()` (`backoffice/lib/auth.ts`).
- **Pagamento online opcional e desativado por padrão** (seção 14). Sem ele, o pedido
  fica *Pendente* e a loja cobra por fora. Com ele, o Stripe ou o Mercado Pago
  cobram e a notificação deles marca o pagamento; quem avança o status do pedido continua sendo a equipe.
- **Um mesmo código para vários negócios**: o nicho (`NEXT_PUBLIC_NICHO`) decide
  as categorias, os textos de exemplo e quais dados do produto são mostrados (seção 12).
- As assinaturas têm tabelas, mas estão desativadas
  (`features.subscriptions` em `packages/shared/site-config.ts`).

---

## 2. A stack gratuita e seus limites

Números consultados nas páginas oficiais em 18 de dezembro de 2026. Confira antes
de decidir: eles mudam sem aviso.

| Componente | Serviço | O que oferece de graça | O que é preciso saber |
|---|---|---|---|
| Banco, Auth e arquivos | Supabase Free | 500 MB de banco, 1 GB de arquivos, 5 GB de transferência, 50.000 usuários ativos por mês, 2 projetos ativos | **Sem backups automáticos** (seção 8). O projeto **é pausado depois de 1 semana sem atividade**. |
| E-mail da conta | SMTP próprio (Resend, Brevo ou Gmail) | Resend: 3.000 por mês e 100 por dia com domínio verificado. Brevo: 300 por dia. Gmail pessoal: até 500 por dia. | O e-mail do Supabase **não chega aos seus clientes** (seção 6). |
| Loja e painel | Vercel Hobby | Plano gratuito com limites mensais | Os termos (seção 4) limitam o Hobby a **uso pessoal ou não comercial** ([vercel.com/terms](https://vercel.com/terms)). Uma loja que vende é uso comercial: use o Vercel Pro ou outra hospedagem. |
| Loja e painel (alternativa) | Render Free | 750 horas por mês por espaço de trabalho | Entra em repouso depois de 15 minutos sem visitas e leva cerca de um minuto para voltar. O Render diz "Do not use them for production applications" (não use para aplicações em produção) ([render.com/docs/free](https://render.com/docs/free)). |
| Loja e painel (alternativa) | Netlify Free | 300 créditos por mês, limite fixo, sem recarga automática | A página descreve o plano como ideal para experimentos pequenos; nem a página de preços nem a de planos mencionam uso comercial ([preços](https://netlify.com/pricing), [planos](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/)). |
| Loja e painel (alternativa) | Cloudflare Workers Free (com OpenNext) | 100.000 requisições por dia | 10 ms de CPU por requisição: teste o checkout completo antes de migrar. |
| Avisos de pedido | Slack (webhook de entrada) | Incluído no Slack gratuito | Opcional. |
| Domínio | Qualquer registrador | — | Tem custo anual. Você precisa dele para que os e-mails cheguem bem. |

Sendo sincero: com a stack 100% gratuita, a loja funciona para testes e para
poucos pedidos, mas a hospedagem de uma loja que vende não cabe no plano gratuito
da Vercel, e o Render Free entra em repouso. É o item que hoje obriga a pagar ou a
escolher com cuidado. **Quem decide a hospedagem**: quem instala a loja; o
código não depende de nenhuma.

O pagamento online (seção 14) não tem mensalidade neste projeto: cada
provedor cobra a própria taxa por venda, que ele define e que muda com o tempo.

---

## 3. Instalação local

Requisitos: Node.js 20.9 ou superior, [Supabase CLI](https://supabase.com/docs/guides/cli) e Docker.

```bash
git clone <este-repo> && cd tienda-abierta-v1
supabase init && supabase start          # mostra a URL e as chaves locais
supabase db reset                        # migrações + dados de exemplo fictícios

npm install                              # UMA vez, na raiz
cp storefront/.env.example storefront/.env.local
cp backoffice/.env.example backoffice/.env.local   # cole a URL e as chaves nos dois
npm run dev:tienda                       # http://localhost:3000
npm run dev:panel                        # http://localhost:3001 (outro terminal)
```

Staff de exemplo: `admin@example.org` / `dev-password-123` (só local). Os
e-mails locais aparecem no Inbucket/Mailpit, no endereço que o `supabase start` mostra.

Os dados de exemplo (`seed.sql`) são de uma padaria que também vende mantimentos e bebidas: use `NEXT_PUBLIC_NICHO=alimentos`
nos dois `.env.local` para que as categorias e as páginas de produto fiquem de acordo.

---

## 4. Instalação em produção, passo a passo

Use **dois projetos do Supabase**: testes e produção.

### 4.0 Instalação guiada (sem terminal)

O caminho curto, sem CLI nem terminal (o mesmo do README):

1. Crie o projeto do Supabase.
2. *SQL Editor*: cole `supabase/instalacion-completa.sql` inteiro e clique em **Run**,
   uma única vez, em um projeto novo. Esse arquivo junta todas as migrações em
   ordem; ele é gerado de novo com `npm run sql:instalacion` e o CI confere se está atualizado.
3. Publique a loja e o painel (botões do README ou seção 4.3) com as variáveis
   da seção 5. No painel, adicione `CLAVE_INSTALACION`.
4. Abra `https://<tu-panel>/instalar`.

**Lista de verificação de `/instalar`**. Cada linha aparece com ✓ (pronto),
✗ (falta) ou ! (conferir). Só mostra sim ou não e NOMES de variáveis, nunca valores:

![Verificação de /instalar sobre um banco recém-criado](../img/instalacion/instalar-1-revision.png)

| Linha | O que verifica |
|---|---|
| Variáveis do Supabase | Se o painel tem `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY`. |
| Banco de dados | Se existem as tabelas e as colunas da migração 006. |
| Conta de administração | Se já há uma conta `admin` ativa em `staff_profiles`. |
| Chave de instalação | Se existe `CLAVE_INSTALACION` enquanto não há admin; depois, se você já a apagou. |
| Tipo de negócio | O nicho ativo (`NEXT_PUBLIC_NICHO`). |
| Modos de entrega | Os modos ativos e se faltam zonas de entrega. |
| Pagamento online | Pergunta à loja (`<NEXT_PUBLIC_SITE_URL>/api/pagos-en-linea/estado`) qual provedor ela tem e quais variáveis faltam. |
| E-mail (SMTP) | Lembrete: não dá para verificar daqui (seção 6). |
| Aviso de privacidade | Se ainda é o modelo. |

**Primeira conta**: enquanto não existir nenhum admin, `/instalar` mostra um
formulário (chave de instalação, nome, e-mail e senha de 12 caracteres ou
mais). Só funciona se `CLAVE_INSTALACION` existir no painel e a chave digitada
for igual; são permitidas 5 tentativas por IP a cada 15 minutos. Ele cria o usuário já
confirmado no Supabase Auth e a linha dele em `staff_profiles` com o perfil `admin`.
Quando já há um admin, o formulário some: sem sessão, a página só diz
que o sistema está instalado; com sessão de admin, mostra a lista completa.

| Formulário da primeira conta | Resultado |
|---|---|
| ![Formulário da primeira conta](../img/instalacion/instalar-2-formulario.png) | ![Conta de administração criada](../img/instalacion/instalar-3-listo.png) |

> [!IMPORTANT]
> Depois de criar a conta, apague `CLAVE_INSTALACION` da hospedagem do painel e
> publique de novo. `/instalar` lembra você disso com um **!** enquanto ela existir.

### 4.1 Supabase

1. Crie o projeto em [supabase.com](https://supabase.com) e guarde a senha
   do banco em um gerenciador de senhas.
2. Aplique as migrações, com a CLI:
   ```bash
   supabase login
   supabase link --project-ref <ID-del-proyecto>
   supabase db push
   ```
   ou sem terminal, colando `supabase/instalacion-completa.sql` no *SQL Editor*
   (seção 4.0). **Não rode `seed.sql` em produção.**
3. *Authentication → URL Configuration*:
   - **Site URL**: `https://tu-tienda.mx`
   - **Redirect URLs**: `https://tu-tienda.mx/**` e `https://panel.tu-tienda.mx/**`
4. *Authentication*: ative **Confirm email** e **Secure password change** no
   provedor Email. Deixe o cadastro permitido (os clientes criam a própria conta).
5. Configure o e-mail (seção 6) e instale os modelos de `docs/correos/`.
6. *Project Settings → API*: copie a URL, a chave `anon` e a `service_role`.

### 4.2 Primeira conta do painel

O mais fácil é `/instalar` (seção 4.0). Manualmente, pelo Supabase:

1. *Authentication → Users → Add user*: e-mail e senha, com **Auto Confirm User**.
2. Com o `UID` da conta, no *SQL Editor*:
   ```sql
   INSERT INTO public.staff_profiles (id, full_name, role, is_active)
   VALUES ('<UID>', 'Nombre Apellido', 'admin', true);
   ```
3. Para mais pessoas da equipe, repita com `role = 'staff'` (ou `'admin'` se
   elas precisarem ver *Configurações*). Para tirar o acesso: `is_active = false`.

### 4.3 Loja e painel

Dois projetos na hospedagem, os dois apontando para o mesmo Supabase:

| Projeto | Root Directory | Domínio sugerido |
|---|---|---|
| Loja | `storefront/` | `tu-tienda.mx` |
| Painel | `backoffice/` | `panel.tu-tienda.mx` |

Na Vercel, deixe ativado *Include files outside the root directory* (já vem assim por
padrão): os dois aplicativos importam `packages/shared`. Configure as variáveis da
seção 5 em cada projeto.

**Render**: `render.yaml` (Blueprint) cria os dois serviços web com
`npm ci && npm run build -w storefront` / `-w backoffice` e
`npm run start -w storefront` / `-w backoffice`. O botão do README usa esse arquivo e
pede cada variável secreta na hora de criar.

**Netlify**: `netlify.toml` não serve de forma simples para dois aplicativos em um mesmo
repositório, por isso não está incluído. Crie dois sites a partir do mesmo repositório:
um com *Base directory* `storefront` e outro com `backoffice`, e as variáveis
da seção 5 em cada um.

As variáveis `NEXT_PUBLIC_*` são copiadas para o código na compilação: sempre que
mudar uma, publique de novo.

### 4.4 Antes de abrir

- Preencha `NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO` e
  `NEXT_PUBLIC_CORREO_PRIVACIDAD`, e **peça a um advogado que revise** o aviso de
  privacidade: é um modelo, e a própria página diz isso enquanto não tiver seus dados.
- Se você usa o modo `zonas`, cadastre as zonas de entrega em *Configurações*.
- Abra `/instalar` com sua sessão de admin e confira se não sobrou nenhum ✗.
- Faça uma compra de teste, avance até *Entregue* e confira o estoque.
- Crie uma conta de cliente com um e-mail real: o e-mail de confirmação deve
  chegar em espanhol e o link deve abrir *Minha conta*.

---

## 5. Variáveis de ambiente

Cada `.env.example` (loja e painel) explica linha por linha de onde sai cada
valor. Resumo:

| Variável | Loja | Painel | Para quê | É secreta? |
|---|:-:|:-:|---|---|
| **Obrigatório** | | | | |
| `NEXT_PUBLIC_SUPABASE_URL` | ✓ | ✓ | URL do projeto | Não |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✓ | ✓ | Chave pública; a RLS protege os dados | Não |
| `SUPABASE_SERVICE_ROLE_KEY` | ✓ | ✓ | Ignora a RLS. Loja: criar pedidos e validar cupons. Painel: depois de `requireStaff()` e em `/instalar` | **Sim** |
| `CLAVE_INSTALACION` | | ✓ | Criar a primeira conta admin em `/instalar`. Apague depois | **Sim** |
| **Marca e nicho** (os mesmos valores nos dois aplicativos) | | | | |
| `NEXT_PUBLIC_NICHO` | ✓ | ✓ | `generico` (padrão), `alimentos`, `ropa`, `artesanias`, `abarrotes`, `belleza` | Não |
| `NEXT_PUBLIC_NOMBRE_NEGOCIO` | ✓ | ✓ | Nome da loja | Não |
| `NEXT_PUBLIC_ESLOGAN` | ✓ | | Frase abaixo do nome (vazio = a do nicho) | Não |
| `NEXT_PUBLIC_CIUDAD` | ✓ | | Cidade do rodapé | Não |
| `NEXT_PUBLIC_CORREO_CONTACTO` | ✓ | | E-mail público | Não |
| `NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO`, `NEXT_PUBLIC_CORREO_PRIVACIDAD` | ✓ | ✓ | Aviso de privacidade (o painel só confere se já foi preenchido) | Não |
| **Entrega** | | | | |
| `NEXT_PUBLIC_ENTREGA` | ✓ | ✓ | Modos ativos separados por vírgula: `zonas,recoger,envio` (vazio = os do nicho) | Não |
| `NEXT_PUBLIC_DIRECCION_TIENDA` | ✓ | | Endereço para "Retirar na loja" | Não |
| `NEXT_PUBLIC_COSTO_ENVIO` | ✓ | | Custo do envio nacional em pesos (o painel pode mudar e tem prioridade) | Não |
| **Pagamento online** (seção 14) | | | | |
| `PAGOS_EN_LINEA` | ✓ | | `desactivado` (padrão), `stripe` ou `mercadopago` | Não |
| `NEXT_PUBLIC_SITE_URL` | ✓ | ✓ | URL pública da LOJA. Na loja: páginas de retorno e notificação. No painel: conferir o pagamento a partir de `/instalar` | Não |
| `PAGOS_MONEDA` | ✓ | | Moeda da cobrança (MXN por padrão) | Não |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | ✓ | | Stripe | **Sim** |
| `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET` | ✓ | | Mercado Pago (o segredo do webhook é opcional, mas recomendado) | **Sim** |
| **Opcional** | | | | |
| `SLACK_WEBHOOK_URL` | ✓ | ✓ | Aviso de pedidos no Slack. Vazio = não é enviado | **Sim** |
| `NEXT_PUBLIC_APP_URL` | | ✓ | URL pública do painel | Não |
| **Assistente de IA** (seção 19, opcional) | | | | |
| `ASISTENTE_PROVEEDOR` | | ✓ | `desactivado` (padrão), `openai`, `anthropic`, `gemini` ou `demo` | Não |
| `ASISTENTE_MODELO` | | ✓ | Nome do modelo (obrigatório, exceto com `demo`) | Não |
| `ASISTENTE_LLAVE` | | ✓ | Chave do provedor (obrigatória com `anthropic` e `gemini`; os modelos locais não usam) | **Sim** |
| `ASISTENTE_URL` | | ✓ | Endereço base da API (vazio = o do provedor; para APIs compatíveis e modelos locais) | Não |
| `ASISTENTE_MAX_TOKENS` | | ✓ | Tamanho máximo de cada resposta (vazio = 800) | Não |

Nunca coloque uma chave secreta com o prefixo `NEXT_PUBLIC_`: tudo o que leva esse prefixo
vai parar no navegador. E lembre: as `NEXT_PUBLIC_*` são copiadas na compilação,
então depois de mudá-las é preciso publicar de novo.

---

## 6. E-mail: confirmar a conta e recuperar a senha

**Resposta curta: as duas funções estão implementadas e funcionam no plano
gratuito, mas só depois de conectar um servidor de e-mail (SMTP) próprio, que
também pode ser gratuito.**

### Por que é necessário

O e-mail que vem com o Supabase, segundo a documentação dele, **não é para produção**:
só entrega para endereços de membros da equipe do projeto no Supabase
e permite 2 e-mails por hora. Um cliente que se cadastra nunca receberia a
confirmação e não conseguiria entrar. Com SMTP próprio configurado no painel, o
limite sobe para 30 e-mails por hora (ajustável em *Authentication → Rate Limits*).

### Opções gratuitas

| Opção | Limite grátis | Você precisa de |
|---|---|---|
| Resend | 3.000 por mês, 100 por dia | Domínio próprio verificado (registros DNS) |
| Brevo | 300 por dia | Verificar o remetente; com domínio próprio a entrega é melhor |
| Gmail | 500 por dia (conta pessoal) | Verificação em duas etapas no Google e uma senha de app. Para começar; o melhor para uma loja é usar o próprio domínio. |

Para uma loja com muitos cadastros por dia, 100 e-mails diários (Resend) podem
ser pouco em uma campanha: o Brevo dá mais margem de graça.

### Como configurar (exemplo com o Resend)

1. Crie a conta, adicione seu domínio e crie os registros DNS que ele pede.
2. Crie uma API key.
3. Supabase → *Authentication → Emails → SMTP Settings*: host `smtp.resend.com`,
   porta `465`, usuário `resend`, senha: a API key. Remetente
   `no-responder@tu-tienda.mx`.
4. Instale os modelos de `docs/correos/` (veja o README deles).

### Como funciona no código

| Passo | Arquivo |
|---|---|
| Cadastro com `signUp` (nome nos metadados, destino `/auth/confirm?next=/account`) | `storefront/components/account/storefront-login-form.tsx` |
| Pedir a recuperação (`resetPasswordForEmail`) | `storefront/components/account/recuperar-form.tsx`, `backoffice/components/auth/recuperar-form.tsx` |
| Validar o link: `token_hash` com `verifyOtp` (qualquer dispositivo) ou `code` (mesmo navegador) | `storefront/app/auth/confirm/route.ts`, `backoffice/app/auth/confirm/route.ts` |
| Criar a linha de `customers` ao confirmar | `storefront/lib/cliente.ts` |
| Definir a senha nova | `/account/nueva-contrasena` e `/login/nueva-contrasena` |
| Regras compartilhadas (destino seguro, tamanho mínimo) | `packages/shared/rutas.ts` |

`/auth/callback` continua existindo como alias de `/auth/confirm` para e-mails antigos.

---

## 7. Verificação em duas etapas

O Supabase inclui TOTP (código de um app autenticador) de graça em todos os planos.
**A Tienda Abierta ainda não usa.** Para o painel vale a pena: quem entra ali
vê dados de clientes e muda pedidos. O Consultorio Abierto já tem isso implementado
(`lib/mfa.ts`, `/seguridad`, `/verificar-2fa` e a migração 047); o mesmo
padrão se aplica aqui sobre `staff_profiles`. Para clientes não é recomendado: cria
atrito à compra.

---

## 8. Backups e recuperação

O plano gratuito do Supabase **não inclui backups automáticos**. O procedimento
completo (backup, criptografia, teste de restauração, incidentes e retenção de
dados) está em [OPERACION.md](OPERACION.md).

```bash
pg_dump "$DB_URL" --schema=public --data-only -Fc -f "respaldo_datos_$(date +%F).dump"
```

As imagens do Storage são copiadas à parte.

---

## 9. Mapa de dependências e `npm run impacto`

- **`docs/MAPA.md`** é gerado automaticamente: para cada módulo central (lista em
  `scripts/mapa/config.json`), mostra cada função exportada, quantas vezes é usada
  e qual arquivo e função a chama (Página, API, Ação, Componente, Módulo ou Infra).
  No fim, lista as funções SQL, seus triggers e políticas, e o que chama o quê.
- **`npm run impacto -- <función>`** segue a cadeia completa para cima e lista
  as telas e APIs que é preciso testar de novo.

```bash
npm install                      # o mapa usa o TypeScript do projeto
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

Fluxo para mudar uma regra:

1. `npm run impacto -- <función>` e anote o que testar.
2. Faça a mudança e teste essas telas.
3. Rode `npm run mapa` e inclua `docs/MAPA.md` no mesmo commit.

O CI roda `npm run mapa:check` e falha se o mapa ficou desatualizado. Um módulo central
novo é adicionado em `scripts/mapa/config.json`.

---

## 10. Testes e verificação automática

| O quê | Como |
|---|---|
| Regras compartilhadas (dinheiro, cupons, status, rotas, nichos, entrega, assinaturas de pagamento, assistente de IA) | `npm test` |
| Tipos | `npm run type-check` |
| Lint | `npm run lint` |
| Permissões (RLS) | `psql "$DB_URL" -f supabase/tests/rls_test.sql` |
| A última unidade (100 pedidos ao mesmo tempo) | `bash supabase/tests/ultima_pieza.sh` em um banco de teste com `max_connections` de 150 ou mais |
| Mapa atualizado | `npm run mapa:check` |
| Arquivo de instalação atualizado | `npm run sql:instalacion:check` |
| De ponta a ponta em navegadores reais (Playwright) | `e2e/README.md` |

O CI (`.github/workflows/ci.yml`) roda tudo a cada push, mais as migrações e a
RLS sobre um Postgres limpo (`supabase/tests/supabase-shim.sql` imita o mínimo
do Supabase) e a instalação completa em um segundo banco, colada em uma única
requisição, como faz o SQL Editor.

```mermaid
flowchart LR
  P[push ou pull request] --> A["apps<br/>type-check, lint, test,<br/>mapa:check, sql:instalacion:check, build"]
  P --> D["db<br/>migrações + RLS<br/>+ instalação completa"]
  P --> E["e2e<br/>Supabase local, loja e painel,<br/>6 navegadores e telas"]
  A --> V{Tudo verde?}
  D --> V
  E --> V
  V -- Sim --> M[Pode entrar na main]
  V -- Não --> X[Corrija na branch]
```

---

## 11. Problemas comuns

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| O cliente se cadastra e a confirmação nunca chega | Sem SMTP próprio | Seção 6 |
| "Email address not authorized" | Sem SMTP próprio | Seção 6 |
| O link do e-mail cai na página inicial | Falta o endereço em *Redirect URLs* | Seção 4.1, passo 3 |
| "O link do e-mail não é válido ou já expirou" | Já foi usado ou expirou | Pedir outro |
| "Sua conta não tem acesso ao painel" | Não está em `staff_profiles` ou está inativa | Seção 4.2 |
| "Desculpe, ainda não entregamos nessa zona" | Zona sem cadastro | *Configurações → Zonas de entrega* |
| Um pedido não avança de status | A transição não é permitida ou não há estoque | Leia a mensagem; a tabela fica em `cambiar_estado_pedido()` |
| O CI falha em `mapa:check` | Você mudou uma regra sem gerar o mapa de novo | `npm run mapa` |
| O CI falha em `sql:instalacion:check` | Você adicionou uma migração sem gerar o arquivo de novo | `npm run sql:instalacion` |
| Mudei uma variável `NEXT_PUBLIC_*` e nada mudou na tela | Elas são copiadas na compilação | Publique de novo |
| O painel mostra categorias diferentes das da loja | `NEXT_PUBLIC_NICHO` diferente em cada aplicativo | Coloque o mesmo valor nos dois e publique de novo |
| "Pagar online agora" não aparece | Falta uma variável do pagamento | Log da loja (`[pagos] ... faltan: ...`) ou `/instalar` |
| O pagamento foi feito, mas o pedido continua com o pagamento "Pendente" | A notificação não chegou ou a assinatura não confere | Seção 14.5 |
| `/instalar` diz "O sistema já está instalado" | Já há um admin | Entre com essa conta para ver a lista |

---

## 12. Nichos e personalização sem código

Um único código serve para negócios diferentes. `NEXT_PUBLIC_NICHO` (na loja e no
painel, com o mesmo valor) escolhe um *preset* de `packages/shared/nichos.ts`:

| Nicho | Para que tipo de negócio | Variação | Seções da página do produto | Entrega sugerida |
|---|---|---|---|---|
| `generico` (padrão) | Qualquer comércio | Apresentação | Advertências | retirada, zonas |
| `alimentos` | Padaria, despensa, bebidas, comida caseira (os dados de exemplo) | Apresentação | Ingredientes, tabela nutricional, selos, conteúdo líquido, advertências | zonas, retirada |
| `ropa` | Roupas e acessórios | Tamanho | Advertências | envio, retirada |
| `artesanias` | Artesanato e presentes | Modelo | Advertências | envio, retirada |
| `abarrotes` | Mercadinho de bairro | Apresentação | Ingredientes, tabela nutricional, selos, conteúdo líquido, advertências | zonas, retirada |
| `belleza` | Beleza e cuidados pessoais | Apresentação | Ingredientes, selos, conteúdo líquido, advertências | envio, retirada |

Cada preset define: slogan e descrição de exemplo, categorias (nome e cor),
como a variação se chama, os rótulos dos tipos de produto, quais seções
da página do produto aparecem, o texto de cada selo e os modos de entrega sugeridos.
A descrição e *Modo de uso e cuidados* não dependem do preset: a página do produto mostra
as duas em todos os nichos, se o produto tiver esses dados.

**Prioridade** (documentada em `packages/shared/site-config.ts`): vale a variável
`NEXT_PUBLIC_*` se ela tiver algo escrito; se não, o preset do nicho; se não, o valor
padrão do arquivo.

**O que se muda sem código**:

| Quero mudar... | Onde |
|---|---|
| Nome, slogan, cidade, e-mail, dados legais | Variáveis `NEXT_PUBLIC_*` (seção 5) e publicar de novo |
| Tipo de negócio (categorias, páginas de produto) | `NEXT_PUBLIC_NICHO` |
| Textos e imagem da página inicial, "Sobre nós" | Painel → *Conteúdo* |
| Produtos, preços, estoque, cupons | Painel |
| Zonas de entrega e custo do envio | Painel → *Configurações* |
| Cores, fontes, cantos, produtos por linha, ordem da página inicial | Painel → *Aparência* (seção [17](#17-aparência-temas-e-tokens-de-design)) |

**Tipos de produto**: o banco tem `simple` (normal, migração 006), `juice`
(bebida), `shot` (mantido por compatibilidade; nenhum nicho oferece) e
`bundle` (kit). Cada nicho decide quais
oferece e como se chamam; um produto antigo com outro tipo continua aparecendo.

**Dados que um nicho não usa**: ficam ocultos na loja e no painel, mas não são
apagados do banco. Se você mudar de nicho, eles reaparecem.

**Adicionar um nicho**: copie um preset em `nichos.ts`, mude o nome e os textos e
adicione-o a `NOMBRES_NICHO`. Rode `npm test` (confere se o preset está completo).

---

## 13. Modos de entrega

`NEXT_PUBLIC_ENTREGA` (por exemplo `zonas,recoger`) liga os modos; vazio =
os do nicho. A regra fica em `packages/shared/entrega.ts` e o checkout do
servidor a aplica de novo: o navegador só propõe.

| Modo | O que pede ao cliente | Custo | O que a loja configura |
|---|---|---|---|
| `zonas` | Endereço e uma zona da lista | Sem custo | Zonas em Painel → *Configurações* |
| `recoger` | Nenhum endereço | Sem custo | `NEXT_PUBLIC_DIRECCION_TIENDA` (o cliente vê) |
| `envio` | Endereço completo com cidade e estado; qualquer código postal mexicano válido | Custo fixo | Painel → *Configurações* (tem prioridade) ou `NEXT_PUBLIC_COSTO_ENVIO` em pesos |

O pedido guarda `delivery_mode` e `shipping_cents`; `total_cents` já inclui o
frete. O cupom dá desconto só nos produtos, não no frete. Os pedidos anteriores
à migração 006 ficam como `zonas` com frete 0.

---

## 14. Pagamento online (opcional)

Desativado por padrão. Quando está desativado ou falta algo, a loja funciona como
sempre ("Vamos entrar em contato para o pagamento") e o motivo fica no log da loja
(só nomes de variáveis).

### 14.1 Como funciona

1. O cliente escolhe **Pagar online agora**. O servidor cria o pedido
   (`payment_method` = `stripe` ou `mercadopago`, `payment_status` = `pending`),
   cria a cobrança com referência = id do pedido e o leva à página do provedor.
2. Se não for possível criar a cobrança, o pedido **não se perde**: fica pendente e o
   cliente vê que a loja vai entrar em contato.
3. O provedor notifica `/api/pagos-en-linea/aviso`. A loja verifica a assinatura
   (400 se não for válida), busca o pedido, compara o valor com `total_cents` (se
   não for igual, não marca como pago e registra um ALERTA no log) e marca
   `payment_status` como `paid` ou `failed`. Se a mesma notificação chegar duas vezes,
   nada muda.
4. A notificação **não muda o status do pedido**: a equipe confirma no painel,
   onde vê "Pago" e o provedor.
5. O cliente volta para `/pago/gracias` ou `/pago/cancelado`. Chegar a essas
   páginas não prova nada: só a notificação assinada marca o pagamento.

```mermaid
sequenceDiagram
  actor C as Cliente
  participant T as Loja (servidor)
  participant P as Stripe ou Mercado Pago
  participant D as Postgres
  C->>T: Enviar pedido com "Pagar online agora"
  T->>D: orders: status pending, payment_status pending
  T->>P: Criar cobrança (referência = id do pedido, valor = total_cents)
  P-->>C: Página de pagamento do provedor
  C->>P: Paga
  P->>T: POST /api/pagos-en-linea/aviso (assinado)
  T->>T: Verifica a assinatura (400 se não for válida)
  T->>D: Compara o valor com total_cents
  alt é igual
    T->>D: payment_status = paid
  else não é igual
    T->>T: ALERTA no log, não marca como pago
  end
  P-->>C: Volta para /pago/gracias ou /pago/cancelado
```

Código: `storefront/lib/pagos-en-linea/` (interface `ProveedorPago` em `tipos.ts`,
um adaptador por provedor, só `fetch` e `node:crypto`) e
`packages/shared/firmas-pago.ts` (verificação de assinaturas, com testes).

### 14.2 Stripe

1. Crie sua conta em [stripe.com](https://stripe.com). Comece no **modo de teste**
   (sandbox): as chaves começam com `sk_test_`.
2. *Developers → API keys*: copie a **Secret key** em `STRIPE_SECRET_KEY`.
3. *Workbench → Webhooks → Create an event destination*: escolha **Your account**,
   formato de payload **Snapshot** (a loja lê o objeto completo; não escolha
   "Thin") e os eventos `checkout.session.completed`,
   `checkout.session.async_payment_succeeded` e `checkout.session.async_payment_failed`.
   Destino: *Webhook endpoint* com a URL `https://<tu-tienda>/api/pagos-en-linea/aviso`.
4. Copie o **Signing secret** (`whsec_...`) em `STRIPE_WEBHOOK_SECRET`.
5. Na loja: `PAGOS_EN_LINEA=stripe` e `NEXT_PUBLIC_SITE_URL=https://<tu-tienda>`.
   Publique de novo.

Fontes: [docs.stripe.com/webhooks](https://docs.stripe.com/webhooks) e
[criar uma Checkout Session](https://docs.stripe.com/api/checkout/sessions/create).

### 14.3 Mercado Pago

1. Em *Suas integrações*, no Mercado Pago Developers, crie uma aplicação do
   Checkout Pro.
2. *Credenciais de teste*: copie o **Access Token** em `MERCADOPAGO_ACCESS_TOKEN`.
3. *Webhooks*: URL `https://<tu-tienda>/api/pagos-en-linea/aviso`, evento **Pagamentos**.
   Copie a **assinatura secreta** em `MERCADOPAGO_WEBHOOK_SECRET` (opcional, recomendada:
   sem ela qualquer um pode chamar a URL, embora a loja sempre confirme o
   pagamento perguntando ao Mercado Pago com o seu token).
4. Na loja: `PAGOS_EN_LINEA=mercadopago` e `NEXT_PUBLIC_SITE_URL`. Publique de novo.

O Mercado Pago só aceita URLs `https`: em ambiente local (`http://localhost`) não haverá
retorno automático nem notificação; teste na sua hospedagem. As notificações antigas do tipo
IPN (`?topic=...`) são ignoradas.

Fontes: [criar preferência](https://www.mercadopago.com.br/developers/es/reference/online-payments/checkout-pro-preferences/create-preference/post),
[consultar pagamento](https://www.mercadopago.com.mx/developers/es/reference/payments/_payments_id/get),
[notificações](https://www.mercadopago.com.br/developers/es/docs/checkout-pro/payment-notifications) e
[assinatura x-signature](https://www.mercadopago.com.mx/developers/en/docs/checkout-api-orders/optional-notifications).

### 14.4 Modo de teste e modo real

- Com chaves de teste não há movimentação de dinheiro: use os cartões de teste de cada provedor.
- Para cobrar de verdade, troque **as duas chaves** (a secreta e a do webhook) pelas
  de produção e publique de novo. No Stripe, o destino do webhook de
  produção é outro e tem outro segredo.
- **Taxas**: cada provedor define as suas, e elas mudam; confira no site deles. Este
  projeto não cobra nada por venda.
- **Moeda**: `PAGOS_MONEDA` (MXN por padrão) deve ser uma que a sua conta aceite.
- **Hospedagem**: quem instala decide. A notificação precisa que a loja esteja
  publicada com `https` e ativa (no Render Free, a primeira notificação pode demorar
  enquanto o serviço volta do repouso; o provedor tenta de novo).

### 14.5 Se algo não bate

| Sintoma | O que conferir |
|---|---|
| "Pagar online agora" não aparece | `/instalar` ou o log da loja: `[pagos] ... faltan: ...` |
| O cliente pagou e continua "Pendente" | No provedor, o histórico do webhook: URL correta, resposta 200. Um 400 = segredo errado. |
| ALERTA de valor no log | O valor cobrado não bate com o total: confira a cobrança no provedor antes de entregar. |
| Pagamento "Falhou" | O provedor recusou a cobrança; o pedido continua pendente para ser cobrado por fora. |

---

## 15. Capturas de tela dos manuais

As imagens de `docs/img/` são capturas reais feitas com o Playwright sobre um
banco local com dados inventados (`supabase/seed.sql` mais
`scripts/manuales/datos-demo.sql`, que adiciona nomes de exemplo, pedidos em cada
status e um custo de envio). Para gerá-las de novo depois de mudar telas:

1. Suba o Supabase local, a loja e o painel como em `e2e/README.md`, com
   `NEXT_PUBLIC_NICHO=alimentos`, `NEXT_PUBLIC_ENTREGA=zonas,recoger,envio`,
   `PAGOS_EN_LINEA=stripe` (chaves falsas), uma `NEXT_PUBLIC_DIRECCION_TIENDA` de exemplo
   e, no painel, `ASISTENTE_PROVEEDOR=demo` (a captura do assistente sai em modo demo).
2. `supabase db reset` (banco vazio, sem seed).
3. `cd e2e && npx playwright test -c playwright.capturas.config.ts --project=instalacion`
4. Carregue os dados: `psql "$DB_URL" -f supabase/seed.sql -f scripts/manuales/datos-demo.sql`
5. `npx playwright test -c playwright.capturas.config.ts --project=escritorio --project=celular`
   (precisa de `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` locais).
6. Reduza o peso das imagens: `python3 scripts/manuales/optimizar-imagenes.py docs/img` (precisa do Pillow).

| Pasta | Conteúdo |
|---|---|
| `docs/img/escritorio/` | Loja e painel em 1280×800 (as de página inteira, mais altas). |
| `docs/img/celular/` | Loja e painel no iPhone 13 (390×844). |
| `docs/img/instalacion/` | O assistente `/instalar` sobre um banco vazio. |

---

## 16. Glossário técnico

| Termo | Significado |
|---|---|
| App Router | Forma de organizar as rotas do Next.js em `app/` de cada aplicativo. |
| CI | Verificação automática no GitHub Actions a cada mudança. |
| Monorepo / workspaces | Um único repositório com vários aplicativos (`storefront`, `backoffice`) e um pacote compartilhado; `npm install` uma vez na raiz. |
| Migração | Arquivo SQL numerado que muda o banco; elas são aplicadas em ordem. |
| `instalacion-completa.sql` | Todas as migrações juntas, para colar uma vez no SQL Editor. |
| `proxy.ts` | Código do painel que roda antes de cada página e tira quem não é staff ativo. |
| RLS | *Row Level Security*: regras do Postgres que decidem quais linhas cada conta vê. |
| `service_role` | Chave secreta do Supabase que ignora a RLS; só no servidor. |
| Server Action | Função do servidor chamada por um formulário (por exemplo, `checkout.ts`). |
| Trigger | Código do Postgres que roda sozinho quando uma linha muda (aqui: o estoque, quando muda o status do pedido). |
| Webhook / notificação | Chamada que o Stripe ou o Mercado Pago faz à loja quando um pagamento muda. |
| `NEXT_PUBLIC_*` | Variáveis copiadas para o código na compilação; mudá-las exige publicar de novo. |
| Token de design | Variável CSS com um valor da marca (`--color-accent`, `--radio`…). Todas as telas usam a variável em vez de uma cor fixa. |
| Provedor de IA | Serviço que responde às perguntas do assistente do painel (OpenAI, Claude, Gemini ou um modelo próprio). É escolhido com `ASISTENTE_PROVEEDOR`. |
| *Prompt injection* | Texto escrito para que um modelo de IA ignore suas regras. Veja 19.6. |

---

## 17. Aparência: temas e tokens de design

Há duas formas de mudar a aparência, e as duas usam a mesma base: o editor do painel
(sem programar) e alguns poucos arquivos (com código). A loja e o painel leem a
mesma configuração.

```mermaid
flowchart LR
  E["Painel → Aparência<br/>(admin)"] -->|guardarApariencia| N[normalizarApariencia<br/>valida cores e opções]
  N --> DB[("app_config<br/>chave 'apariencia'")]
  DB -->|"leitura pública (anon),<br/>cópia de 10 s"| L["lib/apariencia.ts<br/>(loja e painel)"]
  L --> R["app/layout.tsx<br/>&lt;style&gt; :root{--color-*}"]
  R --> T["Classes do Tailwind<br/>bg-brand-accent · text-brand-ink · font-display · rounded-tema"]
  C["packages/shared/apariencia.ts<br/>TEMAS · FUENTES · SECCIONES_PORTADA"] --> N
  C --> E
  G["globals.css<br/>valores padrão (Linho)"] --> T
```

| Arquivo | O que há nele | Quando mexer |
|---|---|---|
| `packages/shared/apariencia.ts` | Temas, fontes, seções da página inicial, validação (`normalizarApariencia`), contraste e `variablesApariencia` | Adicionar ou mudar um tema, uma fonte ou uma seção |
| `storefront/app/globals.css`, `backoffice/app/globals.css` | Tokens com os valores do tema padrão | Mudar o tema padrão sem o painel |
| `storefront/tailwind.config.ts`, `backoffice/tailwind.config.ts` | Ligam os tokens às classes (`brand.accent`, `font-display`, `rounded-tema`) | Adicionar um token |
| `storefront/lib/fuentes.ts`, `backoffice/lib/fuentes.ts` | Fontes do Google com `next/font` (`preload: false`) | Adicionar uma fonte |
| `storefront/lib/apariencia.ts`, `backoffice/lib/apariencia.ts` | `leerApariencia()`: lê a configuração com a chave pública e a guarda por 10 s | Raramente |
| `backoffice/app/actions/apariencia.ts` | Salva (só admin) e atualiza as páginas | Raramente |
| `backoffice/components/apariencia/editor-apariencia.tsx` | A tela do editor e a prévia | Mudar o editor |
| `supabase/migrations/007_apariencia.sql` | Adiciona `apariencia` às chaves de `app_config` que o público pode ler | Não é preciso |

**Tokens.** As telas usam classes que leem variáveis CSS, nunca cores fixas:

| Token | Classe do Tailwind | Uso |
|---|---|---|
| `--color-accent` | `bg-brand-accent`, `text-brand-accent` (no painel também `bg-primary`) | Botões, links, detalhes |
| `--color-ink`, `--color-subtle` | `text-brand-ink`, `text-brand-subtle` | Texto principal e secundário |
| `--color-fondo`, `--color-muted` | `bg-brand-fondo`, `border-brand-muted` | Fundo da página, bordas e fundos suaves |
| `--fuente-titulos`, `--fuente-texto` | `font-display`, `font-sans` | Tipografia |
| `--titulos-transform`, `--titulos-espaciado` | (em `.font-display`) | Títulos em maiúsculas |
| `--radio` | `rounded-tema` | Cantos de botões, cartões e fotos |

As cores são guardadas como `"R G B"` (por exemplo `180 83 42`) para que o Tailwind
possa aplicar opacidade: `bg-brand-accent/10`.

### Adicionar um tema

1. Em `packages/shared/apariencia.ts`, copie um objeto de `TEMAS` e mude `id`,
   `nombre`, `descripcion`, cores, fontes, cantos e colunas.
2. Rode `npm test`: o teste de contraste confere o texto sobre o fundo e o
   texto branco dos botões sobre a cor de destaque (4,5:1).
3. O tema aparece automaticamente no editor.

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

### Adicionar uma fonte

1. Em `storefront/lib/fuentes.ts` **e** `backoffice/lib/fuentes.ts`, importe a fonte de
   `next/font/google` com `preload: false` e uma `variable` nova. O `next/font`
   exige as opções escritas literalmente em cada chamada.
2. Adicione-a a `clasesFuentes` nos dois arquivos.
3. Registre-a em `FUENTES` de `packages/shared/apariencia.ts` com a mesma variável.

### Adicionar uma seção à página inicial

1. Adicione-a a `SECCIONES_PORTADA` em `packages/shared/apariencia.ts`.
2. Em `storefront/app/page.tsx`, crie o bloco dela e adicione-o ao objeto de seções.
3. Adicione a miniatura dela em `VistaPrevia` do editor.
4. As aparências salvas antes recebem a seção no fim (`normalizarApariencia`
   completa as que faltarem).

### Logotipo em imagem

A marca (`components/marca/marca.tsx` em cada aplicativo) é um quadrado com a inicial
na cor de destaque. Para um logotipo, coloque o arquivo em `public/` de cada aplicativo e
troque o quadrado por um `<Image>` de `next/image`.

### Segurança

- O editor exige o perfil `admin` (`requireAdmin` na página e na ação).
- `anon` pode ler `apariencia` porque ela está na política
  `config_public_read_safe_keys` (007); ninguém a muda sem sessão de admin. Quem
  cobre isso é `supabase/tests/rls_test.sql` (teste 1c).
- O CSS que chega à página sai de `normalizarApariencia`: só cores
  `#RRGGBB` e opções de listas fixas, então não dá para injetar CSS.
- Testes: `packages/shared/apariencia.test.ts` (validação e contraste) e
  `e2e/pruebas/25-apariencia.spec.ts` (prévia, aviso de contraste, salvar e
  ver a loja mudar, cores inválidas).

---

## 18. Como pedir a uma IA que ajude você a editar ou adaptar a loja ao seu negócio

Funciona com qualquer assistente: ChatGPT, Claude, Gemini, Copilot, Cursor ou outro. A
IA trabalha melhor quando sabe **o que é o projeto, o que você quer e no que ela não deve mexer**.

```mermaid
flowchart TD
  A[Descreva seu negócio e a mudança] --> B[Compartilhe o contexto mínimo<br/>README · MAPA · arquivos da mudança]
  B --> C[Peça um plano antes do código]
  C --> D[Peça mudanças pequenas e comentadas]
  D --> E[Revise o diff]
  E --> F[npm test · type-check · lint · e2e]
  F --> G{Tudo verde?}
  G -- Não --> D
  G -- Sim --> H[Teste em uma branch ou em uma publicação de teste]
  H --> I[Publique]
```

### Contexto que vale a pena dar sempre

1. O que é: "Tienda Abierta, monorepo com Next.js 16 (loja em `storefront/`, painel
   em `backoffice/`), código compartilhado em `packages/shared/`, Supabase (Postgres
   com RLS) e Tailwind. Código em espanhol e comentado."
2. Seu negócio: o que você vende, como entrega e cobra, o que deve mudar.
3. As regras do projeto: `docs/DECISIONES.md` e `docs/MAPA.md` (o que depende do quê).
4. O que não deve mudar: "não mexa no cálculo dos totais", "não mude permissões".

### Quais arquivos compartilhar conforme a mudança

| Mudança | Arquivos | O que pedir que ela respeite |
|---|---|---|
| Cores, fontes, temas | `packages/shared/apariencia.ts`, `globals.css` e `lib/fuentes.ts` de cada aplicativo | Contraste de 4,5:1 (rode `npm test`), usar tokens e não cores fixas |
| Textos, categorias, palavras | `packages/shared/nichos.ts`, `packages/shared/site-config.ts` | Que o preset fique completo (`npm test` confere) |
| Novo tipo de negócio (nicho) | `packages/shared/nichos.ts` e a seção [12](#12-nichos-e-personalização-sem-código) | Adicioná-lo a `NOMBRES_NICHO` |
| Um campo novo em produtos ou pedidos | O formulário (`backoffice/components/...`), a ação (`backoffice/app/actions/products.ts` ou `orders.ts`), `storefront/app/actions/checkout.ts` se for o caso, uma migração nova em `supabase/migrations/` e `packages/shared/database.types.ts` | Migração nova numerada (não editar as antigas), RLS, `npm run sql:instalacion` |
| Um fluxo (checkout, status, cupons, pagamentos) | `docs/MAPA.md`, `packages/shared/estados-pedido.ts`, `cupones.ts`, `dinero.ts` ou `pagos-config.ts` com os testes deles | Que a regra fique em `packages/shared` com teste; quem calcula o total é o servidor |
| O que o assistente de IA sabe ou um provedor novo | `packages/shared/asistente.ts` com `asistente.test.ts` e a seção [19](#19-assistente-de-ia) | Sem ferramentas nem acesso ao banco; o guia de cada perfil igual ao menu |

> [!WARNING]
> Nunca cole `.env`, `SUPABASE_SERVICE_ROLE_KEY`, chaves do Stripe ou do Mercado Pago,
> backups do banco nem dados de clientes. A IA não precisa deles.

### Exemplos de instruções

**Cores**

```text
Uso a Tienda Abierta (Next.js + Tailwind). Segue o arquivo packages/shared/apariencia.ts.
Adicione um tema "Olivo" para uma loja de produtos naturais: destaque verde-oliva,
fundo areia claro, títulos em Fraunces e texto em Manrope, 3 produtos por linha.
Respeite o formato de TEMAS e um contraste de 4,5:1 ou mais. Mude só esse arquivo
e comente o que você adicionar.
```

**Textos**

```text
Segue o arquivo packages/shared/nichos.ts. Reescreva a tagline, a descrição e as categorias do
preset `artesanias` para um ateliê de cerâmica em Puebla. Tom acolhedor e claro.
Mantenha a estrutura do preset para que `npm test` passe.
```

**Novo nicho**

```text
Quero usar a Tienda Abierta para uma floricultura. Seguem o nichos.ts e a seção 12 do
manual técnico. Crie o preset `floreria` (categorias, variação "Tamanho", seções
da página do produto e entrega sugerida), adicione-o a NOMBRES_NICHO e me diga quais testes rodar.
```

**Campo novo**

```text
Preciso salvar uma "mensagem para o cartão" em cada pedido. Seguem
storefront/app/actions/checkout.ts, o formulário do checkout e a tela de detalhes do
pedido no painel. Primeiro, proponha um plano (migração nova, validação, checkout,
painel). Depois, escreva o código com comentários, a migração e um teste.
```

**Fluxo**

```text
Seguem docs/MAPA.md e packages/shared/cupones.ts com os testes. Quero cupons
que valham só para uma categoria. Explique quais arquivos são afetados, segundo o mapa,
antes de mudar qualquer coisa.
```

### Como conferir o que a IA mudou

| Verificação | Como |
|---|---|
| Se só mudou o que foi pedido | `git diff` ou a tela de mudanças do pull request |
| Se compila | `npm run type-check`, `npm run lint` e `npm run build` |
| Regras de negócio | `npm test` |
| O que mais é afetado | `npm run impacto -- <archivo>` ([9](#9-mapa-de-dependências-e-npm-run-impacto)) e `npm run mapa:check` |
| Permissões do banco | Se mexeu em migrações: `npm run sql:instalacion:check` e os testes de RLS |
| Telas | Testes e2e ([10](#10-testes-e-verificação-automática)) e uma conferência sua no celular e no computador |
| Segredos | Se não há chaves nem senhas no diff |

> [!TIP]
> Trabalhe em uma branch e abra um pull request: o CI roda todas as verificações antes
> de a mudança chegar à `main`. Se algo falhar, envie à IA a mensagem de
> erro completa.

---

## 19. Assistente de IA

Chat interno do painel para a equipe: explica como usar cada tela e ajuda a
redigir textos (descrições de produto, avisos, respostas a clientes). Vem
**desativado**. É ativado com variáveis de ambiente do painel e funciona com OpenAI,
qualquer API compatível, Claude (Anthropic), Gemini ou um modelo próprio.

| Parte | Arquivo |
|---|---|
| Regras: configuração, requisições por provedor, guia por perfil, defesas | `packages/shared/asistente.ts` (testes em `asistente.test.ts`) |
| API que chama o provedor | `backoffice/app/api/asistente/route.ts` |
| Leitura das variáveis | `backoffice/lib/asistente.ts` |
| Limite de uso por pessoa | `backoffice/lib/limite-uso.ts` |
| Botão e painel lateral | `backoffice/components/asistente/asistente.tsx` (montado em `app/(dashboard)/layout.tsx`) |
| Teste de ponta a ponta | `e2e/pruebas/27-asistente.spec.ts` |

### 19.1 O que faz e o que não faz

Está escrito em `CAPACIDADES_ASISTENTE`, em `packages/shared/asistente.ts`, e um teste
confere se continua assim:

| Faz | Não faz |
|---|---|
| Responde com texto | Não executa ações: nenhuma ferramenta (*tools*, *functions*) é declarada ao modelo |
| Explica as telas que o perfil da conta pode usar | Não cria, muda nem apaga nada do sistema |
| Ajuda a redigir textos | Não lê o banco de dados: não vê pedidos, produtos nem clientes reais |
| Lembra a conversa enquanto a aba está aberta | Não guarda conversas no servidor nem compartilha memória entre pessoas |

O provedor só recebe o que a pessoa escreve (as últimas 12 mensagens
da conversa), o nome da loja, as palavras do nicho (tipos de
produto, nome da variação, categorias de exemplo), se a conta é de
administração ou de funcionário, a tela em que ela está e o guia das
telas do perfil dela. Nunca o e-mail da pessoa, a chave nem dados do banco.

Exemplo de uso (a resposta real depende do modelo):

```text
Pessoa: Como cancelo um pedido que já confirmei?
Assistente: 1. Abra Pedidos e entre no pedido.
            2. Em "Status do pedido", escolha "Cancelar pedido" (dá para fazer isso até antes de Entregue).
            3. As unidades voltam sozinhas para o estoque.
```

Se alguém pergunta "quantos pedidos tive hoje?", o assistente responde que não vê
os dados e diz em qual tela encontrá-los (Painel de controle).

### 19.2 Variáveis

Só no **painel**. Nenhuma começa com `NEXT_PUBLIC_`, então nenhuma chega ao
navegador. Estão comentadas em `backoffice/.env.example`. Como qualquer variável,
a hospedagem a aplica ao reiniciar ou publicar o painel de novo.

| Variável | Para quê | Padrão | É secreta? |
|---|---|---|---|
| `ASISTENTE_PROVEEDOR` | `desactivado`, `openai`, `anthropic`, `gemini` ou `demo`. Um valor não reconhecido conta como `desactivado` | `desactivado` | Não |
| `ASISTENTE_MODELO` | Nome do modelo exatamente como o provedor pede. Obrigatório, exceto com `demo` | (vazio) | Não |
| `ASISTENTE_LLAVE` | Chave da API. Obrigatória com `anthropic` e `gemini`; opcional com `openai` (os modelos locais não usam) | (vazio) | **Sim** |
| `ASISTENTE_URL` | Endereço base da API, sem `/` no final. Deve começar com `http://` ou `https://` | O do provedor: `https://api.openai.com/v1`, `https://api.anthropic.com/v1` ou `https://generativelanguage.googleapis.com/v1beta` | Não |
| `ASISTENTE_MAX_TOKENS` | Tamanho máximo de cada resposta, em tokens (inteiro positivo, teto de 8000). Um valor inválido é ignorado | `800` | Não |

Se faltar algo, o painel não cai: o assistente fica desativado e a administração vê
o que falta ao abri-lo (por exemplo, "Falta o nome do modelo na variável
ASISTENTE_MODELO.").

### 19.3 Como ativar com cada provedor

Os nomes de modelo dos exemplos são genéricos: confira os que estão em vigor na
documentação de cada provedor e escreva exatamente como está lá. Coloque sua chave real
só na hospedagem, nunca no repositório.

**OpenAI**

```bash
ASISTENTE_PROVEEDOR=openai
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

**Qualquer API compatível com a OpenAI** (OpenRouter, Groq, Together, Mistral,
DeepSeek…). Use `openai` e mude `ASISTENTE_URL`:

```bash
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=https://openrouter.ai/api/v1
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

| Provedor | `ASISTENTE_URL` de exemplo |
|---|---|
| OpenRouter | `https://openrouter.ai/api/v1` |
| Groq | `https://api.groq.com/openai/v1` |
| Together | `https://api.together.xyz/v1` |
| Mistral | `https://api.mistral.ai/v1` |
| DeepSeek | `https://api.deepseek.com/v1` |

Confirme a URL na documentação do provedor. O painel adiciona
`/chat/completions`. Com a API oficial da OpenAI, o teto de tokens é enviado como
`max_completion_tokens`; com as compatíveis, como `max_tokens`.

**Anthropic (Claude)**

```bash
ASISTENTE_PROVEEDOR=anthropic
ASISTENTE_MODELO=nombre-del-modelo
ASISTENTE_LLAVE=tu-llave-aqui
```

**Gemini (Google)**

```bash
ASISTENTE_PROVEEDOR=gemini
ASISTENTE_MODELO=nombre-del-modelo     # também aceita "models/nombre-del-modelo"
ASISTENTE_LLAVE=tu-llave-aqui
```

**Modelo próprio ou local.** Ollama, LM Studio, vLLM e llama.cpp falam a mesma
língua que a OpenAI, então use `openai` com a URL deles e sem chave:

```bash
# Ollama: primeiro baixe o modelo no servidor
#   ollama pull <modelo>
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:11434/v1
ASISTENTE_MODELO=<modelo>
```

```bash
# LM Studio: carregue um modelo e ligue o servidor local dele
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:1234/v1
ASISTENTE_MODELO=identificador-que-muestra-lm-studio
```

```bash
# vLLM (vllm serve <modelo>, porta 8000) ou llama.cpp (llama-server, porta 8080)
ASISTENTE_PROVEEDOR=openai
ASISTENTE_URL=http://localhost:8000/v1      # llama.cpp: http://localhost:8080/v1
ASISTENTE_MODELO=<modelo>
# ASISTENTE_LLAVE=tu-llave-aqui             # só se você iniciou o servidor com uma chave
```

> [!IMPORTANT]
> "Local" quer dizer **o servidor onde o painel roda**, não o seu computador. Se
> o painel está em uma hospedagem na nuvem (Vercel, Render…), `localhost` é essa
> hospedagem, e ali não há nenhum Ollama: a hospedagem precisa conseguir acessar
> a URL. Se o painel e o modelo rodam no mesmo servidor ou na mesma rede
> do Docker, use `localhost` ou o nome do serviço (`http://ollama:11434/v1`).
> O Ollama não pede chave: se você o expuser à internet, coloque-o atrás de algo que
> peça e escreva essa chave em `ASISTENTE_LLAVE` (ela é enviada como `Authorization: Bearer`).

Com um modelo em `localhost`, em uma rede interna (10.x, 172.16 a 31.x, 192.168.x),
em um nome sem ponto ou em `.local`, o aviso do painel diz que o que foi escrito "é processado
no servidor da sua organização" (`esProveedorLocal`). Com um provedor na
nuvem, diz que "é enviado ao provedor de IA que a sua organização configurou".

### 19.4 Modo demo e modo desativado

| Modo | Como | O que acontece |
|---|---|---|
| `desactivado` | `ASISTENTE_PROVEEDOR` vazio, `desactivado` ou um valor não reconhecido. Também se faltar o modelo ou a chave | Os funcionários não veem o botão. A administração vê, com o que falta e como ativar. `/api/asistente` responde 503 |
| `demo` | `ASISTENTE_PROVEEDOR=demo` (sem modelo nem chave) | Responde com um texto fixo que repete a pergunta, sem rede nem modelo. Serve para testar a tela, para o CI (`.github/workflows/ci.yml`) e para as capturas dos manuais. As defesas da API valem do mesmo jeito |

Resposta do modo demo:

```text
Resposta de teste (modo demo): o assistente está funcionando, mas nenhum modelo de IA
foi consultado. Sua pergunta foi: "O que significa Pendente?". Para respostas
reais, configure um provedor em ASISTENTE_PROVEEDOR.
```

### 19.5 O caminho de uma pergunta

```mermaid
flowchart TD
  N["Navegador: painel do assistente"] -->|"POST /api/asistente"| O{"Origin do painel?"}
  O -- Não --> X1["403"]
  O -- Sim --> S{"Sessão ativa da equipe?"}
  S -- Não --> X2["401 ou 403"]
  S -- Sim --> C{"Configurado?"}
  C -- Não --> X3["503"]
  C -- Sim --> V{"JSON, até 64 KB, mensagens válidas e dentro do limite por minuto?"}
  V -- Não --> X4["415, 413, 400 ou 429"]
  V -- Sim --> M{"Modo demo?"}
  M -- Sim --> DM["Texto fixo, sem rede"]
  M -- Não --> I["Instruções com o guia do perfil da sessão"]
  I --> P["Provedor de IA, até 30 s"]
  P --> T["Só o texto é aproveitado"]
  T --> R["Resposta JSON com no-store"]
  DM --> R
  R --> N
```

### 19.6 Segurança e privacidade

A defesa principal é que **não há nada para extrair**: o assistente não tem
ferramentas, não lê o banco e a chave nunca entra no que o modelo vê. Mesmo que
alguém "convença" o modelo, ele não pode fazer nem ver mais do que a
pessoa já vê. As outras camadas, cada uma com seu teste (`npm test` roda
`packages/shared/asistente.test.ts`; a e2e é `e2e/pruebas/27-asistente.spec.ts`; os nomes dos testes estão em espanhol, como no
código, com o significado entre parênteses):

| Defesa | Como funciona | Teste |
|---|---|---|
| Permissões por perfil no servidor | É preciso ter sessão ativa da equipe (`leerSesionStaff`): sem sessão, 401; conta que não é da equipe, 403. O perfil sai da sessão (`rolDelPanel`), nunca do navegador; um valor desconhecido conta como `staff`. Os funcionários não recebem o guia de Aparência nem o de Configurações e, se pedirem uma rota de administração, recebem o do Painel de controle | "un rol desconocido se trata como staff" (um perfil desconhecido é tratado como staff), "el personal (staff) no recibe Apariencia ni Configuración" (os funcionários não recebem Aparência nem Configurações), "si el personal manda una ruta de administración…" (se um funcionário enviar uma rota de administração…), "solo administración: /apariencia y /settings…" (só administração: /apariencia e /settings…); e2e "sin sesión la API del asistente responde 401" (sem sessão, a API do assistente responde 401) e "mandar proveedor, url o rol en el cuerpo no cambia nada" (enviar provedor, url ou perfil no corpo não muda nada) |
| Sem ferramentas nem ações | Nenhuma requisição leva `tools`, `functions`, `tool_choice` nem os equivalentes do Claude e do Gemini. Se o provedor pedisse para usar uma ferramenta, `leerRespuesta` ignoraria o pedido e aproveitaria só o texto | "capacidades: solo responde texto…" (capacidades: só responde com texto…), "ninguna petición declara herramientas…" (nenhuma requisição declara ferramentas…), "si el proveedor pide usar una herramienta, se ignora" (se o provedor pedir para usar uma ferramenta, é ignorado) |
| *Prompt injection* | Do corpo só são lidos `mensajes` e `ruta`; cada mensagem só pode ser de `usuario` ou `asistente` (ninguém consegue passar uma mensagem de sistema). A rota do navegador não entra nas instruções (escreve-se a do guia). As instruções trazem regras de segurança (`REGLAS_SEGURIDAD`) como camada extra | "validarMensajes ignora campos extra del cuerpo…" (validarMensajes ignora campos extras do corpo…), "los mensajes solo pueden ser de usuario o asistente…" (as mensagens só podem ser do usuário ou do assistente…), "la ruta que manda el navegador no entra en las instrucciones" (a rota enviada pelo navegador não entra nas instruções), "las instrucciones traen la sección de Seguridad" (as instruções trazem a seção de Segurança) |
| CSRF por `Origin` | Se o navegador enviar `Origin`, o host dele deve ser o do painel (`Host` ou `X-Forwarded-Host`); se não, 403 | "CSRF: un Origin de otro sitio se rechaza…" (CSRF: um Origin de outro site é recusado…); e2e "la API rechaza lo que no es JSON (415), cuerpos enormes (413) y otros sitios (403)" (a API recusa o que não é JSON, corpos enormes e outros sites) |
| 415 | Só `Content-Type: application/json` | "solo se acepta Content-Type: application/json" (só se aceita Content-Type: application/json); a mesma e2e |
| 413 | Corpo com mais de 64 KB, contando os bytes reais mesmo que `Content-Length` minta | "cuerpo: se lee si cabe; null si pasa de 64 KB…" (corpo: é lido se couber; null se passar de 64 KB…); a mesma e2e |
| 400 | JSON inválido, sem mensagens, mais de 20 mensagens, mensagens vazias ou com mais de 2000 caracteres, ou a última não é da pessoa | "rechaza cuerpos y mensajes inválidos" (recusa corpos e mensagens inválidos), "máximo 20 mensajes" (máximo de 20 mensagens); e2e "la API rechaza mensajes inválidos" (a API recusa mensagens inválidas) |
| 429 | Mais de 20 mensagens por minuto por pessoa (conta por `user_id`; uma pessoa não afeta outra) | "el límite de uso cuenta por persona y se reinicia con la ventana" (o limite de uso conta por pessoa e reinicia com a janela de tempo) |
| `no-store` | Toda resposta leva `Cache-Control: no-store` e `X-Content-Type-Options: nosniff` | e2e de 415/413/403 e "mandar proveedor, url o rol…" |
| XSS | As mensagens são exibidas como texto com o React; nada vira HTML (nem Markdown) | e2e "XSS: el código que se escribe se muestra como texto y no se ejecuta" (XSS: o código digitado aparece como texto e não é executado) |
| SSRF | Provedor, URL e modelo saem só das variáveis do servidor; um campo `url` no corpo é ignorado | "SSRF: un campo url en el cuerpo no cambia a dónde se llama" (SSRF: um campo url no corpo não muda o destino da chamada); e2e "mandar proveedor, url o rol…" |
| Chaves fora dos logs | A chave só vai nos cabeçalhos (nunca na URL, no corpo nem nas instruções). No console são registrados o código e até 500 caracteres do erro do provedor, sem a chave (`detalleParaConsola`); se a rede falhar, só o host. Nunca as mensagens | "la llave nunca va en la URL" (a chave nunca vai na URL), "la llave solo va en los encabezados…" (a chave só vai nos cabeçalhos…), "detalleParaConsola quita la llave y recorta…" (detalleParaConsola remove a chave e corta…) |

Outros limites: o provedor só recebe as últimas 12 mensagens, cada resposta tem
o teto de `ASISTENTE_MAX_TOKENS` e a espera máxima é de 30 s (depois, 504).

> [!NOTE]
> O limite de 20 mensagens por minuto é contado **na memória de cada processo**
> (`backoffice/lib/limite-uso.ts`). Em uma hospedagem serverless, cada instância faz
> a própria contagem, então o limite real pode ser um pouco maior. Para um painel
> interno basta; se você precisar de um limite exato, guarde a contagem no Redis ou no banco.

Privacidade: o painel pede à equipe que não escreva dados pessoais de clientes, e
as instruções pedem ao modelo que não os repita. Com um provedor na nuvem, o
que se escreve sai para esse provedor e segue as condições dele; se isso não
for adequado, use um modelo próprio.

### 19.7 Se algo não bate

| O que você vê | O que conferir |
|---|---|
| Os funcionários não veem o botão **Assistente** | Está desativado. Entre com uma conta de administração e abra o botão: ele diz o que falta |
| "O assistente não conseguiu responder. Confira a configuração do provedor." (502) | O console do painel mostra `[asistente] <proveedor> respondió <código>: …`. Um 401 ou 403 costuma ser a chave; um 404, o nome do modelo ou a URL |
| A resposta demora e aparece o mesmo erro (504) | O provedor não respondeu em 30 s: modelo local muito lento ou URL que a hospedagem não consegue acessar |
| "Você enviou muitas mensagens seguidas. Espere um minuto." (429) | É o limite por pessoa; depois de um minuto, volta ao normal |

### 19.8 Mudar o que o assistente sabe e adicionar um provedor

**O texto do guia.** Tudo o que o modelo "sabe" do painel está em
`packages/shared/asistente.ts`:

- `GUIA_PANEL`: uma entrada por tela (`ruta`, `titulo`, `ayuda`). Se você adicionar ou
  mudar uma tela, atualize o texto dela aqui. Marque `soloAdmin: true` nas
  mesmas seções que o menu marca como só administração
  (`components/layout/sidebar.tsx` e `requireAdmin()`) e atualize o teste
  "solo administración: /apariencia y /settings…".
- `instruccionesSistema()`: apresentação, tipo de negócio e regras gerais.
- `REGLAS_SEGURIDAD`: não as tire; um teste confere se continuam nas instruções.
- As perguntas de exemplo da conversa vazia estão em `SUGERENCIAS`, em
  `backoffice/components/asistente/asistente.tsx`.

Depois rode `npm test` e `npm run mapa:check`.

**Outro provedor.** Se ele fala o formato da OpenAI (Chat Completions), não é preciso
programar: use `openai` com a `ASISTENTE_URL` dele. Se não:

1. Adicione-o a `PROVEEDORES_ASISTENTE` e o endereço dele a `URL_POR_DEFECTO`.
2. Em `leerConfigAsistente`, decida se ele exige chave.
3. Adicione o ramo dele em `armarPeticion` (sem ferramentas, chave só nos cabeçalhos)
   e em `leerRespuesta` (só texto).
4. Em `asistente.test.ts`, teste a forma da requisição e a leitura da resposta, e adicione-o a
   `configs` para que os testes de ferramentas e de chaves o cubram.
5. Documente em `backoffice/.env.example` e nesta seção.
6. `npm test`, `npm run type-check` e `npm run mapa:check` (se falhar, `npm run mapa`).

---

## 20. Idiomas

Os dois aplicativos, os manuais e o README estão em espanhol (o original), inglês,
chinês simplificado, japonês, português do Brasil e alemão, além das variantes
curtas `es-419`, `en-GB` e `pt-PT`. O guia completo está em
[scripts/idiomas/README.md](../../scripts/idiomas/README.md).

**Qual idioma é usado**, nesta ordem:

1. O que a pessoa salvou na conta dela. Com sessão (cliente da loja ou equipe do
   painel), o seletor o salva na tabela `idioma_usuario` (migração 008) e a pessoa
   o vê igual em qualquer dispositivo em que entrar.
2. O que ela escolheu no seletor (rodapé da loja; menu, tela de entrada e
   `/instalar` do painel), mesmo sem sessão. Fica guardado por um ano no cookie
   `idioma` do navegador, para o domínio de cada aplicativo.
3. O idioma geral da plataforma, que a administração define em
   **Painel → Configurações** (`app_config`, chave `idioma_general`).
4. `IDIOMA_POR_DEFECTO`, a reserva da instalação: `es-MX`, `es-419`, `en`,
   `en-GB`, `zh-CN`, `ja`, `pt-BR`, `pt-PT` ou `de`. Um valor não reconhecido é ignorado.
5. Se também não houver, `es-MX`.

Como o idioma da conta chega: o `proxy.ts` de cada aplicativo lê `idioma_usuario`
quando o cookie `idioma_sync` não é desse usuário e copia o idioma para o cookie
`idioma`; o `idioma_sync` dura 10 minutos. Assim o banco não é consultado a cada
página, uma entrada em outro dispositivo já pega o idioma na hora e uma mudança
feita em outro dispositivo chega em no máximo 10 minutos. O idioma geral é lido com
a chave pública e guardado por 10 segundos, igual à aparência.

Não é deduzido do navegador. Coloque o mesmo `IDIOMA_POR_DEFECTO` na loja e no
painel e publique de novo depois de mudá-lo. O aviso do Slack vai no idioma geral
(ou em `IDIOMA_POR_DEFECTO`, se não houver um). Os e-mails de conta saem do modelo
do Supabase, que é um só por instalação: não seguem o idioma de cada pessoa nem o
idioma geral ([docs/correos/README.md](correos/README.md)). A moeda e o fuso
horário não mudam com o idioma.

A administração não muda o idioma de outra pessoa, de propósito: é uma preferência
de cada um, e na loja quem decide o idioma do cliente é o próprio cliente. As
políticas de `idioma_usuario` só deixam ler e escrever a própria linha.

**Corrigir uma tradução.**

- Telas: procure o texto em `packages/shared/idiomas/<LANG>.json`. A chave é o
  texto em espanhol (o que vem depois de `||` é contexto); mude só o valor, sem
  mexer em `{variables}` nem nas marcas `<1>…</1>`. `es-419`, `en-GB` e `pt-PT`
  só trazem o que é diferente e herdam o resto. Depois rode `npm run idiomas:revisa`.
- Manuais e README: corrija `docs/<idioma>/…` ou `README.<idioma>.md` e sele o arquivo com
  `node scripts/idiomas/revisa-idiomas.mjs <archivo> --sellar`.
- Se você não for mudar, abra uma issue com o idioma, a tela, o texto atual e a
  sua sugestão.

---

## Requisitos e dispositivos compatíveis (resumo)

**Para usar (clientes e equipe).** Funciona no
navegador; não é preciso instalar nada. Serve em qualquer sistema operacional
(Windows, macOS, Linux, ChromeOS, Android, iOS e iPadOS), desde que o navegador
seja de uma destas versões ou mais novo:

| Navegador | Versão mínima | Na prática |
|---|---|---|
| Chrome / Edge (e os baseados no Chromium: Brave, Opera, Samsung Internet recente) | 111 (março de 2023) | Celulares Android com o Chrome atualizado |
| Firefox | 111 (março de 2023) | |
| Safari | 16.4 (março de 2023) | iPhone e iPad com iOS/iPadOS 16.4 ou mais novo; no iPhone, todos os navegadores usam o motor do Safari |

As versões vêm do que o Next.js 16 exige ([navegadores compatíveis](https://nextjs.org/docs/architecture/supported-browsers)); estão
definidas em `browserslist` de `storefront/package.json` e `backoffice/package.json`. O Internet Explorer e navegadores mais
antigos não funcionam.

**Telas.** O layout se adapta a qualquer tela, de celulares com 360 px de largura a
monitores grandes: no celular, o menu do painel abre com o botão ☰, o checkout e os
formulários passam para uma coluna e as tabelas deslizam para o lado. O painel
(pedidos, estoque, produtos) é confortável no tablet ou no computador e dá para usar no celular; um tablet
na horizontal já basta. Não é um app para baixar de uma loja de aplicativos (nem é PWA): você usa pelo
navegador e pode criar um atalho na tela inicial.

**Para instalar e hospedar.**

- Servidor: qualquer hospedagem que rode **Node.js 20.9 ou superior** (recomendado: 22 LTS),
  em Linux, macOS ou Windows e em processadores x64 ou ARM64. O projeto não impõe uma arquitetura
  mínima: quem define é o Node.js ([plataformas compatíveis](https://github.com/nodejs/node/blob/main/BUILDING.md#platform-list)).
- Banco de dados: um projeto do Supabase (plano gratuito ou pago).
- Para desenvolver: Node.js 20.9+, npm, Git e, para o banco local, a CLI do Supabase com Docker.
