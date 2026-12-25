<!-- fuente: docs/DECISIONES.md f8e8a5874b48 -->
# Decisões padrão

[Español](../DECISIONES.md) · [English](../en/DECISIONES.md) · [简体中文](../zh-CN/DECISIONES.md) · [日本語](../ja/DECISIONES.md) · **Português** · [Deutsch](../de/DECISIONES.md)

> As capturas de tela dos manuais mostram o aplicativo em espanhol. Se alguma frase
> soar estranha, abra uma issue com a correção.

Como a Tienda Abierta vem configurada quando você a instala, e por quê. Todas as decisões
podem ser mudadas; aqui está dito onde.

| # | Decisão | Valor padrão | Onde se muda |
|---|---|---|---|
| 1 | Pagamento online | Desativado | `PAGOS_EN_LINEA` na loja |
| 2 | Tipo de negócio | `generico` | `NEXT_PUBLIC_NICHO` nos dois aplicativos |
| 3 | Entrega | A que o nicho sugere | `NEXT_PUBLIC_ENTREGA` |
| 4 | Custo do envio nacional | 0 (grátis) se não for definido | Painel → Configurações, ou `NEXT_PUBLIC_COSTO_ENVIO` |
| 5 | Primeira conta admin | Só com `CLAVE_INSTALACION` | Variável do painel |
| 6 | Marca sem código | Variáveis `NEXT_PUBLIC_*` | Hospedagem de cada aplicativo |
| 7 | Instalação do banco | Um único arquivo SQL | `supabase/instalacion-completa.sql` |
| 8 | Hospedagem | Quem instala escolhe | README, "Onde publicar" |
| 9 | Aviso de privacidade | Modelo com nota visível | Variáveis de dados legais e revisão de um advogado |
| 10 | Backups automáticos | Desativados | Segredos `RESPALDO_DB_URL` e `RESPALDO_CLAVE` no GitHub ([OPERACION.md](OPERACION.md)) |
| 11 | Identidade visual | Neutra, com o tema Linho | Painel → Aparência |

---

## 1. O pagamento online vem desativado

**Por quê**: cobrar online significa abrir conta em um provedor, aceitar as
taxas e os termos dele e lidar com estornos. Essa decisão é do dono
da loja, não do software. Com o pagamento online desativado, a loja funciona por completo: recebe o
pedido e avisa para que você cobre por fora, que é como muitos comércios começam.

**Como foi pensado para que ativá-lo seja seguro**:
- Se falta uma chave, a loja não cai: continua sem pagamento online e registra isso
  no log (só nomes de variáveis).
- No Stripe, o segredo do webhook é obrigatório: sem ele não há forma segura
  de saber se um pagamento é real. No Mercado Pago ele é recomendado, porque a loja
  sempre confirma o pagamento consultando a API com o token.
- A notificação só marca "Pago" se a assinatura for válida e o valor for exatamente o
  total do pedido.
- A notificação não muda o status do pedido nem o estoque: isso continua passando por
  `cambiar_estado_pedido()` a partir do painel, como em qualquer outro pedido.
- Se não for possível criar a cobrança, o pedido não é apagado: fica pendente.
- Só `fetch` e `node:crypto`, sem SDKs: menos dependências para manter e o
  mesmo padrão para acrescentar outro provedor.

## 2. Nicho genérico por padrão

**Por quê**: o projeto nasceu como uma loja de um ramo muito específico, mas a
maioria de quem a instalar vende outra coisa. Com `generico`, a loja não fala de
ingredientes nem de selos até que o dono escolha um nicho que os use.

- O exemplo de comida continua como nicho `alimentos`, e `seed.sql` traz uma
  padaria com mercearia de exemplo para quem quiser ver a loja cheia no ambiente local.
- Nenhuma coluna foi apagada: os dados que um nicho não usa ficam ocultos, não se
  perdem. Mudar de nicho não quebra nada.
- Foi acrescentado o tipo de produto `simple` sem tirar `shot`, `juice` nem `bundle`
  (migração 006), para não quebrar dados existentes.

## 3. Entrega conforme o nicho

**Por quê**: um mercadinho entrega no próprio bairro; uma loja de roupas ou de artesanato
envia por transportadora para todo o país. Cada nicho sugere o mais comum e
`NEXT_PUBLIC_ENTREGA` substitui a sugestão.

- `generico` sugere `recoger` e `zonas`: o mais simples de operar sem contratar
  transportadora.
- O servidor valida o modo, o endereço e o custo; o navegador só propõe.
- O envio nacional tem custo fixo, não uma cotação com transportadoras: é o
  que um comércio pequeno consegue operar sem integrações. Uma cotação por peso
  ou destino seria uma extensão.
