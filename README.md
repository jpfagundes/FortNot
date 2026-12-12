# FortNot

Avisa no Discord quando um item que você quer (skin, emote, música...) aparece na loja do Fortnite.

Todo dia um job no GitHub Actions consulta a loja pela [Fortnite-API](https://fortnite-api.com), compara com a sua lista de favoritos e manda uma mensagem num canal do Discord. Não precisa de servidor ligado nem de banco de dados na nuvem.

## Como funciona

```
GitHub Actions (todo dia)
        │
        ▼
 favorites.json ──► compara com a loja do dia ◄── fortnite-api.com/v2/shop
                              │
                              ▼
                  webhook do Discord (se houver aviso)
```

### Quando o FortNot avisa

Cada oferta da loja informa quando entrou (`inDate`) e quando sai (`outDate`). Para não repetir a mesma mensagem todos os dias, o FortNot avisa só em dois momentos:

| Situação | Aviso |
|---|---|
| O item entrou na loja hoje | 🆕 **Chegaram na loja**, com a data em que ele sai |
| Hoje é o último dia do item | ⏰ **Último dia na loja** |
| O item entra e sai no mesmo dia | 🆕 Chegou, **só hoje** |
| Dias intermediários | nenhum aviso |

Exemplo de mensagem:

```
🛒 FortNot · loja de 12/12

🆕 Chegaram na loja
• Raphael (fica até 16/12 às 20h59)

⏰ Último dia na loja
• Arctic Hardcase (sai hoje às 20h59)

Horários de Brasília.
```

Se um item está em mais de uma oferta (sozinho e dentro de um pacote, por exemplo), vale a entrada mais antiga e a saída mais tardia.

## Tecnologias

- Node.js 20 + TypeScript
- Axios (Fortnite-API e webhook do Discord)
- Express + Prisma + SQLite (API local opcional para gerenciar favoritos)
- GitHub Actions (agendamento diário)

## Estrutura

```
.github/workflows/check-fortnite.yml   job diário
favorites.json                          lista de favoritos usada pelo job
prisma/schema.prisma                    modelo do banco local
src/
  cron.ts                               ponto de entrada do job
  server.ts / index.ts                  API local (Express)
  routes/, controllers/                 rotas /favorites
  services/
    check-favorites.ts                  compara a loja com os favoritos e decide os avisos
    fortnite-service.ts                 busca a loja na Fortnite-API
    notify-service.ts                   monta e envia a mensagem para o Discord
    favorites-file.ts                   lê o favorites.json
    favorites-service.ts                CRUD de favoritos no banco local
  types/fortnite.ts                     tipos da resposta da API
```

## Configurando no GitHub

1. Faça um fork ou clone deste repositório e envie para o seu GitHub.
2. No Discord, crie um webhook no canal desejado (**Editar canal → Integrações → Webhooks**) e copie a URL.
3. No GitHub, vá em **Settings → Secrets and variables → Actions** e crie o secret `DISCORD_WEBHOOK` com essa URL.
4. Edite o `favorites.json` com os seus itens e faça commit.

Pronto. O workflow roda sozinho todo dia, e também pode ser disparado manualmente em **Actions → Check Fortnite Store → Run workflow**.

### Favoritos

O `favorites.json` é uma lista com o nome do item **em inglês**, exatamente como aparece na loja (maiúsculas e minúsculas não importam):

```json
[
  { "name": "Kratos", "type": "skin" },
  { "name": "Dynamic Shuffle", "type": "emote" }
]
```

O campo `type` serve só para organizar; a comparação usa apenas o `name`.

## Rodando localmente

Pré-requisito: Node.js 20 ou superior.

```bash
npm install
```

Crie um arquivo `.env` na raiz:

```env
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
DATABASE_URL=file:./dev.db
# opcional: a rota da loja funciona sem chave
FORT_API_KEY=
```

Comandos:

| Comando | O que faz |
|---|---|
| `npm run build` | compila o TypeScript para `dist/` |
| `npm run cron` | roda a checagem uma vez usando o `favorites.json` (o mesmo que o job faz) |
| `npm run dev` | sobe a API local com recarga automática |
| `npm start` | sobe a API local compilada |

### API local (opcional)

Para usar a API, crie o banco SQLite com `npx prisma migrate dev`. A API sobe na porta 3000:

| Método | Rota | Corpo | Descrição |
|---|---|---|---|
| `GET` | `/favorites` | | lista os favoritos |
| `POST` | `/favorites` | `{ "name": "Kratos", "type": "skin" }` | adiciona um favorito |
| `DELETE` | `/favorites/:id` | | remove um favorito |

> O banco local e o `favorites.json` são independentes. O job do GitHub Actions lê **apenas** o `favorites.json`, então favoritos adicionados pela API local não chegam ao aviso diário.

## Observações

- **Horário:** o job está agendado para 00:05 UTC (21h05 em Brasília), logo depois da troca da loja. O GitHub costuma atrasar jobs agendados em horários de pico, às vezes em várias horas. Isso não afeta o resultado, porque o FortNot usa a data da própria loja, não o relógio.
- **Dia sem execução:** se o job falhar ou não rodar num dia, o aviso de entrada daquele dia se perde, mas o aviso de último dia continua valendo.
- **Primeira execução:** itens que já estavam na loja antes do FortNot começar a rodar só geram aviso no último dia deles.

## Licença

ISC
