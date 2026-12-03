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

### ⏳ Tópico 43 — Checklists interativos
- **Status**: Pendente

### ⏳ Tópico 44 — Etiquetas no backend
- **Status**: Pendente

### ⏳ Tópico 45 — Etiquetas no frontend
- **Status**: Pendente

### ⏳ Tópico 46 — API de busca global
- **Status**: Pendente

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
