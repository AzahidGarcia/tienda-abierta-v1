<!-- fuente: docs/manual-usuario.md 26125ff533ce -->
# Manual do usuário · Tienda Abierta

[Español](../manual-usuario.md) · [English](../en/manual-usuario.md) · [简体中文](../zh-CN/manual-usuario.md) · [日本語](../ja/manual-usuario.md) · **Português** · [Deutsch](../de/manual-usuario.md)

> As capturas de tela mostram o aplicativo em espanhol. Se alguma frase soar
> estranha, abra uma issue com a correção.

Guia para usar a loja no dia a dia, explicado para quem **não programa**.
Cada tarefa vem passo a passo, com capturas reais do sistema funcionando no
computador e no celular.

> [!NOTE]
> As capturas usam dados de exemplo com nomes inventados (Ana, Luis, Carmen…)
> e o tipo de negócio **alimentos e bebidas** (uma padaria com mercearia, de
> exemplo). Na sua loja mudam o nome, as categorias, algumas palavras (tamanho,
> volume, modelo…) e a aparência, que você escolhe no painel
> ([Aparência](#aparência-só-administração)). As funções são as mesmas.
> Veja [Adaptar ao seu negócio](#10-adaptar-ao-seu-negócio-exemplos-por-tipo).

---

## Índice

1. [Antes de começar: como ler este manual](#1-antes-de-começar-como-ler-este-manual)
2. [A loja em uma imagem](#2-a-loja-em-uma-imagem)
3. [Perfis e permissões](#3-perfis-e-permissões)
4. [Clientes: comprar na loja](#4-clientes-comprar-na-loja)
5. [Clientes: sua conta](#5-clientes-sua-conta)
6. [Equipe: entrar no painel](#6-equipe-entrar-no-painel)
7. [Equipe: atender pedidos](#7-equipe-atender-pedidos)
8. [Equipe: produtos, estoque e cupons](#8-equipe-produtos-estoque-e-cupons)
9. [Equipe: clientes, conteúdo, aparência e configurações](#9-equipe-clientes-conteúdo-aparência-e-configurações) (inclui o [Assistente de IA](#assistente-de-ia))
10. [Adaptar ao seu negócio: exemplos por tipo](#10-adaptar-ao-seu-negócio-exemplos-por-tipo) (inclui [como pedir ajuda a uma IA](#como-pedir-a-uma-ia-que-ajude-você-a-editar-ou-adaptar-a-loja-ao-seu-negócio))
11. [Exemplos completos de uso](#11-exemplos-completos-de-uso)
12. [Dono da loja: instalar e personalizar sem código](#12-dono-da-loja-instalar-e-personalizar-sem-código)
13. [Usar no celular](#13-usar-no-celular)
14. [Solução de problemas](#14-solução-de-problemas)
15. [Perguntas frequentes](#15-perguntas-frequentes)
16. [Glossário](#16-glossário)
17. [Idiomas](#17-idiomas)

---

## 1. Antes de começar: como ler este manual

| Se você é… | Leia primeiro | Depois |
|---|---|---|
| Cliente | [4. Comprar](#4-clientes-comprar-na-loja) | [5. Sua conta](#5-clientes-sua-conta) e [15. Perguntas](#15-perguntas-frequentes) |
| Da equipe e atende pedidos | [6. Entrar no painel](#6-equipe-entrar-no-painel) e [7. Pedidos](#7-equipe-atender-pedidos) | [11. Exemplos completos](#11-exemplos-completos-de-uso) |
| Da administração | [3. Perfis](#3-perfis-e-permissões) e [9. Configurações](#9-equipe-clientes-conteúdo-aparência-e-configurações) | Todo o resto |
| Dono e vai instalar a loja | [12. Instalar sem código](#12-dono-da-loja-instalar-e-personalizar-sem-código) | [10. Adaptar ao seu negócio](#10-adaptar-ao-seu-negócio-exemplos-por-tipo) |

Os avisos em destaque querem dizer:

> [!TIP]
> Um atalho ou uma boa prática.

> [!IMPORTANT]
> Algo que é melhor não deixar passar.

> [!WARNING]
> Algo que pode causar um problema (dinheiro, estoque ou privacidade) se for feito errado.

---

## 2. A loja em uma imagem

A Tienda Abierta tem duas partes com endereços diferentes: a **loja** (qualquer
pessoa vê) e o **painel** (só para a equipe). O cliente compra na loja; o pedido
aparece no painel, onde a equipe cobra, prepara e entrega.

```mermaid
flowchart LR
  subgraph Tienda["Loja (clientes)"]
    T1[Início] --> T2[Produtos]
    T2 --> T3[Página do produto]
    T3 --> T4[Carrinho]
    T4 --> T5[Checkout]
    T6["Minha conta: pedidos e perfil"]
  end
  subgraph Pago["Pagamento online (opcional)"]
    S[Stripe ou Mercado Pago]
  end
  subgraph Panel["Painel (equipe)"]
    P1[Painel de controle]
    P2[Pedidos]
    P3[Produtos e estoque]
    P4[Cupons e clientes]
    P5[Conteúdo e configurações]
  end
  T5 -- "pedido novo" --> P2
  T5 -. "se escolheu pagar online" .-> S
  S -. "notificação: pago" .-> P2
  P2 -- "confirmar dá baixa no estoque" --> P3
  P3 -- "estoque e preços" --> T2
  P5 -- "textos, zonas e frete" --> T5
```

### Mapa de telas

| Loja | Minha conta (clientes) | Painel (equipe) |
|---|---|---|
| Início | Entrar ou criar conta | Painel de controle |
| Produtos e categorias | Recuperar senha | Pedidos e detalhes |
| Página do produto | Início da conta | Produtos (novo e editar) |
| Carrinho | Meus pedidos e detalhes | Estoque |
| Checkout | Meu perfil | Cupons |
| Pagamento: obrigado / não concluído | Minhas assinaturas (reservado) | Clientes |
| Aviso de privacidade | | Conteúdo · Aparência · Configurações · Instalação |

---

## 3. Perfis e permissões

| Perfil | Onde entra | Para quê |
|---|---|---|
| Cliente convidado | Loja | Comprar sem criar conta. |
| Cliente com conta | Loja → **Minha conta** | Comprar, ver o histórico, cancelar um pedido pendente, editar o perfil. |
| Funcionário (staff) | Painel | Atender pedidos e manter o catálogo. |
| Administração | Painel | Tudo o que o funcionário faz, mais **Aparência** e **Configurações**. |

### Matriz de permissões

| Ação | Convidado | Cliente com conta | Funcionário | Administração |
|---|:-:|:-:|:-:|:-:|
| Ver o catálogo e comprar | ✓ | ✓ | | |
| Usar um cupom | ✓ | ✓ | | |
| Ver o histórico de pedidos | | ✓ | | |
| Cancelar o próprio pedido pendente | | ✓ | | |
| Ver e avançar pedidos | | | ✓ | ✓ |
| Criar e editar produtos | | | ✓ | ✓ |
| Ajustar o estoque | | | ✓ | ✓ |
| Criar e editar cupons | | | ✓ | ✓ |
| Ver clientes | | | ✓ | ✓ |
| Editar os textos da página inicial | | | ✓ | ✓ |
| Aparência: cores, fontes e página inicial | | | | ✓ |
| Configurações: zonas, frete e ajustes | | | | ✓ |
| Usar o assistente de IA (se estiver ativado) | | | ✓ | ✓ |
| Marcar um pedido como **Pago** | | | | |

> [!IMPORTANT]
> Ninguém marca um pagamento como **Pago** manualmente. Só a notificação do provedor de
> pagamento online (Stripe ou Mercado Pago) faz isso, e só se o valor cobrado
> bater com o total. Se você cobra por fora (transferência, dinheiro), basta
> confirmar o pedido.

Quem cadastra as contas da equipe é a administração. A primeira é criada em
`/instalar` (seção 12); as demais, como explica o manual técnico em *Primeira
conta do painel*.

---

## 4. Clientes: comprar na loja

### A jornada de compra

```mermaid
flowchart TD
  A[Entra na loja] --> B[Escolhe produtos]
  B --> C[Adicionar ao carrinho]
  C --> D{"Algo mais?"}
  D -- Sim --> B
  D -- Não --> E[Ir para o checkout]
  E --> F[Dados de contato]
  F --> G{"Como vai receber?"}
  G -- Em casa --> G1[Endereço em uma zona de entrega]
  G -- Retirada --> G2[Vê o endereço da loja]
  G -- Envio nacional --> G3["Endereço completo; soma-se o frete"]
  G1 --> H[Cupom opcional]
  G2 --> H
  G3 --> H
  H --> I{"Como vai pagar?"}
  I -- Pagar online agora --> J[Página de pagamento do Stripe ou do Mercado Pago]
  I -- Entramos em contato --> K["Pedido recebido; a loja escreve para o cliente"]
  J --> L["Volta para a loja; o pagamento é confirmado em segundos"]
```

### 4.1 Explorar o catálogo

A página inicial apresenta a loja e leva a **Ver produtos** ou **Ver categorias**.

![Página inicial da loja no computador](../img/escritorio/tienda-inicio.png)

Em **Produtos** você filtra por tipo (no exemplo: alimentos, bebidas e kits) e em
**Categorias** vê cada grupo. Os cartões avisam **Últimas unid.** quando resta
pouco no estoque.

![Catálogo de produtos](../img/escritorio/tienda-catalogo.png)

### 4.2 A página do produto

Mostra preço, apresentação, descrição e, conforme o tipo de negócio,
ingredientes, selos ou tabela nutricional. Escolha a quantidade com **−** e **+** e
toque em **Adicionar ao carrinho**.

![Página de um produto](../img/escritorio/tienda-ficha.png)

### 4.3 O carrinho

Quando você adiciona um produto, o carrinho se abre sozinho à direita. Ali você muda
quantidades, tira produtos e vê o subtotal. **Ir para o checkout** leva ao pagamento;
**Continuar comprando** fecha o carrinho. Para reabrir, toque no ícone do carrinho, no alto à direita.

![Carrinho aberto](../img/escritorio/tienda-carrito.png)

> [!TIP]
> O carrinho fica salvo no seu navegador. Se você fechar a aba e voltar mais
> tarde no mesmo dispositivo, seus produtos continuam lá.

### 4.4 Checkout passo a passo

**Passo 1. Dados de contato.** Nome completo, e-mail e telefone com 10 dígitos.
À direita você vê o resumo do pedido.

![Checkout vazio](../img/escritorio/checkout-1-vacio.png)

**Passo 2. Como você quer receber o pedido.** A loja decide quais destas três
opções oferece:

| Opção | O que a loja pede | Custo | Quando escolher |
|---|---|---|---|
| **Entrega em casa** | Rua, número, **zona de entrega** e código postal | Sem custo | Você mora em uma das zonas que a loja atende |
| **Retirar na loja** | Nada; a tela mostra o endereço da loja | Sem custo | Você prefere passar para buscar |
| **Envio para todo o país** | Endereço completo com cidade e estado | O que a loja definir (no exemplo, $150) | Você está em outra cidade |

| Entrega em casa | Envio para todo o país | Retirar na loja |
|---|---|---|
| ![Entrega em casa](../img/escritorio/checkout-2-domicilio.png) | ![Envio para todo o país](../img/escritorio/checkout-3-envio.png) | ![Retirar na loja](../img/escritorio/checkout-4-recoger.png) |

> [!NOTE]
> Se o seu bairro não aparece em **Zona de entrega**, a loja ainda não entrega em
> casa por lá. Escolha retirada ou envio, ou escreva para a loja.

**Passo 3. Cupom (opcional).** Digite o código e toque em **Aplicar**. Você vê o
desconto antes de pagar. O cupom vale para os produtos, não para o frete.

![Cupom aplicado](../img/escritorio/checkout-5-cupon.png)

**Passo 4. Como você prefere pagar.**

| Pagar online agora | Vamos entrar em contato para o pagamento |
|---|---|
| ![Pagar online](../img/escritorio/checkout-6-pago-en-linea.png) | ![Escolher SPEI](../img/escritorio/checkout-7-te-contactamos.png) |
| Só aparece se a loja tiver ativado. O botão diz **Pagar agora** e leva à página segura do Stripe ou do Mercado Pago. Os dados do seu cartão nunca passam pela loja. | Você escolhe PayPal, SPEI (transferência bancária no México) ou OXXO (dinheiro, em uma rede mexicana de lojas de conveniência). O botão diz **Enviar pedido**: nada é cobrado nessa hora, e a loja entra em contato com você. |

Você também pode deixar **Observações** (por exemplo, "tocar a campainha duas vezes").

**Passo 5. Pedido recebido.** Você verá o número do pedido. Guarde-o: é o que a loja
vai pedir se você perguntar por ele.

![Pedido recebido](../img/escritorio/checkout-8-recibido.png)

Se você escolheu pagar online, ao terminar volta para uma destas duas páginas:

| Pagamento concluído | Pagamento não concluído |
|---|---|
| ![Obrigado pela sua compra](../img/escritorio/pago-gracias.png) | ![O pagamento não foi concluído](../img/escritorio/pago-cancelado.png) |
| O pagamento é confirmado em alguns segundos e aparece em **Meus pedidos**. | Seu pedido **foi** registrado, mas nada foi cobrado. A loja entra em contato para concluir o pagamento. |

> [!IMPORTANT]
> Preços, estoque e cupom são recalculados quando você envia o pedido. Se algo
> mudou enquanto você comprava (um produto acabou, o cupom venceu), a loja
> avisa e não registra nada pela metade.

---

## 5. Clientes: sua conta

Ter conta é opcional. Serve para ver seus pedidos e não precisar digitar seus dados
de novo. Entre por **Minha conta**, no rodapé de qualquer página.

| Entrar | Criar conta | Esqueci minha senha |
|---|---|---|
| ![Entrar na conta](../img/escritorio/cuenta-login.png) | ![Criar conta](../img/escritorio/cuenta-crear.png) | ![Recuperar senha](../img/escritorio/cuenta-recuperar.png) |

### Criar conta

1. **Criar conta**: nome, e-mail e uma senha de 8 caracteres ou mais.
2. Você recebe um e-mail para **confirmar sua conta**. Abra o link (funciona
   mesmo em outro dispositivo). Sem confirmar, não dá para entrar.

### Esqueci minha senha

1. Em **Entrar**, toque em **Esqueceu sua senha?**
2. Digite seu e-mail e toque em **Enviar link**. Se houver uma conta, você recebe um e-mail.
3. Abra o e-mail e crie sua nova senha. O link funciona uma única vez e expira logo.

### O que você vê em Minha conta

![Início de Minha conta](../img/escritorio/cuenta-inicio.png)

- **Pedidos recentes** com o status de cada um.
- **Ver todos os meus pedidos**: histórico completo, com produtos, total e forma de pagamento.
- **Editar perfil**: nome e telefone (o e-mail não pode ser alterado).

| Meus pedidos | Detalhes de um pedido | Meu perfil |
|---|---|---|
| ![Histórico de pedidos](../img/escritorio/cuenta-pedidos.png) | ![Detalhes de um pedido](../img/escritorio/cuenta-pedido-detalle.png) | ![Meu perfil](../img/escritorio/cuenta-perfil.png) |

Os detalhes mostram uma barra de progresso (Recebido → Confirmado → Em prep. →
Pronto → Entregue), os produtos, o desconto, o frete, o endereço e o
status do pagamento.

### Status de um pedido

```mermaid
stateDiagram-v2
  [*] --> Pendente: o cliente envia o pedido
  Pendente --> Confirmado: a loja aceita e dá baixa no estoque
  Pendente --> Cancelado: o cliente ou a loja cancela
  Confirmado --> Preparando
  Preparando --> Pronto
  Pronto --> Entregue
  Confirmado --> Cancelado: o estoque é devolvido
  Preparando --> Cancelado: o estoque é devolvido
  Pronto --> Cancelado: o estoque é devolvido
  Entregue --> [*]
  Cancelado --> [*]
```

| Status | O que significa para o cliente |
|---|---|
| Pendente | A loja recebeu. Se você não pagou online, ela vai entrar em contato para o pagamento. Você ainda pode cancelar. |
| Confirmado | O pagamento foi recebido ou combinado. Não dá mais para cancelar pela sua conta: escreva para a loja. |
| Em preparação | O pedido está sendo preparado. |
| Pronto para entrega | Pronto para sair ou para você passar e buscar. |
| Entregue | Você recebeu. |
| Cancelado | Foi cancelado e não é cobrado. |

O **aviso de privacidade** (link no rodapé da loja) diz quais dados são guardados
e como pedir que sejam corrigidos ou apagados.

---

## 6. Equipe: entrar no painel

1. Abra o endereço do **painel** (é diferente do da loja).
2. Digite seu e-mail e sua senha e toque em **Entrar no painel**.
3. Só entram contas cadastradas como equipe; qualquer outra vê "Sua conta
   não tem acesso ao painel".

| Entrar no painel | Recuperar senha |
|---|---|
| ![Entrar no painel](../img/escritorio/panel-login.png) | ![Recuperar a senha do painel](../img/escritorio/panel-recuperar.png) |

O link **Primeira vez? Verificar a instalação** leva a `/instalar`, a lista
que confere se está tudo pronto (seção 12).

### O painel de controle

É a primeira coisa que você vê ao entrar: pedidos de hoje, receita de hoje, pedidos
pendentes e alertas de estoque baixo, com os pedidos recentes e os produtos que estão
acabando. O menu da esquerda leva a cada seção.

![Painel de controle](../img/escritorio/panel-inicio.png)

---

## 7. Equipe: atender pedidos

### 7.1 A lista de pedidos

**Pedidos** mostra tudo o que chegou. No alto você filtra por status (Pendentes,
Confirmados, Em preparação…). Cada linha tem número, cliente, data, status, pagamento,
total e **Ver**, para abrir os detalhes. Em telas estreitas, algumas colunas ficam ocultas.

![Lista de pedidos](../img/escritorio/panel-pedidos.png)

### 7.2 Os detalhes de um pedido

![Detalhes de um pedido no painel](../img/escritorio/panel-pedido-detalle.png)

| Bloco | O que ele mostra |
|---|---|
| **Cliente** | Nome, e-mail e telefone para entrar em contato. |
| **Pagamento** | Status do pagamento (Pendente, Pago ou Falhou), forma de pagamento e, se foi online, o número da cobrança no provedor. |
| **Entrega** | Em casa, retirada ou envio, e o custo. |
| **Endereço de entrega** | Rua, bairro, cidade, código postal e referências. |
| **Produtos** | O que o cliente pediu, subtotal, cupom usado, frete e total. |
| **Status** (no alto à direita) | A lista para avançar o pedido. |

### 7.3 Status do pagamento

| Status do pagamento | O que significa | O que fazer |
|---|---|---|
| Pendente | Não há pagamento online confirmado. | Entre em contato com o cliente para cobrar (transferência, dinheiro, link de pagamento). |
| **Pago** | O provedor confirmou a cobrança pelo total exato. | Confirme o pedido e prepare. |
| Falhou | O provedor recusou a cobrança. | Entre em contato com o cliente; você pode cobrar por fora. |

### 7.4 Avançar um pedido

Abra o pedido e escolha o próximo passo na lista **Status**. O painel só oferece os passos
permitidos, e o banco de dados confere cada mudança, então não dá para pular um
passo nem reabrir um pedido entregue.

| De | Pode passar para | O que acontece com o estoque |
|---|---|---|
| Pendente | Confirmado ou Cancelado | Ao confirmar, as unidades saem do estoque. |
| Confirmado | Em preparação ou Cancelado | Se cancelar, as unidades voltam sozinhas. |
| Em preparação | Pronto para entrega ou Cancelado | Se cancelar, as unidades voltam sozinhas. |
| Pronto para entrega | Entregue ou Cancelado | Se cancelar, as unidades voltam sozinhas. |
| Entregue ou Cancelado | (fim) | |

> [!WARNING]
> Confirme um pedido só quando o pagamento tiver sido recebido ou combinado:
> confirmar dá baixa no estoque. Se o estoque não for suficiente, o banco de dados
> não deixa confirmar e avisa você.

Se a loja configurou o Slack, cada pedido novo também chega como aviso em um canal.

---

## 8. Equipe: produtos, estoque e cupons

### 8.1 Produtos

**Produtos** lista o catálogo com tipo, preço base, estoque e se o produto está
ativo, com um link para editar cada um.

![Lista de produtos](../img/escritorio/panel-productos.png)

**Adicionar produto** abre o formulário. Os campos se adaptam ao tipo de
negócio: uma loja de comida vê ingredientes, tabela nutricional e selos; uma de
roupas vê tamanho e não vê ingredientes.

| Novo produto | Editar produto |
|---|---|
| ![Formulário de produto novo](../img/escritorio/panel-producto-nuevo.png) | ![Editar um produto](../img/escritorio/panel-producto-editar.png) |

| Campo | Para que serve | Exemplo |
|---|---|---|
| Nome | O que o cliente vê | Pão de fermentação natural |
| Categoria | Agrupa na loja | Padaria |
| Tipo | Produto, bebida, kit… conforme o seu negócio | Alimento |
| Chamada | Frase curta abaixo do nome | Pão de fermentação lenta |
| Descrição longa | Texto da página do produto | Casca crocante e miolo macio… |
| Cor | Cor de destaque nos cartões e na página do produto | Âmbar |
| Variação e preço | Tamanho, volume, apresentação ou modelo, com o preço de cada um | Pão 800 g · $85 |
| *Slug* | A parte do endereço web que corresponde ao produto | `pan-masa-madre` |

> [!TIP]
> Para ocultar um produto sem apagar, desative-o. Os pedidos anteriores
> continuam intactos.

### 8.2 Estoque

O estoque de cada produto, com o limite de alerta. Em laranja, o que está
acabando.

![Estoque](../img/escritorio/panel-inventario.png)

**Ajustar** abre uma janela para somar ou subtrair unidades:

![Ajustar o estoque](../img/escritorio/panel-inventario-ajustar.png)

1. Use **−** e **+** (ou digite a quantidade): positivo soma, negativo subtrai.
2. **Avisar quando restarem menos de**: o limite de "estoque baixo".
3. **Ocultar automaticamente quando acabar**: o produto some da loja
   quando chega a zero.
4. **Nota interna**: por que mudou (perda, produção nova). Fica registrada.
5. **Salvar alterações**.

### 8.3 Cupons

| Lista de cupons | Novo cupom |
|---|---|
| ![Cupons](../img/escritorio/panel-cupones.png) | ![Novo cupom](../img/escritorio/panel-cupon-nuevo.png) |

| Campo | Exemplo | Observação |
|---|---|---|
| Código | `VERANO25` | É salvo em maiúsculas. |
| Tipo e valor | Porcentagem de 10% ou valor fixo $50 | |
| Pedido mínimo | $200 | Vazio = sem mínimo. |
| Máximo de usos | 100 | Vazio = ilimitado. |
| Data de validade | 31/12 | Vazio = não vence. |
| Cupom ativo | ✓ | Desative para pausar o cupom sem apagar. |

A loja confere validade, usos e mínimo com a mesma regra na prévia do checkout
e na hora de cobrar.

---

## 9. Equipe: clientes, conteúdo, aparência e configurações

### Clientes

Lista dos clientes com conta: e-mail, telefone, número de pedidos e desde quando
são clientes. Os convidados não aparecem aqui; os dados deles estão em cada pedido.

![Clientes](../img/escritorio/panel-clientes.png)

### Conteúdo

Textos e imagens da página inicial e de "Sobre nós", sem mexer no código. Cada
campo tem o próprio botão **Salvar**.

![Conteúdo da loja](../img/escritorio/panel-contenido.png)

### Aparência (só administração)

Aqui você decide como a loja aparece, sem programar: cores, fontes, cantos,
produtos por linha e a ordem das seções da página inicial. O painel usa a mesma
cor de destaque e as mesmas fontes.

![Editor de aparência com um tema escolhido e a prévia](../img/escritorio/apariencia-1-tema.png)

À esquerda você escolhe; à direita vê uma **prévia** da loja. Nada muda para os
seus clientes até você salvar.

```mermaid
flowchart LR
  A[Escolha um tema] --> B[Ajuste cores e fontes]
  B --> C[Forma e produtos por linha]
  C --> D[Ordene a página inicial]
  D --> E{Gostou da prévia?}
  E -- Não --> F[Desfazer alterações]
  F --> A
  E -- Sim --> G[Salvar alterações]
  G --> H[A loja se atualiza em alguns segundos]
```

**Passo a passo**

1. No menu do painel, entre em **Aparência**.
2. **Tema**: toque em um para usar como ponto de partida (cores, fontes e cantos).
3. **Cores**: toque no quadrado para escolher ou digite o código (por exemplo
   `#B4532A`). São cinco: destaque (botões e links), texto, fundo, bordas e texto
   secundário.
4. **Tipografia**: fonte dos títulos e fonte do texto, com amostra. Opcional:
   títulos em maiúsculas.
5. **Forma e catálogo**: cantos retos, suaves ou redondos, e quantos produtos
   por linha no computador (no celular são sempre 2).
6. **Seções da página inicial**: suba ou desça com as setas e desmarque as que
   você não usa.
7. Toque em **Salvar alterações** e depois em **Ver loja** para conferir.

![Seções da página inicial: Produtos subiu e Categorias ficou oculta](../img/escritorio/apariencia-2-portada.png)

**Os temas incluídos**

| Tema | Como é | Para que tipo de negócio |
|---|---|---|
| **Linho** (padrão) | Terracota sobre creme, títulos com serifa | Padarias, cafés, produtos feitos à mão |
| **Grafite** | Azul intenso e cinza, fonte moderna, 4 por linha | Tecnologia, papelaria, catálogos grandes |
| **Bosque** | Verde profundo, serifa elegante, cantos redondos | Produtos naturais, plantas, cosméticos |
| **Coral** | Vermelho coral, títulos em maiúsculas, 4 por linha | Roupas, acessórios, marcas jovens |
| **Areia** | Ocre e areia, serifa clássica, cantos retos | Artesanato, decoração, presentes |

| Grafite | Bosque | Coral | Areia |
|---|---|---|---|
| ![Loja com o tema Grafite](../img/escritorio/tema-grafito.png) | ![Loja com o tema Bosque](../img/escritorio/tema-bosque.png) | ![Loja com o tema Coral](../img/escritorio/tema-coral.png) | ![Loja com o tema Areia](../img/escritorio/tema-arena.png) |

**Exemplos de uso**

- *As cores do seu logotipo*: escolha o tema mais parecido e troque só o
  **destaque** pela cor da sua marca.
- *Catálogo grande*: 4 produtos por linha e a seção **Produtos** no alto.
- *Loja de um único produto principal*: oculte **Categorias** e deixe a abertura,
  os produtos e "Sobre nós".

> [!TIP]
> Se aparecer um aviso amarelo ("difícil de ler"), essa cor tem pouco contraste e
> algumas pessoas vão ter dificuldade para ler. Ajuste antes de salvar.

> [!NOTE]
> **Desfazer alterações** volta ao que foi salvo por último. **Voltar ao tema original**
> aplica o tema Linho. Uma cor escrita de forma errada não é salva: o painel avisa.

### Configurações (só administração)

![Configurações](../img/escritorio/panel-configuracion.png)

| Configuração | O que faz |
|---|---|
| Limite geral de estoque baixo | Com quantas unidades aparece "Estoque baixo" se o produto não tiver o próprio limite. |
| Custo do envio para todo o país | É somado ao total quando o cliente escolhe envio. Vazio = o valor da variável da hospedagem. |
| Desconto para assinantes | Reservado para quando as assinaturas forem ativadas. |
| Idioma geral da plataforma | O idioma de quem ainda não escolheu um e o do aviso do Slack. "O da instalação" = o da variável da hospedagem. Cada pessoa pode mudar o seu no seletor de idioma (seção 17). |
| **Zonas de entrega** | Bairros ou zonas em que você entrega em casa. Adicione ou exclua. Se uma zona não estiver na lista, o checkout não aceita pedidos com entrega em casa ali. |

### Assistente de IA

Um chat dentro do painel que explica como usar cada tela e ajuda a redigir
textos. Só aparece se quem instalou a loja tiver ativado (veja
[Se não estiver ativado](#se-não-estiver-ativado)).

**Como abrir**

1. Em qualquer tela do painel, toque no botão **Assistente** (embaixo, à direita).
2. Um painel se abre à direita; no celular, ele ocupa a tela toda.
3. Escreva sua pergunta e toque em **Enviar**, ou toque em uma das perguntas de exemplo.
   Enter também envia; Shift + Enter quebra a linha.
4. Para fechar, toque no **X** ou use a tecla Esc. Para começar do zero, toque na
   lixeira (**Apagar conversa**).

| No computador | No celular |
|---|---|
| ![Assistente aberto com uma pergunta e a resposta](../img/escritorio/asistente.png) | <img src="../img/celular/asistente.png" width="200" alt="Assistente no celular"> |

*Capturas em modo de teste (demo): a resposta é um texto fixo que repete a
pergunta. Com um provedor de IA configurado, o assistente responde de verdade.*

**O que você pode perguntar** (exemplos da padaria das capturas):

- "Como marco um pedido como entregue?"
- "Um cliente quer cancelar o pedido, o que acontece com o estoque?"
- "Chegaram 30 pães doces, como somo ao estoque?"
- "Como faço um cupom de 10% para clientes novos que vença no fim do mês?"
- "Escreva a descrição de um pan de muerto (pão doce mexicano) de 500 g, em tom acolhedor e em três linhas."
- "Me ajude a responder a um cliente que o pedido dele chega amanhã à tarde."

Em outros negócios: "Escreva a descrição de uma camiseta de algodão nos tamanhos
P a G" (roupas), "Redija um aviso de que fechamos na segunda-feira para balanço"
(qualquer um) ou "O que quer dizer Pronto para entrega?".

**O que ele não faz**

- **Não vê seus dados.** Não conhece seus pedidos, produtos nem clientes. Se você perguntar
  "quantos pedidos tenho hoje?", ele diz em qual tela ver.
- **Não faz mudanças.** Não confirma pedidos, não muda preços nem cria cupons: ele
  diz os passos e você faz.
- **Não guarda a conversa.** Ela se apaga quando você recarrega a página ou fecha a aba.
- **Pode errar.** Confira o que ele disser, principalmente se tiver a ver com
  dinheiro ou estoque.

> [!WARNING]
> Não escreva dados pessoais de clientes (nome completo, telefone, endereço,
> e-mail). Não é preciso: escreva "o cliente" ou "a cliente". O aviso no alto do
> chat diz para onde vai o que você escreve: para o provedor de IA que a sua
> organização escolheu, ou para o servidor dela, se usar um modelo próprio.

**O que cada perfil vê**

| | Funcionário | Administração |
|---|:-:|:-:|
| Botão **Assistente** quando está ativado | ✓ | ✓ |
| Ajuda com pedidos, produtos, estoque, clientes, cupons e conteúdo | ✓ | ✓ |
| Ajuda com **Aparência** e **Configurações** | | ✓ |
| Botão **Assistente** antes de ser ativado, com o que está faltando | | ✓ |

Se um funcionário perguntar sobre Aparência ou Configurações, o assistente
responde que essa seção não está disponível para a conta dele e que ele deve pedir à
administração.

#### Se não estiver ativado

Os funcionários não veem o botão. A administração vê: ao abrir, aparece "O
assistente ainda não está ativado" e o que falta. Para ativar, quem instalou a
loja adiciona algumas variáveis na hospedagem do painel; os passos, com OpenAI,
Claude, Gemini ou um modelo próprio, estão no
[manual técnico, seção 19](manual-tecnico.md#19-assistente-de-ia).

---

## 10. Adaptar ao seu negócio: exemplos por tipo

O tipo de negócio é escolhido com uma variável (`NEXT_PUBLIC_NICHO`, seção 12) e
muda as categorias, as palavras do formulário e as seções da página do produto.

| Tipo | Categorias de exemplo | A variação se chama | A página do produto mostra | Entrega sugerida |
|---|---|---|---|---|
| `generico` | Novidades, Mais vendidos, Ofertas, Kits | Apresentação | Advertências | Retirada, zonas |
| `alimentos` | Padaria, Despensa, Bebidas, Kits | Apresentação | Ingredientes, tabela nutricional, selos, conteúdo líquido, advertências | Zonas, retirada |
| `ropa` | Feminino, Masculino, Infantil, Acessórios | Tamanho | Advertências | Envio, retirada |
| `artesanias` | Têxteis, Cerâmica, Madeira, Presentes | Modelo | Advertências | Envio, retirada |
| `abarrotes` | Despensa, Bebidas, Limpeza, Petiscos | Apresentação | Ingredientes, tabela nutricional, selos, conteúdo líquido, advertências | Zonas, retirada |
| `belleza` | Pele, Cabelo, Maquiagem, Kits | Apresentação | Ingredientes, selos, conteúdo líquido, advertências | Envio, retirada |

Em todos os tipos, a página do produto também mostra a descrição e **Modo de uso e cuidados**,
se você preencher. A entrega sugerida só é usada se você não definir `NEXT_PUBLIC_ENTREGA`.

### Exemplos de uso

- **Padaria de bairro (alimentos).** Entrega em casa em 5 bairros próximos e
  retirada no local. Sem pagamento online: cobra por transferência ao confirmar.
  Usa um cupom de 10% para clientes novos.
- **Marca de roupas (ropa).** Envio para todo o país por $150 e pagamento online com
  o Mercado Pago. Ativa *Ocultar automaticamente quando acabar* para não vender
  peças sem estoque.
- **Ateliê de cerâmica (artesanias).** Peças únicas com 1 unidade em estoque e
  *Ocultar automaticamente quando acabar*. Envio nacional e retirada no ateliê.
- **Mercadinho (abarrotes).** Retirada e entrega no bairro; os clientes compram
  como convidados. A equipe confere **Pedidos → Pendentes** toda manhã.
- **Produtos de beleza (belleza).** Kits, pagamento com o Stripe e um
  cupom de valor fixo com pedido mínimo ($50 de desconto a partir de $200).

### Como pedir a uma IA que ajude você a editar ou adaptar a loja ao seu negócio

Um assistente de IA (ChatGPT, Claude, Gemini, Copilot ou o que você usar) pode ajudar
a escolher cores, escrever descrições de produtos ou preparar mudanças para
quem programa. Você não precisa saber programar: precisa dar a ele um **bom contexto**.

```mermaid
flowchart LR
  A[1. Explique seu negócio] --> B[2. Diga o que quer mudar]
  B --> C[3. Compartilhe capturas ou arquivos]
  C --> D[4. Peça o resultado em um formato claro]
  D --> E[5. Revise e teste antes de publicar]
```

**1. O que contar**

- O que você vende, para quem e em qual cidade; como entrega e cobra.
- Que você usa a **Tienda Abierta**, uma loja virtual de código aberto.
- O que você quer conseguir ("que fique mais elegante", "que a variação se chame *tamanho*").
- O que não deve mudar (por exemplo, os preços ou o pagamento online).

**2. O que compartilhar**

| Para… | Compartilhe |
|---|---|
| Cores e fontes | Uma captura da sua loja e uma do seu logotipo |
| Descrições de produtos | Nome, preço, apresentação e o que torna o produto especial |
| Ajustes que quem programa vai fazer | Os arquivos indicados no [manual técnico](manual-tecnico.md#18-como-pedir-a-uma-ia-que-ajude-você-a-editar-ou-adaptar-a-loja-ao-seu-negócio) |

> [!WARNING]
> Nunca compartilhe senhas, chaves (`SUPABASE_SERVICE_ROLE_KEY`, chaves do
> Stripe ou do Mercado Pago), o arquivo `.env` nem dados dos seus clientes.

**3. Exemplos de instruções para copiar**

- *Cores*: "Vendo velas artesanais em Oaxaca. Meu logotipo é vinho (#7A2E3B). Uso
  a Tienda Abierta, que tem um editor com 5 cores: destaque, texto, fundo, bordas e
  texto secundário. Proponha os 5 códigos #RRGGBB para que o texto fique fácil de ler
  (contraste de 4,5 para 1 ou mais) e explique cada um."
- *Produtos*: "Escreva nome, frase curta (máximo de 8 palavras) e descrição de 2
  frases para estes 6 produtos da minha loja de cafés especiais: …"
- *Tipo de negócio*: "Quero usar a Tienda Abierta para uma floricultura. Quais
  categorias, nome de variação (tamanho, arranjo…) e formas de entrega você me
  recomenda?"

**4. Antes de publicar**

1. Cole as cores em **Aparência** e confira a prévia: se aparecer um aviso de
   contraste, peça outra opção à IA.
2. Confira preços, nomes e descrições: a IA pode inventar dados.
3. Passe as mudanças de código para quem programa, junto com a lista de revisão do
   manual técnico: elas não são publicadas sem teste.

---

## 11. Exemplos completos de uso

### Exemplo A: pedido com pagamento online

```mermaid
sequenceDiagram
  actor C as Cliente
  participant T as Loja
  participant P as Stripe ou Mercado Pago
  participant B as Banco de dados
  actor E as Equipe no painel
  C->>T: Checkout com "Pagar online agora"
  T->>B: Registra o pedido Pendente, pagamento pendente
  T->>P: Abre a página de pagamento com o total
  C->>P: Paga
  P->>T: Notificação assinada de cobrança aprovada
  T->>B: Confere o valor e marca o pagamento como Pago
  P-->>C: Volta para "Obrigado pela sua compra"
  E->>B: Vê o pagamento Pago e confirma o pedido
  B->>B: Dá baixa no estoque
  E->>B: Em preparação, Pronto, Entregue
```

1. Sofía compra uma **Cesta de presente** e escolhe **Retirar na loja** e
   **Pagar online agora**.
2. Paga na página do Stripe e volta para "Obrigado pela sua compra!".
3. No painel, Mariana vê o pedido com pagamento **Pago**, passa para
   **Confirmado** e depois para **Em preparação**.
4. Quando está pronto, ela marca **Pronto para entrega**; Sofía passa para buscar e o
   pedido fica **Entregue**.

### Exemplo B: pedido com transferência (sem pagamento online)

1. Carmen pede um pão e uma geleia com **Entrega em casa** na Zona Centro e escolhe **SPEI**.
2. O pedido chega como **Pendente**. Mariana escreve para ela com os dados da conta.
3. Carmen faz a transferência; Mariana confere no banco e confirma o pedido.
4. Em preparação → Pronto para entrega → Entregue.

### Exemplo C: um cliente cancela

1. Luis fez um pedido e mudou de ideia. Entra em **Minha conta → Meus pedidos**.
2. Como ainda está **Pendente**, ele cancela pelos detalhes. Fica **Cancelado**.
3. Se já estivesse **Confirmado**, ele teria que escrever para a loja; a equipe
   cancela pelo painel e o estoque volta sozinho.

### Exemplo D: chegou produção nova

1. Restam 3 pacotes de **Granola da casa** e o painel de controle mostra o alerta.
2. Em **Estoque**, Mariana toca em **Ajustar** na granola, soma 30 e escreve
   "Produção de segunda-feira".
3. O alerta some e o produto deixa de mostrar **Últimas unid.** na loja.

---

## 12. Dono da loja: instalar e personalizar sem código

A instalação passo a passo está no README (caminho "Sem programar"). O essencial:

```mermaid
flowchart LR
  A["1. Banco de dados<br/>colar um arquivo no Supabase e Run"] --> B["2. Publicar<br/>botão da Vercel ou do Render e variáveis"]
  B --> C["3. /instalar no painel<br/>conferir a lista e criar sua conta"]
  C --> D["4. Personalizar<br/>produtos, zonas, textos"]
  D --> E["5. Compra de teste<br/>antes de abrir"]
```

### A verificação de `/instalar`

Abra `https://tu-panel/instalar`. A lista marca com **✓** o que está pronto, com **✗** o
que falta e com **!** o que vale a pena conferir: variáveis, banco de dados, conta de
administração, tipo de negócio, entrega, pagamento online, e-mail e aviso de
privacidade. Cada item diz o que fazer.

![Verificação da instalação](../img/instalacion/instalar-1-revision.png)

Enquanto não existir uma conta de administração, aparece embaixo o formulário para
criá-la. Ele pede a **chave de instalação** (a variável `CLAVE_INSTALACION` que
você colocou na hospedagem), seu nome, e-mail e uma senha de 12 caracteres ou mais.

| Formulário | Conta criada |
|---|---|
| ![Criar a primeira conta](../img/instalacion/instalar-2-formulario.png) | ![Conta criada](../img/instalacion/instalar-3-listo.png) |

> [!WARNING]
> Depois de criar sua conta, apague a variável `CLAVE_INSTALACION` da sua hospedagem
> e publique de novo. O formulário não aparece mais quando existe uma conta de
> administração, mas assim não fica uma chave sobrando.

### O que você pode mudar sem programar

| O quê | Onde |
|---|---|
| Tipo de negócio | Variável `NEXT_PUBLIC_NICHO` (`generico`, `alimentos`, `ropa`, `artesanias`, `abarrotes`, `belleza`) |
| Nome, slogan, cidade, e-mail | `NEXT_PUBLIC_NOMBRE_NEGOCIO`, `NEXT_PUBLIC_ESLOGAN`, `NEXT_PUBLIC_CIUDAD`, `NEXT_PUBLIC_CORREO_CONTACTO` |
| Formas de entrega | `NEXT_PUBLIC_ENTREGA` (`zonas`, `recoger`, `envio`, separadas por vírgula) |
| Endereço para retirada | `NEXT_PUBLIC_DIRECCION_TIENDA` |
| Custo do envio e zonas | Painel → **Configurações** |
| Pagamento online | Variáveis do manual técnico, seção 14 |
| Textos e imagens da página inicial | Painel → **Conteúdo** |
| Cores, fontes, cantos, ordem da página inicial | Painel → **Aparência** |
| Dados do aviso de privacidade | `NEXT_PUBLIC_RAZON_SOCIAL`, `NEXT_PUBLIC_DOMICILIO`, `NEXT_PUBLIC_CORREO_PRIVACIDAD` |

Depois de mudar uma variável na sua hospedagem, **publique de novo** (botão
*Redeploy*) para que a mudança apareça. Coloque os mesmos valores na loja e no painel.

> [!IMPORTANT]
> O aviso de privacidade traz um texto de exemplo e mostra um quadro amarelo
> enquanto faltarem seus dados. Preencha as variáveis e peça a um advogado que revise
> o texto antes de vender.

![Aviso de privacidade com o quadro de dados pendentes](../img/escritorio/aviso-privacidad.png)

### Pagamento online: o que você decide

| Decisão | Opções | Recomendação |
|---|---|---|
| Vai usar? | Desativado (padrão) ou ativado | Comece desativado se você já cobra por transferência. |
| Com quem? | Stripe ou Mercado Pago | Cada um cobra uma taxa por venda, que muda com o tempo: confira no site de cada um. |
| Onde publicar a loja? | Vercel, Render ou outra | O plano gratuito da Vercel é para uso não comercial; o Render grátis entra em repouso sem visitas. Detalhes no README. |
| Modo de teste ou real? | Primeiro as chaves de teste | Faça uma compra de teste completa antes de usar as chaves reais. |

---

## 13. Usar no celular

A loja e o painel se adaptam à tela. No celular, o menu abre com
o botão **☰**, no alto à direita.

| Página inicial | Menu da loja | Catálogo | Página do produto |
|---|---|---|---|
| <img src="../img/celular/tienda-inicio.png" width="200" alt="Página inicial no celular"> | <img src="../img/celular/tienda-menu.png" width="200" alt="Menu no celular"> | <img src="../img/celular/tienda-catalogo.png" width="200" alt="Catálogo no celular"> | <img src="../img/celular/tienda-ficha.png" width="200" alt="Página do produto no celular"> |

| Carrinho | Entrega | Pagamento | Pedido recebido |
|---|---|---|---|
| <img src="../img/celular/tienda-carrito.png" width="200" alt="Carrinho no celular"> | <img src="../img/celular/checkout-4-recoger.png" width="200" alt="Escolher a entrega no celular"> | <img src="../img/celular/checkout-7-te-contactamos.png" width="200" alt="Escolher o pagamento no celular"> | <img src="../img/celular/checkout-8-recibido.png" width="200" alt="Pedido recebido no celular"> |

| Minha conta | Meus pedidos | Detalhes | Perfil |
|---|---|---|---|
| <img src="../img/celular/cuenta-inicio.png" width="200" alt="Minha conta no celular"> | <img src="../img/celular/cuenta-pedidos.png" width="200" alt="Meus pedidos no celular"> | <img src="../img/celular/cuenta-pedido-detalle.png" width="200" alt="Detalhes do pedido no celular"> | <img src="../img/celular/cuenta-perfil.png" width="200" alt="Perfil no celular"> |

No painel, as tabelas largas (pedidos, estoque) deslizam para o lado com o dedo.

| Entrar | Menu do painel | Painel de controle | Pedidos |
|---|---|---|---|
| <img src="../img/celular/panel-login.png" width="200" alt="Entrar no painel pelo celular"> | <img src="../img/celular/panel-menu.png" width="200" alt="Menu do painel no celular"> | <img src="../img/celular/panel-inicio.png" width="200" alt="Painel de controle no celular"> | <img src="../img/celular/panel-pedidos.png" width="200" alt="Pedidos no celular"> |

| Detalhes do pedido | Produtos | Estoque | Cupons |
|---|---|---|---|
| <img src="../img/celular/panel-pedido-detalle.png" width="200" alt="Detalhes do pedido do painel no celular"> | <img src="../img/celular/panel-productos.png" width="200" alt="Produtos no celular"> | <img src="../img/celular/panel-inventario.png" width="200" alt="Estoque no celular"> | <img src="../img/celular/panel-cupones.png" width="200" alt="Cupons no celular"> |

> [!TIP]
> Para atender pedidos pelo celular o dia todo, adicione o painel à
> tela inicial pelo navegador ("Adicionar à tela inicial").

---

## 14. Solução de problemas

| O que acontece | Por que costuma acontecer | O que fazer |
|---|---|---|
| O e-mail de confirmação ou de recuperação não chega | Está no spam, ou a loja ainda não configurou o servidor de e-mail | Confira o spam. Enquanto isso, dá para comprar como convidado. Equipe: manual técnico, *E-mail*. |
| "O link do e-mail não é válido ou já expirou" | Já foi usado ou expirou | Peça um novo. |
| "Sua conta não tem acesso ao painel" | A conta não está cadastrada como equipe ou está inativa | A administração faz o cadastro (manual técnico, 4.2). |
| **Configurações** não aparece ou você volta para o início | Sua conta é de funcionário, não de administração | Peça à administração a mudança de perfil. |
| Um produto não aparece na loja | Está desativado, ou acabou com *Ocultar automaticamente quando acabar* ligado | Confira **Produtos** e **Estoque**. |
| O checkout diz que a sua zona não tem entrega | O bairro não está em **Zonas de entrega** | Adicione em **Configurações** ou escolha outra forma de entrega. |
| "Pagar online agora" não aparece | A loja não ativou ou faltam as chaves | Manual técnico, seção 14. |
| Paguei online e o pedido diz "Pendente" | Quem avança o **status do pedido** é a loja; o **pagamento** aparece nos detalhes | Nos detalhes, o pagamento deve dizer **Pago**. Se depois de alguns minutos continuar pendente, a loja confere a notificação do provedor (manual técnico, 14.5). |
| Não consigo confirmar um pedido | O estoque não é suficiente | Ajuste o estoque e confirme de novo. |
| O envio aparece como "grátis" | Não há custo de envio configurado | **Configurações → Custo do envio para todo o país**. |
| Não vejo o botão **Assistente** | Não está ativado (enquanto falta configurar, só a administração vê) | A administração abre para ver o que falta (manual técnico, seção 19). |
| O assistente diz que não conseguiu responder | Falha na conexão com o provedor de IA ou na configuração | Tente daqui a pouco. Se continuar, avise a administração. |
| Mudei uma variável e nada mudou na tela | Falta publicar de novo | *Redeploy* na sua hospedagem, na loja e no painel. |

---

## 15. Perguntas frequentes

**Preciso de conta para comprar?** Não. Você pode comprar como convidado; a conta
só serve para ver seu histórico.

**Posso pagar online?** Se a loja ativou, você verá "Pagar online agora".
Se não, a loja entra em contato para o pagamento.

**A loja vê os dados do meu cartão?** Não. O pagamento online acontece na página do Stripe ou
do Mercado Pago; a loja só recebe o aviso de que o pagamento foi feito.

**O cupom dá desconto no frete?** Não, só nos produtos.

**Posso mudar meu pedido?** Enquanto estiver **Pendente**, você pode cancelar e
fazer outro. Depois disso, escreva para a loja.

**Equipe: posso apagar um pedido?** Não. O certo é cancelar: assim o histórico fica
guardado e as unidades voltam ao estoque.

**Equipe: o assistente vê meus pedidos ou meus clientes?** Não. Ele só sabe como se
usa o painel e o que você escreve; não pode fazer mudanças
([Assistente de IA](#assistente-de-ia)).

**Equipe: como cadastro mais alguém?** A administração faz isso como explica o
manual técnico (4.2), com perfil `staff` ou `admin`.

**Dono: posso mudar as cores e as fontes sem programar?** Sim, em
**Aparência** ([seção 9](#aparência-só-administração)).

**Dono: posso colocar meu logotipo?** A loja mostra a inicial do nome na
cor de destaque. Para um logotipo em imagem, quem programa muda um arquivo
(manual técnico, *Aparência*).

**Dono: uma IA pode me ajudar a adaptar a loja?** Sim, com bom contexto e revisando
antes de publicar ([guia](#como-pedir-a-uma-ia-que-ajude-você-a-editar-ou-adaptar-a-loja-ao-seu-negócio)).

**Dono: quanto custa?** O código é grátis. Você paga, se for o caso, a hospedagem, o
domínio e a taxa do provedor de pagamento online. Detalhes no README.

---

## 16. Glossário

| Palavra | O que significa aqui |
|---|---|
| Loja | As páginas públicas onde os clientes compram. |
| Painel | A parte privada onde a equipe atende os pedidos. |
| Checkout | A tela onde o cliente informa seus dados, escolhe entrega e pagamento e envia o pedido. |
| Convidado | Cliente que compra sem criar conta. |
| Variação | Uma versão de um produto com preço próprio: tamanho, volume, apresentação ou modelo. |
| Kit | Produto que agrupa outros (por exemplo, uma cesta com pão, geleia e granola). |
| Tema | Conjunto de cores, fontes e cantos que se escolhe em **Aparência**. |
| Destaque | Cor principal de botões, links e detalhes. |
| Contraste | Quanto uma cor se distingue de outra. Com pouco contraste, o texto fica difícil de ler. |
| Zona de entrega | Bairro ou área em que a loja entrega em casa. |
| Limite de alerta | Número de unidades a partir do qual aparece "estoque baixo". |
| Cupom | Código de desconto, por porcentagem ou valor fixo. |
| Status do pedido | Em que passo ele está: pendente, confirmado, em preparação, pronto, entregue ou cancelado. |
| Status do pagamento | Se o pagamento online foi confirmado: pendente, pago ou falhou. |
| Pagamento online | Cobrança com cartão na página do Stripe ou do Mercado Pago. |
| SPEI | Transferência bancária no México. |
| Slug | A parte do endereço web que identifica um produto, como `pan-masa-madre`. |
| Tipo de negócio (nicho) | A configuração que adapta palavras, categorias e campos ao seu ramo. |
| Variável de ambiente | Uma configuração que se escreve na hospedagem (Vercel, Render) e que muda a loja sem mexer no código. |
| Redeploy | Publicar a loja de novo para que ela use as variáveis alteradas. |
| Assistente de IA | O chat do painel que explica como usar cada tela e ajuda a redigir textos. |
| `/instalar` | A página do painel que confere a instalação e cria a primeira conta. |

---

## 17. Idiomas

A loja e o painel estão em espanhol, inglês, chinês, japonês, português e
alemão, com variantes para a América Latina, o Reino Unido e Portugal.

**Mudar de idioma.** Escolha o seu no seletor de idioma:

| Onde | Onde fica o seletor |
|---|---|
| Loja | No rodapé, bem no fim da página. |
| Painel | No fim do menu, acima de **Sair** (no celular, dentro do menu ☰). Também abaixo do formulário de entrada do painel e em `/instalar`. |

A página muda na hora. Se você entrou com a sua conta (na loja ou no painel), o
idioma fica salvo nela e acompanha você: em outro navegador ou em outro celular, ele
já aparece assim que você entra. Uma mudança feita em outro dispositivo em que você
já estava conectado chega em alguns minutos (no máximo 10). Sem conta, o navegador
lembra a sua escolha por um ano (cookie `idioma`); em outro navegador, é preciso
escolher de novo.

Quem ainda não escolheu vê o **idioma geral da plataforma**, que a administração muda
em **Painel → Configurações**. Se não houver um, vê o idioma da instalação
(`IDIOMA_POR_DEFECTO`) ou, se ele não estiver definido, espanhol do México.

> [!NOTE]
> Só mudam os textos do sistema: botões, menus e avisos. O que as pessoas
> escrevem (produtos, textos de **Conteúdo**, observações dos pedidos) fica como
> foi escrito, e os preços continuam na moeda da loja. O aviso do Slack vai no
> idioma geral. Os e-mails de conta vão no idioma da instalação: o modelo é um só
> para toda a loja.

A administração não pode mudar o idioma de outra pessoa: cada um escolhe o seu.

**Corrigir uma tradução.** As traduções foram feitas com ajuda de IA e ainda
não foram revisadas por um falante nativo. Se um texto soar estranho ou estiver errado:

1. Abra uma issue no GitHub com o idioma, a tela, o texto que você vê e como
   deveria ficar.
2. Se você sabe editar arquivos, os textos das telas estão em
   `packages/shared/idiomas/<idioma>.json` e os deste manual em `docs/<idioma>/`.
   O passo a passo está no [manual técnico](manual-tecnico.md#20-idiomas).
