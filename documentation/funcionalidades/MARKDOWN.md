# Funcionalidade — Markdown, editor e checklists

As notas aceitam markdown. Quem não conhece a sintaxe usa a barra de formatação; quem conhece digita direto. Itens de checklist podem ser marcados na própria leitura, sem abrir a edição.

---

## Renderização (tópico 41)

- **Componente:** `ConteudoMarkdown` (`web/shared/components/markdown/`), com `react-markdown`, `remark-gfm` (tabelas, riscado, checklists) e `remark-breaks` (cada quebra de linha vira quebra, como nas notas do sistema antigo).
- **Segurança:** HTML bruto desligado. Cada elemento é mapeado para um componente Chakra (`Text`, `Heading`, `Link`, `List`, `Code`, `Table`, `Checkbox`), então não há HTML cru nem risco de XSS. Links só com `http`, `https`, `mailto` ou caminho relativo; abrem em nova aba com `rel="noopener noreferrer"`.
- **Carregamento sob demanda (tópico 59):** o módulo de markdown (~170 kB) só é baixado quando a primeira nota aparece. Até lá, a nota é mostrada como texto puro com as quebras preservadas.
- **Prévias:** cartão do chat e bloco de fixadas mostram uma linha de texto puro via `resumirMarkdown` (`web/shared/utils/`), sem `**`, `#` nem `- [ ]`.

## Editor (tópico 42)

- **Componente:** `EditorMensagemMarkdown` (`web/features/chats/components/`), o mesmo para criar (composer) e editar (na própria nota). Não há painel de pré-visualização: o resultado aparece na nota enviada.
- **Barra:** negrito, itálico, lista, checklist e link. Atalhos: `Ctrl+B`, `Ctrl+I` e `Ctrl+K` (link). Com texto selecionado, a formatação envolve a seleção; sem seleção, insere o marcador no cursor. A lógica é a função pura `aplicarFormatacaoMarkdown` (`web/features/chats/markdownEditorUtils.ts`).
- **Etiquetas:** digitar `#` abre a sugestão de etiquetas existentes (veja [ETIQUETAS.md](ETIQUETAS.md)).
- **Limite:** 10.000 caracteres por nota.

## Checklists interativos (tópico 43)

- Cada `- [ ]` / `- [x]` vira um checkbox clicável. O clique chama `PATCH /api/v1/mensagens/{uuid}/checklist` com o índice do item; a interface atualiza na hora e desfaz se a API falhar (`useAlternarChecklistMensagem`).
- **Regra no servidor:** `AlternarItemChecklistDomainService` (`src/Domain/Mensagem/`) conta só itens fora de blocos de código cercados (` ``` ` ou `~~~`) e troca apenas o caractere entre colchetes. O resto do texto fica intacto.
- **Dono:** a mensagem precisa pertencer a um chat do usuário (`Chat::isPertenceAoUsuario`); caso contrário, 404.
