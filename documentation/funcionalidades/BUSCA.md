# Funcionalidade — Busca Global

A **Busca Global** encontra mensagens por texto, etiqueta, chat, fixação e período. É sempre restrita ao dono autenticado e devolve um trecho destacável em vez do conteúdo completo, mantendo a resposta leve com paginação por página.

---

## Modelo de Domínio e Regras

- **Entrada:** `src/DataObject/Busca/BuscarMensagensDTO` (`q`, `etiqueta`, `chat`, `fixadas`, `de`, `ate`, `pagina`, `porPagina`), validado por `MapQueryString`.
- **Serviço:** `src/Service/Busca/BuscarMensagensService.php` — valida critérios, normaliza a etiqueta em minúsculas, resolve o chat pelo dono (`404` se não pertencer a ele) e monta o resultado.
- **Consulta:** `MensagemRepository::buscarGlobal()` — `INNER JOIN chat` com `c.dono = usuário` em **todas** as variações, `LIKE` por termo com escape de `%`, `_` e `|` (`ESCAPE '|'`), paginação por página com `Paginator`.
- **Trecho:** `src/Domain/Busca/ExtrairTrechoDomainService.php` — domain service puro que normaliza espaços, localiza o primeiro termo da consulta e devolve até 160 caracteres centrado nele, com `…` nas bordas.
- **Erros previstos:** `BuscaException::criteriosObrigatorios()` (`422`, sem nenhum critério) e `BuscaException::periodoInvalido()` (`422`, `de > ate`).
- **Ordenação:** sempre `criadoEm DESC, uuid DESC`.

---

## Endpoints da API (`/api/v1/busca`)

| Método | Rota | Ação | Retorno |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/busca` | Busca mensagens combinando `q` (até 5 termos AND), `etiqueta`, `chat`, `fixadas` e período `de`/`ate` | `200` paginado (`itens`, `total`, `pagina`, `porPagina`) |

**Contrato completo dos parâmetros, limites e do JSON de resposta:** [BACKEND.md](../stack/BACKEND.md) (seção "Busca global").

**Índices:** conferidos com `EXPLAIN` sobre 1.500 mensagens — acesso via `IDX_CHAT_DONO_*` e PK do chat (`ref`/`const`), `filesort` apenas na ordenação global. `FULLTEXT` fica como evolução por SQL nativo em `src/Infra/` se o volume pedir, sem mudança de contrato.

---

## Frontend (`web/features/`)

- **Rota:** `/app/busca` já registrada em `web/App.tsx` com a página `web/features/busca/Busca.tsx` (placeholder até o tópico 47, que entrega campo, filtros, destaque do trecho e navegação até a mensagem).
- **Atalhos de etiqueta (tópico 45):** `web/shared/components/etiqueta/` — `ChipsEtiqueta` renderiza os chips clicáveis das mensagens (`ItemMensagem`) e `BarraEtiquetas` mostra as etiquetas mais usadas na InicioChats; os dois levam a `/app/busca?etiqueta=<nome>`, deixando o filtro pronto na URL para a tela de busca.
- **Sugestão no editor (tópico 45):** `EditorMensagemMarkdown` detecta `#` no cursor, sugere as etiquetas do usuário (`useEtiquetas`, com `staleTime` de 60 s) e insere no ponto certo; `Enter` confirma, `↑`/`↓` navegam e `Escape` fecha.
- **API:** `web/shared/api/etiquetas.ts` (`GET /api/v1/etiquetas`) e hook `web/shared/hooks/useEtiquetas.ts`.
