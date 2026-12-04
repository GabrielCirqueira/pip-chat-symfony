# Progresso do Roadmap — Feature 3 (Recursos avançados, importação e entrega)

> Detalhamento dos tópicos 41 ao 60.

---

### ✅ Tópico 41 — Markdown nas mensagens
- **Status**: Concluído
- **Implementação**: componente `ConteudoMarkdown` em `web/shared/components/markdown/` usando `react-markdown`, `remark-gfm` e `remark-breaks` (preservando quebras de linha de notas antigas), com todos os elementos mapeados para componentes Chakra UI (`Text`, `Heading`, `Link`, `List`, `Code`, `Separator`, `Table`, `Checkbox`, `Box`), zero HTML bruto (sem risco de XSS) e validação de esquema de URL em links abrindo em nova aba com `rel="noopener noreferrer"`. Integrado em `ItemMensagem`.
- **Arquivos**: `web/shared/components/markdown/ConteudoMarkdown.tsx`, `web/shared/components/markdown/index.ts`, `web/features/chats/components/ItemMensagem.tsx`, `package.json`, `package-lock.json`

---

### ✅ Tópico 42 — Editor com barra de formatação
- **Status**: Concluído
- **Implementação**: `EditorMensagemMarkdown` reutilizado tanto para criar (`ComposerMensagem`) quanto para editar inline (`ItemMensagem`), com barra mínima de formatação (negrito, itálico, lista, checklist e link), atalhos `Ctrl+B`, `Ctrl+I` e `Ctrl+K`, e função pura `aplicarFormatacaoMarkdown` em `markdownEditorUtils.ts` tratando inserção no cursor, texto selecionado e alternância de marcadores, sem painel dividido.
- **Arquivos**: `web/features/chats/components/EditorMensagemMarkdown.tsx`, `web/features/chats/markdownEditorUtils.ts`, `web/features/chats/components/ComposerMensagem.tsx`, `web/features/chats/components/ItemMensagem.tsx`

---

### ✅ Tópico 43 — Checklists interativos
- **Status**: Concluído
- **Implementação**: Domain Service puro `AlternarItemChecklistDomainService` em `src/Domain/Mensagem/` alternando o N-ésimo item `- [ ]` / `- [x]` ignorando blocos de código cercados; DTO `AlternarChecklistDTO`, Service `AlternarChecklistMensagemService` e endpoint `PATCH /api/v1/mensagens/{uuid}/checklist` (verificando dono via `Chat::isPertenceAoUsuario`). No frontend, `ConteudoMarkdown` renderiza checkboxes Chakra interativos indexados e `useAlternarChecklistMensagem` aplica atualização otimista com rollback em caso de erro.
- **Arquivos**: `src/Domain/Mensagem/AlternarItemChecklistDomainService.php`, `src/DataObject/Mensagem/AlternarChecklistDTO.php`, `src/Service/Mensagem/AlternarChecklistMensagemService.php`, `src/Feature/Mensagem/MensagemFeature.php`, `src/Controller/Mensagem/MensagemController.php`, `src/Entity/Chat.php`, `src/Entity/Mensagem.php`, `src/Exception/Mensagem/MensagemException.php`, `web/shared/components/markdown/ConteudoMarkdown.tsx`, `web/features/chats/markdownEditorUtils.ts`, `web/features/chats/api.ts`, `web/features/chats/hooks/useAlternarChecklistMensagem.ts`, `web/features/chats/components/ItemMensagem.tsx`, `web/features/chats/components/ListaMensagens.tsx`, `web/features/chats/TelaChat.tsx`

---

### ✅ Tópico 44 — Etiquetas no backend
- **Status**: Concluído
- **Implementação**: entidade `Etiqueta` (UUID v7, dono, nome normalizado em minúsculas, índice único `(dono_id, nome)` e relação N:N `mensagem_etiqueta` com `ON DELETE CASCADE`), migration gerada via `make doctrine-diff` (`Version20261203195214`). Domain Service puro `ExtrairEtiquetasDomainService` em `src/Domain/Etiqueta/` extraindo `#nome` seguido de letra e ignorando títulos markdown, números, código e URLs. Sincronização automática via `SincronizarEtiquetasMensagemService` ao criar e editar mensagens, hidratação em lote sem N+1 no `MensagemRepository`, `etiquetas` no `MensagemSerializer` e endpoint `GET /api/v1/etiquetas` (`EtiquetaController`, `ListarEtiquetasService`, `EtiquetaSerializer`).
- **Arquivos**: `src/Entity/Etiqueta.php`, `src/Entity/Mensagem.php`, `src/Domain/Etiqueta/ExtrairEtiquetasDomainService.php`, `src/Exception/Etiqueta/EtiquetaException.php`, `src/DataObject/Etiqueta/CriarEtiquetaDTO.php`, `src/DataObject/Etiqueta/ResumoEtiquetaDTO.php`, `src/Repository/EtiquetaRepository.php`, `src/Repository/MensagemRepository.php`, `src/Service/Etiqueta/SincronizarEtiquetasMensagemService.php`, `src/Service/Etiqueta/ListarEtiquetasService.php`, `src/Serializer/Etiqueta/EtiquetaSerializer.php`, `src/Serializer/Mensagem/MensagemSerializer.php`, `src/Controller/Etiqueta/EtiquetaController.php`, `src/Service/Mensagem/CriarMensagemService.php`, `src/Service/Mensagem/EditarMensagemService.php`, `migrations/Version20261203195214.php`, `documentation/stack/BACKEND.md`

