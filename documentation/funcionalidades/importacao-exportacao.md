# Importação e Exportação

Esta página documenta o ciclo completo de backup do PipChat: exportação em formato JSON versão 2 e importação tolerante a falhas com mesclagem idempotente a partir de três formatos de origem.

## Endpoints

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/v1/exportacao` | Exporta todos os chats, mensagens e etiquetas do usuário autenticado em JSON versão 2 |
| `GET` | `/api/v1/chats/{uuid}/exportacao` | Exporta um único chat do usuário autenticado em JSON versão 2 |
| `POST` | `/api/v1/importacoes` | Importa um lote de chats e mensagens de forma idempotente, retornando contagens e falhas por item |

Todas as rotas exigem JWT e operam estritamente sobre o dono autenticado.

---

## Formatos aceitos na importação

O normalizador do frontend (`normalizarBackup` em `web/features/importacao/utils.ts`, validado com Zod) reconhece automaticamente três formatos e os converte para o payload de lote aceito por `POST /api/v1/importacoes`.

### 1. PipChat versão 2 (formato nativo de exportação)

Gerado por `GET /api/v1/exportacao` e `GET /api/v1/chats/{uuid}/exportacao`, salvo como `pipchat-backup-AAAA-MM-DD.json`.

```json
{
  "versao": 2,
  "exportadoEm": "2026-12-04T14:30:00+00:00",
  "chats": [
    {
      "uuid": "0194b1e0-1234-7000-8000-000000000001",
      "idOrigem": "chat-antigo-1",
      "titulo": "Ideias",
      "cor": "roxo",
      "emoji": "💡",
      "fixado": true,
      "arquivado": false,
      "arquivadoEm": null,
      "ultimaAtividadeEm": "2026-12-04T14:00:00+00:00",
      "criadoEm": "2026-11-01T10:00:00+00:00",
      "atualizadoEm": "2026-12-04T14:00:00+00:00",
      "mensagens": [
        {
          "uuid": "0194b1e0-1234-7000-8000-000000000010",
          "idOrigem": "msg-antiga-1",
          "conteudo": "Revisar proposta #trabalho",
          "fixada": false,
          "editadaEm": null,
          "criadoEm": "2026-12-04T14:00:00+00:00",
          "atualizadoEm": "2026-12-04T14:00:00+00:00",
          "etiquetas": ["trabalho"]
        }
      ]
    }
  ]
}
```

Quando `idOrigem` é `null` no backup v2, o normalizador utiliza o `uuid` original como `idOrigem` para garantir idempotência em reimportações.

### 2. PipChat antigo (versão `1.0.0`)

Suporta tanto chaves em português quanto em inglês (`version`/`versao`, `name`/`title`/`titulo`, `messages`/`mensagens`, `text`/`content`/`conteudo`, `createdAt`/`timestamp`/`criadoEm`, `pinned`/`fixado`, `archived`/`arquivado`). Também aceita mensagens embutidas em cada chat ou em uma coleção separada no topo (`messages`/`mensagens` como array com `chatId` ou mapa por `chatId`).

```json
{
  "versao": "1.0.0",
  "exportadoEm": "2025-08-15T18:20:00.000Z",
  "chats": [
    {
      "id": "chat-1",
      "name": "Notas rápidas",
      "color": "purple",
      "emoji": "📝",
      "pinned": false,
      "createdAt": 1755282000000,
      "messages": [
        {
          "id": "msg-1",
          "text": "Comprar café #casa",
          "createdAt": 1755282060000
        }
      ]
    }
  ]
}
```

### 3. Conteúdo bruto do `localStorage` (`pipchat-storage`)

Aceita tanto o objeto salvo diretamente pelo Zustand (`{ "state": { "chats": [...] }, "version": 0 }`) quanto um JSON contendo a chave `"pipchat-storage"` (como string JSON serializada ou objeto).

```json
{
  "state": {
    "chats": [
      {
        "id": "local-chat-1",
        "title": "Estudos",
        "messages": [
          {
            "id": "local-msg-1",
            "content": "Ler capítulo 3 #estudos",
            "timestamp": 1755282120000
          }
        ]
      }
    ]
  },
  "version": 0
}
```

---

## Regras de mesclagem e idempotência

1. **Somente mescla, nunca apaga:** nenhum chat, mensagem ou etiqueta existente na conta é removido ou sobrescrito pela importação.
2. **Chave de deduplicação (`idOrigem`):**
   - Chats são buscados em lote por `(dono, idOrigem)`. Se o chat já existe, é contabilizado em `chatsExistentes` e preservado intacto (título, cor, emoji, fixação e arquivamento existentes não são sobrescritos), mas novas mensagens do backup são mescladas nele.
   - Mensagens são verificadas por `(chat, idOrigem)`. Se a mensagem já existe no chat, é contabilizada em `mensagensExistentes` e ignorada sem duplicação.
3. **Cores em rodízio:** quando o chat importado não informa cor (ou traz uma cor fora do enum `CorChat`), o backend atribui automaticamente cores em rodízio entre todos os valores de `CorChat`, respeitando o parâmetro `indiceCorInicial` para continuidade entre lotes. Emoji ausente assume `💬`.
4. **Etiquetas automáticas:** `#etiquetas` presentes no conteúdo das mensagens importadas são extraídas e sincronizadas usando cache em memória no lote antes do único `flush()`, evitando duplicidade no índice único `(dono_id, nome)`.
5. **Preservação de datas históricas:** `criadoEm`, `arquivadoEm`, `editadaEm` e `ultimaAtividadeEm` informados em ISO-8601 ou timestamp Unix (segundos ou milissegundos) são preservados nos registros criados.
6. **Persistência em lote:** `ImportarChatsService` acumula as alterações do lote e executa um único `flush()` ao final.

