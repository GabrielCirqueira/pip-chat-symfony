# Funcionalidade — Chats

Os **Chats** são os espaços temáticos do PipChat onde o usuário organiza notas, ideias e tarefas sem precisar de pastas. Cada chat pertence a um único `Usuario` e possui identidade visual própria (cor da paleta `pip_chart` + emoji).

---

## Modelo de Domínio e Regras

- **Entidade:** `src/Entity/Chat.php` (Aggregate Root de `Mensagem`, PK em UUID v7).
- **Campos:** `uuid`, `dono`, `titulo` (máx. 255), `cor` (`CorChat`: `ardosia`, `azul`, `verde`, `amarelo`, `laranja`, `vermelho`, `rosa`, `roxo`), `emoji` (máx. 32), `fixado`, `arquivadoEm`, `ultimaAtividadeEm`, `criadoEm`, `atualizadoEm` e `idOrigem` opcional.
- **Unicidade de importação:** índice único composto `(dono_id, id_origem)` — duplicidade retorna `409 Conflict` (`ChatException::idOrigemDuplicado`).
- **Isolamento por dono:** toda consulta e mutação resolve o usuário autenticado via `ResolverUsuarioPorTokenService` e filtra por `dono`. Chats inexistentes ou de outro usuário retornam `404 Not Found`.
- **Fixação e arquivamento:** métodos de intenção `alternarFixacao()`, `arquivar()`, `restaurar()` e `alternarArquivamento()`. Chats arquivados bloqueiam novas mensagens com `409 Conflict` (`ChatException::arquivado`).

---

## Endpoints da API (`/api/v1/chats`)

| Método | Rota | Ação | Retorno |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/chats` | Lista chats paginados (`ordenacao`, `incluirArquivados`, `somenteArquivados`, `pagina`, `porPagina`), fixados primeiro | `200` paginado (`ChatSerializer`) |
| `GET` | `/api/v1/chats/{uuid}` | Busca chat do dono com contagem e última mensagem | `200` (`ChatSerializer`) |
| `POST` | `/api/v1/chats` | Cria novo chat (`CriarChatDTO`) | `201` (`ChatSerializer`) |
| `PUT` | `/api/v1/chats/{uuid}` | Atualiza título, cor e emoji (`EditarChatDTO`) | `200` (`ChatSerializer`) |
| `DELETE` | `/api/v1/chats/{uuid}` | Exclui chat e mensagens em cascata | `204 No Content` |
| `PATCH` | `/api/v1/chats/{uuid}/fixar` | Alterna fixação do chat | `200` (`ChatSerializer`) |
| `PATCH` | `/api/v1/chats/{uuid}/arquivar` | Alterna arquivamento/restauração do chat | `200` (`ChatSerializer`) |

**Arquitetura backend:** `ChatController` → `ChatFeature` → Services atômicos em `src/Service/Chat/` → `ChatRepository` + `MensagemRepository` (contagem e última mensagem carregadas em lote sem N+1) → `ChatSerializer`.

---

## Frontend (`web/features/chats/`)

- **Rotas autenticadas (`AppLayout` + `RotaProtegida` + `useSEO({ noindex: true })`):**
  - `/app` → `InicioChats.tsx` (grade responsiva de `CartaoChat` com cor via `corDoChat`, fixados primeiro, filtro **Ativos / Arquivados**, **ordenador por Atividade / Data de criação / Nome (A–Z)** com a escolha lembrada em `localStorage` via `usePreferenciaLocal`, botão **Nova nota**, atalho **Retomar o último chat**, contadores discretos de notas totais e da semana).
  - `/app/chats/:uuid` → `TelaChat.tsx` (cabeçalho colorido, bloco de mensagens fixadas, lista cronológica e composer).
- **Criar e editar:** `FormularioChatModal.tsx` usando `DialogOuDrawer` (Dialog no desktop, Drawer no celular), validação Zod (`esquemaFormularioChat`), 8 cores e 24 emojis curados. Ao criar, abre o novo chat automaticamente.
- **Hooks TanStack Query (`web/features/chats/hooks/`):** `useChats`, `useChat`, `useCriarChat`, `useEditarChat`, `useExcluirChat`, `useAlternarFixacaoChat`, `useAlternarArquivamentoChat` (otimistas com rollback e toasts) e `useMoverMensagem` (move nota para outro chat).
- **Seed de desenvolvimento:** `php bin/console app:seed` cria 8 chats de exemplo (um por cor) para `user@projeto.com` de forma idempotente via `PopularChatsExemploService`.