---

### ✅ Tópico 45 — Etiquetas no frontend
- **Status**: Concluído
- **Implementação**: chips de etiqueta neutros (fundo `bg.subtle`, borda `border.muted`, sem cor do chat) clicáveis em `ItemMensagem`, que levam a `/app/busca?etiqueta=<nome>` deixando o filtro pronto na URL; `BarraEtiquetas` com as etiquetas mais usadas na InicioChats (mesmo caminho); sugestão automática ao digitar `#` no `EditorMensagemMarkdown`, com popover ancorado no editor, filtro por prefixo, navegação `↑`/`↓`, `Enter` para inserir e `Escape` para fechar, inserindo no ponto do cursor. Infra em `web/shared/`: tipos `Etiqueta`/`EtiquetaResumo`, `listarEtiquetas` (`GET /api/v1/etiquetas`), hook `useEtiquetas` (TanStack Query, `staleTime` de 60 s) e componentes `ChipsEtiqueta`/`BarraEtiquetas`.
- **Arquivos**: `web/shared/types/etiqueta.ts`, `web/shared/api/etiquetas.ts`, `web/shared/hooks/useEtiquetas.ts`, `web/shared/components/etiqueta/ChipsEtiqueta.tsx`, `web/shared/components/etiqueta/BarraEtiquetas.tsx`, `web/features/chats/components/EditorMensagemMarkdown.tsx`, `web/features/chats/components/ItemMensagem.tsx`, `web/features/chats/InicioChats.tsx`

---

### ✅ Tópico 46 — API de busca global
- **Status**: Concluído
- **Implementação**: `GET /api/v1/busca` (`BuscaController`) com `BuscarMensagensDTO` (`q`, `etiqueta`, `chat`, `fixadas`, `de`, `ate`, `pagina`, `porPagina` via `MapQueryString`), restrito ao dono em toda consulta (`INNER JOIN chat` + `c.dono`), chat de outro dono respondendo `404`. `q` é dividido em até 5 termos combinados por `AND` com `LIKE` e escape de `%`, `_` e `|` (`ESCAPE '|'`); período `de`/`ate` em `AAAA-MM-DD` com `ate` cobrindo o dia inteiro. `ExtrairTrechoDomainService` devolve trecho de até 160 caracteres centrado no primeiro termo; `BuscaException` cobre `422` sem critérios e período inválido. Paginação por página com `Paginator`, ordenação `criadoEm DESC, uuid DESC`. Índices conferidos com `EXPLAIN` em 1.500 mensagens (acesso `ref`/`const`, `filesort` só na ordenação global; `FULLTEXT` como evolução). Documentado em `BACKEND.md` e na nova página `documentation/funcionalidades/BUSCA.md`.
- **Arquivos**: `src/Controller/Busca/BuscaController.php`, `src/Service/Busca/BuscarMensagensService.php`, `src/Domain/Busca/ExtrairTrechoDomainService.php`, `src/DataObject/Busca/BuscarMensagensDTO.php`, `src/DataObject/Busca/ResultadoBuscaDTO.php`, `src/DataObject/Busca/ResultadoItemBuscaDTO.php`, `src/Serializer/Busca/BuscaSerializer.php`, `src/Exception/Busca/BuscaException.php`, `src/Repository/MensagemRepository.php`, `documentation/stack/BACKEND.md`, `documentation/funcionalidades/BUSCA.md`

---

### ⏳ Tópico 47 — Tela de busca com destaque
- **Status**: Pendente

### ⏳ Tópico 48 — Paleta de comandos Ctrl+K
- **Status**: Pendente

### ⏳ Tópico 49 — Mover mensagens e ordenar chats
- **Status**: Pendente

### ⏳ Tópico 50 — Picture-in-Picture em janela real
- **Status**: Pendente

### ⏳ Tópico 51 — Picture-in-Picture ao vivo e fallback
- **Status**: Pendente

### ⏳ Tópico 52 — Exportação de dados
- **Status**: Pendente

### ⏳ Tópico 53 — Importação no backend
- **Status**: Pendente

### ⏳ Tópico 54 — Importação no frontend com prévia
- **Status**: Pendente

### ⏳ Tópico 55 — Configurações e conta
- **Status**: Pendente

### ⏳ Tópico 56 — Polimento visual e animações
- **Status**: Pendente

### ⏳ Tópico 57 — Primeiro acesso e onboarding
- **Status**: Pendente

### ⏳ Tópico 58 — Responsividade e acessibilidade
- **Status**: Pendente

### ⏳ Tópico 59 — Desempenho, segurança e robustez
- **Status**: Pendente

### ⏳ Tópico 60 — Entrega e checklist final
- **Status**: Pendente