- O cupom dá desconto nos produtos, não no frete: assim o custo da transportadora não
  depende de promoções.

## 4. O custo do envio fica no painel e em uma variável

**Por quê**: o dono quer mudar o custo sem publicar de novo (painel), mas
quem instala quer deixar tudo pronto desde o primeiro dia (variável). O painel tem prioridade
porque é a mudança mais recente e consciente. Vazio nos dois = frete grátis.

## 5. A primeira conta admin precisa de `CLAVE_INSTALACION`

**Por quê**: `/instalar` abre sem sessão (ainda não há contas). Sem uma
chave, qualquer pessoa que encontrasse a URL antes do dono poderia ficar com o
painel. Com a chave:

- Só quem tem acesso à hospedagem (onde se escreve a variável) pode criar
  a primeira conta.
- A comparação é feita em tempo constante e há um limite de tentativas.
- Assim que existe um admin, o formulário some para sempre e a página
  deixa de mostrar detalhes sem sessão de admin.
- Recomenda-se apagar a variável depois.

As demais contas da equipe continuam sendo criadas pelo Supabase (manual técnico,
4.2): acrescentar a gestão de usuários ao painel fica como próximo passo.

## 6. A marca se muda com variáveis `NEXT_PUBLIC_*`

**Por quê**: um empreendedor consegue escrever variáveis no formulário da
hospedagem, mas não editar um arquivo TypeScript. Prioridade: variável > preset do
nicho > valor padrão (documentada em `packages/shared/site-config.ts`).

- Custo: o Next.js copia essas variáveis na compilação, então cada mudança pede uma
  nova publicação. Foi escolhido assim porque não acrescenta consultas ao banco em cada
  página. Os textos que mudam com frequência (página inicial) já ficam no painel
  (*Conteúdo*).
- As cores e as fontes já não ficam aqui: são escolhidas no painel (*Aparência*, veja
  a decisão 11).

## 7. O banco é instalado com um único arquivo SQL

**Por quê**: a CLI do Supabase pede terminal, Docker ou `supabase link`. Colar um
arquivo no SQL Editor qualquer pessoa consegue. O arquivo é gerado a partir das
migrações (não se edita à mão) e o CI confere se ele está atualizado e se roda por completo
em um banco novo, em uma única requisição, como o SQL Editor.

- As migrações continuam sendo a fonte da verdade para programadores
  (`supabase db push`).
- Nenhuma migração usa o valor novo de um enum no mesmo arquivo em que ele é
  criado: o Postgres não permite isso dentro de uma mesma transação, e o SQL Editor
  roda tudo junto.

## 8. Quem instala escolhe a hospedagem

**Por quê**: as condições dos planos gratuitos mudam e nenhum é
perfeito para uma loja que vende (veja o README). O projeto inclui um botão da
Vercel, `render.yaml` para o Render e instruções para a Netlify, e documenta o
que cada um diz hoje, com a fonte, sem recomendar um mais do que o outro.
`netlify.toml` não está incluído porque não serve de forma simples para dois aplicativos no
mesmo repositório.

## 9. O aviso de privacidade é um modelo

**Por quê**: o texto legal depende do que cada negócio faz com os dados e da
lei que se aplica a ele. O projeto dá uma base (LFPDPPP, a lei mexicana de proteção de dados pessoais) com os dados do
negócio em variáveis, mostra uma nota visível enquanto eles não são preenchidos e menciona
o provedor de pagamento quando o pagamento online está ativo. Um advogado sempre deve revisá-lo
antes de vender.

## 10. Backups automáticos desativados

**Por quê:** o backup leva dados pessoais dos seus clientes. O fluxo
`.github/workflows/respaldo.yml` não faz nada até você acrescentar os dois segredos dele;
quando é ativado, criptografa cada backup com uma senha que só você conhece e o
guarda por 7 dias. Use só em um repositório privado. O Supabase Free não faz
backups.


## 11. Identidade visual própria e editor de aparência

O projeto nasceu de uma loja real com marca própria. Para que a versão
aberta não copie essa identidade, ela foi trocada por uma neutra: tema claro "Linho",
fontes livres do Google, marca com a inicial do nome e um catálogo de
exemplo novo (padaria com mercearia). Cada instalação muda a própria aparência sem
programar em **Painel → Aparência** (5 temas, 5 cores, 2 fontes, cantos,
produtos por linha e ordem da página inicial).

- Ela é salva em `app_config` (chave `apariencia`), que já tinha uma lista de
  chaves públicas; a migração 007 acrescenta esta.
- Os valores sempre passam por `normalizarApariencia`: só cores `#RRGGBB` e
  opções fixas chegam ao CSS.
- A loja lê a aparência com uma cópia de 10 segundos para não consultar o
  banco a cada visita.
