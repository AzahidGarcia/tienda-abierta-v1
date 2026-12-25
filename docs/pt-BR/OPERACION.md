<!-- fuente: docs/OPERACION.md d5f7fd9def5c -->
# Operação: backups, monitoramento e recuperação

[Español](../OPERACION.md) · [English](../en/OPERACION.md) · [简体中文](../zh-CN/OPERACION.md) · [日本語](../ja/OPERACION.md) · **Português** · [Deutsch](../de/OPERACION.md)

> As capturas de tela dos manuais mostram o aplicativo em espanhol. Se alguma frase
> soar estranha, abra uma issue com a correção.

Guia curto para quem mantém uma instalação em produção. Releia uma vez
por mês e depois de qualquer incidente.

## 1. Backups do banco de dados

O Supabase só faz backups diários automáticos nos planos pagos, e a
recuperação para um ponto exato no tempo (PITR) é um complemento à parte. No plano
gratuito **não há backups**: faça os seus.

Backup manual (precisa da string de conexão de *Project Settings → Database*):

```bash
# Esquema e dados separados, comprimidos e com data
pg_dump "$DB_URL" --schema=public --schema-only -Fc -f "respaldo_esquema_$(date +%F).dump"
pg_dump "$DB_URL" --schema=public --data-only   -Fc -f "respaldo_datos_$(date +%F).dump"
```

- Guarde os backups **criptografados** (por exemplo `gpg -c archivo.dump`) e fora
  do Supabase. Eles contêm nomes, telefones e endereços de clientes: nunca em um repositório, em um chat ou em uma
  pasta compartilhada sem criptografia.
- As imagens de produtos no Storage não entram no
  `pg_dump`. Baixe-as com a CLI do Supabase ou pelo painel dele.
- Frequência sugerida: diária se houver movimento todo dia; no mínimo semanal.
- Mantenha 4 semanais e 3 mensais; apague os mais antigos.


### Backup automático com o GitHub (opcional)

O repositório traz `.github/workflows/respaldo.yml`. Ele vem **desativado**: não faz
nada até você acrescentar dois segredos em *Settings > Secrets and variables > Actions*:

- `RESPALDO_DB_URL`: a string de conexão do Supabase (*Connect > Session pooler*).
- `RESPALDO_CLAVE`: uma senha longa para criptografar (guarde-a em um gerenciador de
  senhas; sem ela não dá para abrir o backup).

Todo dia ele faz `pg_dump`, criptografa com `gpg` e deixa o arquivo por 7 dias como *artifact* do
run (Actions > Respaldo > o run do dia > *respaldo-cifrado*). Use só em um
repositório **privado** e baixe os backups que quiser guardar por mais tempo.
Para abrir um: `gpg -d respaldo_AAAA-MM-DD.dump.gpg > respaldo.dump` e depois
`pg_restore`. Não inclui as imagens do Storage.

## 2. Testar se o backup serve (todo mês)

Um backup que nunca foi restaurado não está testado.

```bash
supabase start && supabase db reset          # banco local vazio com as migrações
pg_restore --data-only --disable-triggers -d "$LOCAL_DB_URL" respaldo_datos_AAAA-MM-DD.dump
psql "$LOCAL_DB_URL" -c "select count(*) from orders; select count(*) from customers;"
```

## 3. Se algo quebrar

1. **Contenha:** se houver um vazamento ou um acesso indevido, desative a conta do
   painel (`staff_profiles.is_active = false`) e troque as chaves no Supabase
   (*Project Settings → API*) e o webhook do Slack, se ele foi exposto.
2. **Avalie:** confira `inventory_adjustments` e `notification_log`, e os logs
   da Vercel e do Supabase (*Logs → API / Auth / Postgres*).
3. **Restaure** só o necessário a partir do backup mais recente.
4. **Avise:** a LFPDPPP (lei mexicana de proteção de dados pessoais) manda informar imediatamente as pessoas afetadas
   quando uma violação de dados afetar seus direitos de forma significativa.
5. **Anote** o que aconteceu e o que mudou, para que não se repita.

## 4. Monitoramento mínimo

| O quê | Como |
|---|---|
| O site responde | Um monitor externo gratuito (UptimeRobot, Better Stack) na loja (`/`) e no painel (`/login`) a cada 5 min. |
| Erros do servidor | Logs da Vercel; para alertas, conecte o Sentry ou um *log drain*. |
| Uso do banco | *Supabase → Reports*: conexões, CPU e tamanho. |

## 5. Retenção de dados pessoais

O sistema ainda não apaga dados de forma automática. Enquanto isso:

- Pedidos de convidados: guarde nome, telefone e endereço só pelo tempo
  necessário para faturamento e esclarecimentos (sugestão: 2 anos) e depois
  anonimize-os.
- `notification_log`: limpe o que tiver mais de 6 meses.
- Atenda as solicitações ARCO (acesso, retificação, cancelamento e oposição, pela lei mexicana) que chegarem ao e-mail de
  `NEXT_PUBLIC_CORREO_PRIVACIDAD` (o e-mail do aviso de privacidade) em no máximo 20 dias úteis.
