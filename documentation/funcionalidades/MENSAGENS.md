# Funcionalidade — Mensagens

As **Mensagens** são as anotações dentro de cada chat. Elas vivem sob o Aggregate Root `Chat` e usam paginação por cursor para manter o histórico estável ao rolar para cima.

---

## Modelo de Domínio e Regras

- **Entidade:** `src/Entity/Mensagem.php` (PK em UUID v7, vinculada a `Chat` com `ON DELETE CASCADE`).
- **Aggregate Root:** `MensagemRepository` é somente leitura. Inserções (`Chat::adicionarMensagem`), edições (`Mensagem::editarConteudo`), fixações (`Mensagem::alternarFixacao`) e remoções (`Chat::removerMensagem` com `orphanRemoval: true`) passam sempre pelo `Chat` persistido via `ChatRepository`.
- **Campos:** `uuid`, `chat`, `conteudo` (`LONGTEXT`, validado até 10.000 caracteres), `fixada`, `editadaEm`, `idOrigem` opcional, `criadoEm`, `atualizadoEm`.
- **Atividade automática:** adicionar uma mensagem atualiza `ultimaAtividadeEm` do chat.
- **Bloqueio de arquivado:** enviar mensagem em chat arquivado lança `ChatException::arquivado()` (`409 Conflict`).

---

## Endpoints da API (`/api/v1/chats/{uuid}/mensagens`)

| Método | Rota | Ação | Retorno |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/chats/{uuid}/mensagens` | Listagem por cursor (`antesDe`, `limite` 1–100, padrão 30) | `200` (`itens`, `proximoCursor`, `temMais`, `limite`) |
| `POST` | `/api/v1/chats/{uuid}/mensagens` | Cria mensagem (`CriarMensagemDTO`) e atualiza `ultimaAtividadeEm` | `201` (`MensagemSerializer`) |
| `PUT` | `/api/v1/chats/{uuid}/mensagens/{mensagemUuid}` | Edita texto (`EditarMensagemDTO`) e preenche `editadaEm` | `200` (`MensagemSerializer`) |
| `DELETE` | `/api/v1/chats/{uuid}/mensagens/{mensagemUuid}` | Remove mensagem pelo Aggregate Root `Chat` | `204 No Content` |
| `PATCH` | `/api/v1/chats/{uuid}/mensagens/{mensagemUuid}/fixar` | Alterna fixação da mensagem | `200` (`MensagemSerializer`) |

**Paginação por cursor:** ordenada por `(criadoEm DESC, uuid DESC)` usando `IDX_MENSAGEM_CHAT_CRIADO_UUID` e consulta `limite + 1`. A justificativa arquitetural (por que não usar número de página) está no ADR de [GUIA-GERAL.md](../guias/GUIA-GERAL.md).

---

## Frontend (`web/features/chats/`)

- **Lista cronológica e rolagem firme:** `ListaMensagens.tsx` + `useMensagens` (`useInfiniteQuery` por cursor) + hook compartilhado `useRolagemHistorico` (preserva a posição de rolagem sem pulo ao carregar mensagens antigas no topo, rola ao fim em novos envios e abre posicionado/destacado quando a URL traz `?mensagem=uuid`).
- **Composer:** `ComposerMensagem.tsx` com `Textarea` `autoresize`, `Enter` envia / `Shift+Enter` quebra linha, rascunho debounced por chat em `localStorage` (`useRascunhoLocal`), envio otimista (`useEnviarMensagem`), botão desabilitado quando vazio e contador visível perto do limite de 10.000 caracteres.
- **Ações da mensagem (`ItemMensagem.tsx`):**
  - **Copiar** para a área de transferência com confirmação visual.
  - **Fixar / Desafixar** otimista (`useAlternarFixacaoMensagem`), refletido imediatamente no `BlocoMensagensFixadas` no topo do chat.
  - **Editar inline** (`Enter` salva, `Esc` cancela) via `useEditarMensagem` otimista, exibindo selo `"editada"` com timestamp no tooltip.
  - **Excluir com desfazer** (sem `window.confirm`) via `useExcluirMensagemComDesfazer` + `toast.desfazer` (janela de 5 segundos antes de confirmar o `DELETE`).
- **Acessibilidade:** ações reveladas por hover e foco de teclado no desktop e sempre visíveis em dispositivos de toque.

