<!-- fuente: README.md 1c6de758e13e -->
# Tienda Abierta

[Español](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · **Português** · [Deutsch](README.de.md)

> O aplicativo e os manuais já estão em português; cada pessoa escolhe o seu idioma no próprio aplicativo e, se tiver conta, ele fica salvo nela; a administração define o idioma geral em **Configurações**. As capturas continuam em espanhol por enquanto. Se alguma frase soar estranha, abra uma issue com a correção.

![Uma loja de bairro com seu catálogo no celular, ao lado do painel de pedidos com dados de exemplo](docs/img/portada.png)

**Sua loja virtual e o painel de administração, prontos para vender.** Catálogo,
carrinho, checkout com cupons, contas de cliente e um painel para pedidos,
estoque e produtos. Dá para instalar sem programar, ela se adapta ao seu tipo de
negócio e o pagamento online é opcional. O nome quer dizer "loja aberta".

> **Em 30 segundos**
> - **O que é:** uma loja virtual com painel de administração (pedidos, estoque, produtos, cupons), de código aberto.
> - **Para quem:** pequenos comércios que vendem pelo WhatsApp ou pelas redes sociais e querem ter a própria loja, e quem instala para eles.
> - **Como se instala:** você cola um arquivo SQL no Supabase e publica os dois aplicativos com um botão ([sem programar](#sem-programar-empreendedor)).
> - **Se você programa ou é um agente de IA:** comece pelo [AGENTS.md](AGENTS.md) (e pelo [llms.txt](llms.txt)).

| A loja que seus clientes veem | O painel onde você atende os pedidos |
|---|---|
| ![Página inicial da loja](docs/img/escritorio/tienda-inicio.png) | ![Painel de controle](docs/img/escritorio/panel-inicio.png) |

> Um projeto de código aberto da [Strivark](https://strivark.com), feito por
> [Azahid García](https://github.com/AzahidGarcia) (licença MIT). As capturas são reais e usam dados
> de exemplo com nomes inventados.

**Índice:** [Para quem é](#para-quem-é) · [O que inclui](#o-que-inclui-funções) ·
[Galeria](#galeria) · [Aparência](#a-aparência-da-sua-marca) · [Assistente de IA](#assistente-de-ia-opcional) · [Com ajuda de uma IA](#como-adaptar-com-a-ajuda-de-uma-ia) ·
[Como funciona](#como-funciona-em-um-minuto) ·
[Instalar sem programar](#sem-programar-empreendedor) · [Para programadores](#para-programadores) ·
[Requisitos](#requisitos-e-dispositivos-compatíveis) · [Manuais](#manuais) · [Licença](#licença)

---

## Para quem é

| Se você é… | Serve para… |
|---|---|
| Pequeno comércio que vende pelo WhatsApp ou pelas redes sociais | Ter catálogo, carrinho e pedidos organizados em um só lugar. |
| Negócio que entrega na sua região | Receber pedidos para entrega só nos bairros que você atende. |
| Marca que envia para todo o país | Cobrar um frete fixo e, se quiser, receber online. |
| Programador ou agência | Partir de uma base testada e acrescentar o que faltar para o seu cliente. |

**Tipos de negócio incluídos** (a escolha é feita com uma variável, sem mexer no código):

| Tipo | Categorias de exemplo | A variação se chama |
|---|---|---|
| Genérico | Novidades, Mais vendidos, Ofertas, Kits | Apresentação |
| Alimentos e bebidas | Padaria, Despensa, Bebidas, Kits | Apresentação |
| Roupas e acessórios | Feminino, Masculino, Infantil, Acessórios | Tamanho |
| Artesanato e presentes | Têxteis, Cerâmica, Madeira, Presentes | Modelo |
| Mercearia | Despensa, Bebidas, Limpeza, Petiscos | Apresentação |
| Beleza | Pele, Cabelo, Maquiagem, Kits | Apresentação |

---

## O que inclui (funções)

| Para seus clientes | Para sua equipe |
|---|---|
| Catálogo com categorias e páginas de produto | Painel de controle: pedidos e receita do dia, alertas de estoque |
| Carrinho que fica salvo no navegador | Pedidos com filtros por status e todos os detalhes |
| Checkout com três formas de entrega: em casa por zonas, retirada na loja ou envio para todo o país | Mudança de status passo a passo; a baixa e a devolução do estoque são automáticas |
| Cupons de porcentagem ou de valor fixo | Produtos com campos que se adaptam ao seu tipo de negócio |
| Pagamento online com Stripe ou Mercado Pago (opcional) ou "vamos entrar em contato para o pagamento" | Estoque com ajustes registrados e opção de ocultar o produto quando acaba |
| Conta opcional: histórico, detalhes e cancelamento de um pedido pendente | Cupons, clientes, textos da página inicial e zonas de entrega |
| Aviso de privacidade com os seus dados | `/instalar`: confere a instalação e cria a primeira conta |
| A aparência da sua marca: cores, fontes e página inicial | Editor de aparência com prévia e 5 temas |
| | Assistente de IA opcional: explica o painel e ajuda a redigir (OpenAI, Claude, Gemini ou um modelo próprio) |

Funciona no celular, no tablet e no computador, em qualquer sistema operacional com
um navegador atual ([requisitos](#requisitos-e-dispositivos-compatíveis)). Foi
testada de ponta a ponta no Chromium, no Firefox e no Safari, em celular, tablet e
desktop ([testes](e2e/README.md)).

---

## Galeria

**Comprar**

| Catálogo | Produto e carrinho | Checkout: entrega e pagamento |
|---|---|---|
| ![Catálogo](docs/img/escritorio/tienda-catalogo.png) | ![Carrinho](docs/img/escritorio/tienda-carrito.png) | ![Checkout](docs/img/escritorio/checkout-6-pago-en-linea.png) |

**Atender**

| Pedidos | Detalhes de um pedido | Estoque (*Inventario*) |
|---|---|---|
| ![Pedidos](docs/img/escritorio/panel-pedidos.png) | ![Detalhes do pedido](docs/img/escritorio/panel-pedido-detalle.png) | ![Ajustar o estoque](docs/img/escritorio/panel-inventario-ajustar.png) |

**No celular**

| Loja | Checkout | Meus pedidos (*Mis pedidos*) | Painel |
|---|---|---|---|
| <img src="docs/img/celular/tienda-catalogo.png" width="180" alt="Catálogo no celular"> | <img src="docs/img/celular/checkout-4-recoger.png" width="180" alt="Checkout no celular"> | <img src="docs/img/celular/cuenta-pedidos.png" width="180" alt="Meus pedidos no celular"> | <img src="docs/img/celular/panel-pedido-detalle.png" width="180" alt="Painel no celular"> |

Todas as telas, explicadas passo a passo, estão no [manual do usuário](docs/pt-BR/manual-usuario.md).

---

## A aparência da sua marca

A loja não vem com a marca de ninguém: escolha um tema e ajuste à sua em
**Painel → Aparência** (*Panel → Apariencia*), sem programar. Você vê o resultado
antes de salvar, e a loja se atualiza em alguns segundos.

| Linho (*Lino*, padrão) | Grafite (*Grafito*) | Bosque | Coral |
|---|---|---|---|
| ![Tema Linho](docs/img/escritorio/tienda-inicio.png) | ![Tema Grafite](docs/img/escritorio/tema-grafito.png) | ![Tema Bosque](docs/img/escritorio/tema-bosque.png) | ![Tema Coral](docs/img/escritorio/tema-coral.png) |

![Editor de aparência com prévia](docs/img/escritorio/apariencia-1-tema.png)

| Quem | O que pode mudar | Onde |
|---|---|---|
| Sem programar | Tema, 5 cores, fonte dos títulos e do texto, maiúsculas, cantos, produtos por linha, ordem e visibilidade das seções da página inicial | Painel → Aparência ([manual](docs/pt-BR/manual-usuario.md#aparência-só-administração)) |
| Programando | Novos temas, novas fontes, novas seções da página inicial, tokens de design | `packages/shared/apariencia.ts`, `globals.css` e `lib/fuentes.ts` de cada aplicativo ([manual técnico](docs/pt-BR/manual-tecnico.md#17-aparência-temas-e-tokens-de-design)) |

O editor avisa quando uma cor fica difícil de ler (contraste menor que 4,5:1) e recusa
cores escritas de forma errada. Só a administração pode salvar mudanças.

---

## Assistente de IA (opcional)

Um chat dentro do painel que explica à equipe como usar cada tela e ajuda a redigir
descrições, avisos e respostas. Vem desativado e é ligado pelas variáveis do painel:
OpenAI ou qualquer API compatível, Claude, Gemini ou um modelo próprio (Ollama,
LM Studio). Ele só responde com texto: não lê o banco de dados, não faz mudanças e
só conhece as telas que o perfil de cada conta pode usar.

![Assistente de IA no painel (modo de teste)](docs/img/escritorio/asistente.png)

Variáveis, provedores e proteções: [manual técnico, seção 19](docs/pt-BR/manual-tecnico.md#19-assistente-de-ia).

---

## Como adaptar com a ajuda de uma IA

Qualquer assistente de IA (ChatGPT, Claude, Gemini, Copilot ou outro) pode ajudar
você a mudar textos, cores, tipo de negócio, campos ou fluxos. Funciona melhor com
contexto: o que você vende, o que quer mudar e os arquivos indicados.

| Quero mudar… | Arquivos para compartilhar com a IA |
|---|---|
| Cores e fontes | `packages/shared/apariencia.ts`, `storefront/app/globals.css` |
| Textos, categorias ou o tipo de negócio | `packages/shared/nichos.ts`, `packages/shared/site-config.ts` |
| Um campo de produtos ou pedidos | O formulário, a ação dele em `backoffice/app/actions/` e uma migração nova |
| Um fluxo (checkout, status, cupons) | `docs/MAPA.md` e a regra em `packages/shared/` com os testes dela |

Antes de publicar o que a IA mudou: revise o diff, rode `npm test`,
`npm run type-check` e os testes e2e, e experimente em uma branch. O guia completo,
com exemplos de instruções para copiar, está no
[manual do usuário](docs/pt-BR/manual-usuario.md#como-pedir-a-uma-ia-que-ajude-você-a-editar-ou-adaptar-a-loja-ao-seu-negócio)
(sem programar) e no [manual técnico](docs/pt-BR/manual-tecnico.md#18-como-pedir-a-uma-ia-que-ajude-você-a-editar-ou-adaptar-a-loja-ao-seu-negócio) (programando).

---

## Como funciona em um minuto

```mermaid
flowchart LR
  A[Cliente escolhe os produtos] --> B[Checkout: entrega e pagamento]
  B -- "Entramos em contato" --> C[Pedido Pendente no painel]
  B -- "Pagar online" --> P[Stripe ou Mercado Pago]
  P -- "notificação assinada: Pago" --> C
  C --> D[Equipe confirma: baixa no estoque]
  D --> E[Em preparação] --> F[Pronto] --> G[Entregue]
```

---

## Manuais

| Manual | Para quem | O que traz |
|---|---|---|
| [Manual do usuário](docs/pt-BR/manual-usuario.md) | Clientes, equipe e dono | Cada tela com capturas, fluxogramas, perfis e permissões, exemplos por tipo de negócio, solução de problemas, perguntas frequentes e glossário. |
| [Manual técnico](docs/pt-BR/manual-tecnico.md) | Quem instala ou mantém | Arquitetura em diagramas, instalação com capturas, variáveis, e-mail, backups, pagamento online, assistente de IA, testes e glossário técnico. |
| [Decisões padrão](docs/pt-BR/DECISIONES.md) | Quem adapta | Por que ela vem configurada assim. |
| [Operação](docs/pt-BR/OPERACION.md) | Quem mantém | Backups, monitoramento e recuperação. |

---

## Instalar

Há dois caminhos. Escolha o seu:

| Caminho | Para quem | O que você precisa |
|---|---|---|
| [Sem programar](#sem-programar-empreendedor) | Donos de negócio: tudo pelo navegador, com botões | Contas no GitHub, no Supabase e em uma hospedagem |
| [Para programadores](#para-programadores) | Quem usa terminal e Git | Node.js 20.9+, Supabase CLI e Docker |

---

## Sem programar (empreendedor)

Você precisa de uma conta no GitHub, uma no Supabase e uma na hospedagem (Vercel ou
Render). Todas têm plano gratuito para começar; leia a observação sobre
[hospedagem](#onde-publicar-hospedagem) antes de vender.

1. **Faça sua cópia do projeto.** No GitHub, clique no botão **Fork** deste repositório.
   Os botões de publicação abaixo funcionam quando este repositório é público. Se
   preferir publicar a partir da sua cópia, troque `AzahidGarcia` no endereço dos
   botões pelo seu usuário do GitHub.
2. **Crie um projeto no Supabase** (grátis) em [supabase.com](https://supabase.com).
   Guarde a senha do banco em um lugar seguro.
3. **Crie o banco de dados.** Abra o arquivo
   [`supabase/instalacion-completa.sql`](supabase/instalacion-completa.sql),
   copie tudo, cole no Supabase > **SQL Editor** e clique em **Run**, uma única vez.
   Deve aparecer "Success".
4. **Copie suas chaves do Supabase** em *Project Settings > API*: a URL do
   projeto, a chave `anon` e a chave `service_role` (esta é secreta).
5. **Publique a loja e o painel** com os botões e preencha as variáveis que o
   formulário pedir (o que é cada uma: [variáveis](docs/pt-BR/manual-tecnico.md#5-variáveis-de-ambiente)).

   | Vercel (um botão por aplicativo) | Render (os dois aplicativos juntos) |
   |---|---|
   | [![Publicar a loja na Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1&root-directory=storefront&project-name=tienda&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_NICHO,NEXT_PUBLIC_NOMBRE_NEGOCIO&envDefaults=%7B%22NEXT_PUBLIC_NICHO%22%3A%22generico%22%7D&envDescription=Llaves%20de%20tu%20proyecto%20de%20Supabase%2C%20el%20tipo%20de%20negocio%20y%20su%20nombre.&envLink=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1%2Fblob%2Fmain%2Fdocs%2Fmanual-tecnico.md%235-variables-de-entorno) Loja<br><br>[![Publicar o painel na Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1&root-directory=backoffice&project-name=panel&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_NICHO,NEXT_PUBLIC_NOMBRE_NEGOCIO,CLAVE_INSTALACION&envDefaults=%7B%22NEXT_PUBLIC_NICHO%22%3A%22generico%22%7D&envDescription=Las%20mismas%20llaves%20de%20Supabase%20que%20la%20tienda%20y%20una%20clave%20para%20crear%20la%20primera%20cuenta%20en%20%2Finstalar.&envLink=https%3A%2F%2Fgithub.com%2FAzahidGarcia%2Ftienda-abierta-v1%2Fblob%2Fmain%2Fdocs%2Fmanual-tecnico.md%235-variables-de-entorno) Painel | [![Publicar no Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/AzahidGarcia/tienda-abierta-v1) |

   No painel, invente uma **chave de instalação** (`CLAVE_INSTALACION`), por
   exemplo quatro palavras aleatórias. Você vai usá-la nos próximos passos.
6. **Abra `/instalar` no seu painel** (por exemplo `https://tu-panel.vercel.app/instalar`).
   Você verá uma lista com ✓ e ✗: variáveis, banco de dados, conta de
   administração, tipo de negócio, entrega, pagamento online e e-mail. Corrija o
   que estiver com ✗.
7. **Crie sua conta de administração** na mesma página: digite a chave de
   instalação, seu nome, seu e-mail e uma senha de 12 caracteres ou mais.
   Depois apague `CLAVE_INSTALACION` da sua hospedagem.

   | 6. Verificação em `/instalar` | 7. Primeira conta |
   |---|---|
   | ![Verificação da instalação](docs/img/instalacion/instalar-1-revision.png) | ![Criar a primeira conta](docs/img/instalacion/instalar-2-formulario.png) |
8. **Cadastre seus produtos** no painel (*Produtos > Adicionar produto*, na tela
   *Productos > Agregar producto*) e ajuste *Estoque*, *Conteúdo*
   (*Contenido*, os textos da página inicial) e *Configurações* (*Configuración*,
   zonas de entrega e frete).
9. **Configure o e-mail** para que seus clientes recebam a confirmação da
   conta ([manual técnico, seção 6](docs/pt-BR/manual-tecnico.md#6-e-mail-confirmar-a-conta-e-recuperar-a-senha)).
10. **(Opcional) Ative o pagamento online** com Stripe ou Mercado Pago:
    [Pagamento online](#pagamento-online-opcional).

Antes de vender, preencha os dados do aviso de privacidade
(`NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO`, `NEXT_PUBLIC_CORREO_PRIVACIDAD`)
e **peça a um advogado que revise o texto**: `/aviso-de-privacidad` é um modelo.

### Onde publicar (hospedagem)

Você decide onde publicar; o projeto funciona em qualquer hospedagem de
Node.js. O que dizem hoje os planos gratuitos (consulta feita em 18 de dezembro de 2026):

| Hospedagem | O que diz a página deles | Fonte |
|---|---|---|
| Vercel Hobby (grátis) | Os termos dizem que o plano Hobby é só para uso pessoal ou não comercial. Uma loja que vende precisa do Vercel Pro ou de outra hospedagem. | [Termos da Vercel, seção 4](https://vercel.com/terms) |
| Render Free | Entra em repouso depois de 15 minutos sem visitas e leva cerca de um minuto para voltar; 750 horas grátis por mês. O Render diz: "Do not use them for production applications" (não use para aplicações em produção). | [render.com/docs/free](https://render.com/docs/free) |
| Netlify Free | 300 créditos por mês com limite fixo, sem recarga automática; é descrito como ideal para experimentos pequenos. A página de preços não menciona uso comercial. | [Preços](https://netlify.com/pricing) e [planos por créditos](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) |

Na Netlify não há botão: crie dois sites a partir do mesmo repositório, um com
*Base directory* `storefront` e outro com `backoffice` ([manual técnico, 4.3](docs/pt-BR/manual-tecnico.md#43-loja-e-painel)).

---

## Requisitos e dispositivos compatíveis

**Para usar (clientes e equipe).** Funciona no navegador; não é preciso instalar
nada. Serve em qualquer sistema operacional (Windows, macOS, Linux, ChromeOS,
Android, iOS e iPadOS), desde que o navegador seja de uma destas versões ou mais novo:

| Navegador | Versão mínima | Na prática |
|---|---|---|
| Chrome / Edge (e os baseados no Chromium: Brave, Opera, Samsung Internet recente) | 111 (março de 2023) | Celulares Android com o Chrome atualizado |
| Firefox | 111 (março de 2023) | |
| Safari | 16.4 (março de 2023) | iPhone e iPad com iOS/iPadOS 16.4 ou mais novo; no iPhone, todos os navegadores usam o motor do Safari |

Essas versões vêm do que o Next.js 16 exige ([navegadores compatíveis](https://nextjs.org/docs/architecture/supported-browsers)) e estão
definidas em `browserslist` de `storefront/package.json` e `backoffice/package.json`. O Internet Explorer e navegadores
mais antigos não funcionam.

**Telas.** O layout se adapta desde celulares de 360 px de largura até monitores
grandes: no celular, o menu do painel abre com o botão ☰, o checkout e os
formulários passam para uma coluna e as tabelas deslizam para o lado. O painel
(pedidos, estoque, produtos) é confortável no tablet ou no computador e dá para usar
no celular; um tablet na horizontal já basta. Não é um aplicativo de loja de apps
(não é PWA): você usa pelo navegador e pode criar um atalho na tela inicial.

**Para instalar e hospedar.**

- Servidor: qualquer hospedagem que rode **Node.js 20.9 ou mais novo** (recomendado: 22 LTS),
  em Linux, macOS ou Windows e em processadores x64 ou ARM64. O projeto não impõe uma
  arquitetura mínima: quem define é o Node.js ([plataformas compatíveis](https://github.com/nodejs/node/blob/main/BUILDING.md#platform-list)).
- Banco de dados: um projeto no Supabase (plano gratuito ou pago).
- Para desenvolver: Node.js 20.9+, npm, Git e, para o banco local, a CLI do Supabase com Docker.

---

## Para programadores

### O que inclui

| Pasta | O que é |
|---|---|
| `storefront/` | Next.js 16: loja pública, carrinho, checkout e conta do cliente (porta 3000). |
| `backoffice/` | Next.js 16: painel da equipe: pedidos, estoque, produtos, cupons, configurações, assistente de IA e `/instalar` (porta 3001). |
| `packages/shared/` | Regras de negócio compartilhadas pelos dois aplicativos (veja *Estrutura*). |
| `supabase/migrations/` | Esquema, RLS, funções e buckets compartilhados pelos dois aplicativos. |
| `supabase/instalacion-completa.sql` | Todas as migrações em um arquivo (gerado) para instalar sem a CLI. |
| `supabase/seed.sql` | Dados de exemplo fictícios (nicho `alimentos`) para desenvolvimento local. |
| `render.yaml` | Blueprint do Render com os dois serviços. |

### Como funciona um pedido

1. O carrinho vive no navegador (`localStorage`).
2. O checkout é uma *server action*: recalcula preços, estoque, cupom e **modo de
   entrega com o custo** no servidor e cria o pedido com a chave de serviço.
   O navegador nunca grava pedidos diretamente.
3. O pedido fica em `pending`. Se o cliente escolheu **Pagar online agora** (*Pagar en
   línea ahora*) e há um provedor ativo, o servidor cria a cobrança e o leva para a
   página do Stripe ou do Mercado Pago. A notificação do provedor
   (`/api/pagos-en-linea/aviso`) marca `payment_status = paid` só se a assinatura for
   válida e o valor bater.
4. A equipe confirma e avança o pedido pelo painel. Toda mudança de status
   (inclusive o cancelamento feito pelo cliente) passa por uma única função do banco,
   `cambiar_estado_pedido()` (migração 004), que valida a tabela de transições;
   a baixa e a devolução do estoque são automáticas.

### Estrutura: packages/shared é a fonte única das regras

Cada regra de negócio vive em **um único arquivo** que os dois aplicativos importam, como os
comandos guardados de um WMS: se você muda a regra, ela muda na loja e no painel ao mesmo tempo.

| Módulo (`@tienda/shared/...`) | Regra que vive ali |
|---|---|
| `site-config` | Marca, textos, contato, entrega ativa. Prioridade: variável `NEXT_PUBLIC_*` > preset do nicho > valor padrão. |
| `nichos` | Presets por tipo de negócio: categorias, variação, tipos, seções do produto, selos e entrega sugerida. |
| `entrega` | Modos `zonas` / `recoger` / `envio`, frete e validação do endereço. |
| `pagos-config` | Qual provedor de pagamento está ativo e quais variáveis faltam (só os nomes). |
| `firmas-pago` | Verificação das assinaturas do Stripe e do Mercado Pago (só no servidor, `node:crypto`). |
| `database.types` | Tipos de tabelas, enums e funções do banco de dados. |
| `dinero` | Centavos ↔ pesos, `formatCurrency`, descontos. |
| `cupones` | Validade, usos e cálculo do desconto de um cupom. |
| `estados-pedido` | Status do pedido e quais opções mostrar no painel. |
| `rutas` | Destino seguro dos links de e-mail e tamanho mínimo da senha. |

O pagamento online vive em `storefront/lib/pagos-en-linea/` (interface comum em
`tipos.ts` e um adaptador por provedor, só com `fetch`). A **autoridade** das
transições de pedido é a função SQL `cambiar_estado_pedido()`.

### Nichos

`NEXT_PUBLIC_NICHO` (nos dois aplicativos) escolhe o preset. Tudo pode ser substituído
por variáveis (`NEXT_PUBLIC_NOMBRE_NEGOCIO`, `NEXT_PUBLIC_ESLOGAN`, `NEXT_PUBLIC_ENTREGA`...).

| Nicho | Categorias de exemplo | Variação | Página do produto | Entrega sugerida |
|---|---|---|---|---|
| `generico` (padrão) | Novidades, Mais vendidos, Ofertas, Kits | Apresentação | Descrição, modo de uso, advertências | retirada, zonas |
| `alimentos` | Padaria, Despensa, Bebidas, Kits | Apresentação | O anterior mais ingredientes, tabela nutricional, selos (feito em casa, sem adição de açúcar, sem conservantes) e conteúdo líquido | zonas, retirada |
| `ropa` | Feminino, Masculino, Infantil, Acessórios | Tamanho | Descrição, cuidados, advertências | envio, retirada |
| `artesanias` | Têxteis, Cerâmica, Madeira, Presentes | Modelo | Descrição, cuidados, advertências | envio, retirada |
| `abarrotes` | Despensa, Bebidas, Limpeza, Petiscos | Apresentação | O anterior mais ingredientes, tabela nutricional, selos (sem açúcar, sem conservantes) e conteúdo líquido | zonas, retirada |
| `belleza` | Pele, Cabelo, Maquiagem, Kits | Apresentação | O anterior mais ingredientes, selo "sem conservantes" e conteúdo líquido | envio, retirada |

Para acrescentar um nicho, copie um preset em `packages/shared/nichos.ts`. Não é
preciso mexer no banco de dados ([manual técnico, seção 12](docs/pt-BR/manual-tecnico.md#12-nichos-e-personalização-sem-código)).

### Comandos

A partir da raiz (npm workspaces, um só `package-lock.json`):

```bash
npm install                # instala tudo e vincula @tienda/shared
npm run dev:tienda         # storefront :3000
npm run dev:panel          # backoffice :3001
npm run build              # compila os dois aplicativos
npm run lint               # ESLint nos dois aplicativos
npm run type-check         # TypeScript nos dois aplicativos e em packages/shared
npm test                   # testes puros de packages/shared (node --test)
npm run mapa               # gera docs/MAPA.md de novo
npm run impacto -- <fn>    # quem é afetado se você mudar uma função
npm run sql:instalacion    # gera supabase/instalacion-completa.sql de novo
psql "$DB_URL" -f supabase/tests/rls_test.sql   # permissões (RLS) no banco local
```

### Como rodar localmente

Requisitos: Node.js ≥ 20.9, [Supabase CLI](https://supabase.com/docs/guides/cli) e Docker.

```bash
git clone <este-repo> && cd tienda-abierta-v1
supabase init && supabase start
supabase db reset                        # migrações + seed de exemplo

npm install                              # UMA vez, na raiz
cp storefront/.env.example storefront/.env.local
cp backoffice/.env.example backoffice/.env.local
# Os dados de exemplo são de uma padaria: use NEXT_PUBLIC_NICHO=alimentos nos dois .env.local
npm run dev:tienda                       # storefront em :3000
npm run dev:panel                        # backoffice em :3001 (em outro terminal)
```

Usuário de exemplo da equipe: `admin@example.org` / `dev-password-123` (**só para desenvolvimento local**).

### Regras de negócio e rastreabilidade

Antes de mudar uma regra:

```bash
npm run impacto -- <nombreDeLaFuncion>   # cadeia completa de quem a chama e quais telas/APIs testar de novo
npm run mapa                              # gera docs/MAPA.md de novo (também lista funções SQL, triggers, políticas e .rpc())
```

[docs/MAPA.md](docs/MAPA.md) é gerado automaticamente e o CI falha se ele ficar desatualizado,
assim como `supabase/instalacion-completa.sql`.

---

## Pagamento online (opcional)

Vem desativado. Para ligar, na **loja**:

```
PAGOS_EN_LINEA=stripe          # ou mercadopago
NEXT_PUBLIC_SITE_URL=https://tu-tienda.mx
STRIPE_SECRET_KEY=...           # ou MERCADOPAGO_ACCESS_TOKEN=...
STRIPE_WEBHOOK_SECRET=...       # ou MERCADOPAGO_WEBHOOK_SECRET=... (recomendado)
```

e cadastre no provedor a URL de notificação: `<url-de-tu-tienda>/api/pagos-en-linea/aviso`.
Se faltar algo, a loja não cai: continua funcionando sem pagamento online e
registra isso no log. Chaves de teste, modo real e taxas:
[manual técnico, seção 14](docs/pt-BR/manual-tecnico.md#14-pagamento-online-opcional).

## Operação

Backups, monitoramento, recuperação e retenção de dados: [docs/OPERACION.md](docs/pt-BR/OPERACION.md).

## Segurança

Veja a migração `003_oss_security_hardening.sql` (reforços de segurança em RLS, funções e
Storage) e o [SECURITY.md](SECURITY.md).

## Licença

[MIT](LICENSE)

### Apoie o projeto

Se ele for útil para você, dá para apoiar pelo botão **Sponsor** deste repositório
([GitHub Sponsors](https://github.com/sponsors/AzahidGarcia)). Para
implementações sob medida ou suporte, visite [strivark.com](https://strivark.com).