---

## Limites por lote (`POST /api/v1/importacoes`)

| Campo | Limite | Erro quando excedido |
| :--- | :--- | :--- |
| `chats` | mínimo `1`, máximo `50` por lote | HTTP `422` |
| `chats[].mensagens` | máximo `500` mensagens por chat no lote | HTTP `422` |
| `chats[].titulo` | máximo `255` caracteres | HTTP `422` |
| `chats[].idOrigem` / `mensagens[].idOrigem` | máximo `255` caracteres | HTTP `422` |
| `mensagens[].conteudo` | máximo `10000` caracteres | HTTP `422` |
| `indiceCorInicial` | inteiro `>= 0` (padrão `0`) | HTTP `422` |

O frontend fraciona automaticamente envios grandes em lotes menores e divide chats com mais de 450 mensagens em múltiplos lotes com o mesmo `idOrigem`, permitindo que o backend mescle todas as mensagens sem exceder o limite.

---

## Contrato de entrada e relatório de resultado

### Requisição (`POST /api/v1/importacoes`)

```json
{
  "indiceCorInicial": 0,
  "chats": [
    {
      "titulo": "Projeto X",
      "cor": null,
      "emoji": "🚀",
      "idOrigem": "chat-1",
      "fixado": false,
      "arquivado": false,
      "arquivadoEm": null,
      "criadoEm": "2026-01-10T12:00:00Z",
      "ultimaAtividadeEm": "2026-01-10T12:30:00Z",
      "mensagens": [
        {
          "conteudo": "Primeira nota #projeto",
          "idOrigem": "msg-1",
          "fixada": false,
          "editadaEm": null,
          "criadoEm": "2026-01-10T12:30:00Z"
        }
      ]
    }
  ]
}
```

### Resposta (`200 OK`)

Falhas esperadas de domínio por item (título vazio, conteúdo vazio, data malformada, etiqueta inválida) são capturadas individualmente sem interromper o restante do lote e devolvidas em `falhas`:

```json
{
  "success": true,
  "data": {
    "chatsCriados": 1,
    "chatsExistentes": 0,
    "chatsIgnorados": 0,
    "mensagensCriadas": 1,
    "mensagensExistentes": 0,
    "mensagensIgnoradas": 0,
    "falhas": [
      {
        "tipo": "mensagem",
        "indice": 1,
        "identificador": "Projeto X · msg-2",
        "motivo": "O conteúdo da mensagem não pode ser vazio."
      }
    ]
  }
}
```

Na tela `/app/importacao`, o relatório exibe as seis contagens, lista todas as falhas registradas e oferece o botão **Tentar novamente o que falhou** para reenviar apenas os chats afetados.
