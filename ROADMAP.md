# Roadmap — Recursos avançados, importação e entrega

> Substitua este arquivo na raiz (`ROADMAP.md`) a cada novo lote.
> O histórico concluído não fica aqui — ele vive em `documentation/progresso/`.
> Spec: [documentation/progresso/README.md](documentation/progresso/README.md) · depois de preencher: `make progresso`

**Numeração:** tópicos 41–60.

## Índice

| # | Tópico |
|---|---|
| 41 | Markdown nas mensagens |
| 42 | Editor com barra de formatação |
| 43 | Checklists interativos |
| 44 | Etiquetas no backend |
| 45 | Etiquetas no frontend |
| 46 | API de busca global |
| 47 | Tela de busca com destaque |
| 48 | Paleta de comandos Ctrl+K |
| 49 | Mover mensagens e ordenar chats |
| 50 | Picture-in-Picture em janela real |
| 51 | Picture-in-Picture ao vivo e fallback |
| 52 | Exportação de dados |
| 53 | Importação no backend |
| 54 | Importação no frontend com prévia |
| 55 | Configurações e conta |
| 56 | Polimento visual e animações |
| 57 | Primeiro acesso e onboarding |
| 58 | Responsividade e acessibilidade |
| 59 | Desempenho, segurança e robustez |
| 60 | Entrega e checklist final |

## Checklist

- [x] **41. Markdown nas mensagens**
- [x] **42. Editor com barra de formatação**
- [x] **43. Checklists interativos**
- [x] **44. Etiquetas no backend**
- [x] **45. Etiquetas no frontend**
- [x] **46. API de busca global**
- [x] **47. Tela de busca com destaque**
- [x] **48. Paleta de comandos Ctrl+K**
- [x] **49. Mover mensagens e ordenar chats**
- [x] **50. Picture-in-Picture em janela real**
- [x] **51. Picture-in-Picture ao vivo e fallback**
- [x] **52. Exportação de dados**
- [x] **53. Importação no backend**
- [x] **54. Importação no frontend com prévia**
- [x] **55. Configurações e conta**
- [x] **56. Polimento visual e animações**
- [x] **57. Primeiro acesso e onboarding**
- [x] **58. Responsividade e acessibilidade**
- [x] **59. Desempenho, segurança e robustez**
- [x] **60. Entrega e checklist final**

## Detalhamento

### Tópico 41 — Markdown nas mensagens

**O que existe hoje:** as mensagens do lote 1 são texto puro.

**Por que importa:** negrito, listas e links tornam as anotações úteis de verdade, e o histórico antigo também precisa continuar legível.

**O que precisa acontecer:** componente `ConteudoMarkdown` em `shared/components` com `react-markdown` e `remark-gfm`, cada elemento mapeado para componentes Chakra (nada de HTML cru); `remark-breaks` para preservar as quebras de linha das notas antigas; HTML bruto desativado, sem risco de XSS; links abrindo em nova aba com `rel` seguro.

---

### Tópico 42 — Editor com barra de formatação

**O que existe hoje:** o composer é um campo de texto simples, e quem não conhece markdown não sabe usá-lo.

**Por que importa:** a funcionalidade só ajuda se o usuário comum conseguir usá-la sem decorar sintaxe.

**O que precisa acontecer:** barra mínima com negrito, itálico, lista, checklist e link; atalhos Ctrl+B, Ctrl+I e Ctrl+K; inserção correta no ponto do cursor e sobre o texto selecionado; o mesmo editor serve para criar e editar; sem painel dividido, a pré-visualização aparece na mensagem enviada.

---

### Tópico 43 — Checklists interativos

**O que existe hoje:** itens `- [ ]` apareceriam apenas como texto.

**Por que importa:** marcar tarefas direto na leitura transforma o chat numa lista de afazeres sem criar um módulo novo.

**O que precisa acontecer:** Domain Service puro que troca o N-ésimo `- [ ]` por `- [x]` (e o inverso); endpoint `PATCH /api/v1/mensagens/{uuid}/checklist` recebendo só o índice do item, para não sobrescrever edição feita em outra aba; checkbox Chakra na leitura com atualização otimista e retorno ao estado anterior em caso de erro.

---

### Tópico 44 — Etiquetas no backend

**O que existe hoje:** não existe etiqueta, e mensagens só se organizam por chat.

**Por que importa:** etiquetas organizam notas de chats diferentes sem a complexidade de pastas.

**O que precisa acontecer:** entidade `Etiqueta` com UUID, dono, nome normalizado e relação N:N com `Mensagem`; função pura em `src/Domain/` que extrai `#nome` do texto (só `#` seguido de letra, ignorando títulos markdown e números); sincronização de etiquetas ao criar e editar mensagem; `GET /api/v1/etiquetas`; migration por `make doctrine-diff`.

---

### Tópico 45 — Etiquetas no frontend

**O que existe hoje:** as etiquetas ainda não aparecem na interface.

**Por que importa:** sem filtro e sem sugestão, a etiqueta não ajuda a encontrar nada.

**O que precisa acontecer:** etiquetas como chips clicáveis na mensagem; sugestão automática ao digitar `#` no editor; barra de chips para filtrar por etiqueta, com o filtro na URL; cor neutra para as etiquetas, para não competir com a cor do chat.

---

### Tópico 46 — API de busca global

**O que existe hoje:** não há busca no sistema. O PipChat antigo só tinha o campo, sem funcionar.

**Por que importa:** é o recurso que mais faz diferença quando o volume de notas cresce.

**O que precisa acontecer:** `GET /api/v1/busca` com `q`, `etiqueta`, `chat`, `fixadas` e período; consulta no Repository com `LIKE` e escape de `%` e `_`; resultado paginado com chat, trecho e data; sempre restrito ao dono; índices conferidos com `EXPLAIN`, deixando `FULLTEXT` por SQL nativo como evolução se o volume pedir.


**Documentação:** documentar em `documentation/stack/BACKEND.md` o contrato de `GET /api/v1/busca` (filtros, limites e restrição ao dono) e criar a página da funcionalidade em `documentation/funcionalidades/`.
---

### Tópico 47 — Tela de busca com destaque

**O que existe hoje:** o endpoint do tópico 46 ainda não tem interface.

**Por que importa:** encontrar o resultado e cair exatamente na mensagem é o que fecha o ciclo da busca.

**O que precisa acontecer:** página `/app/busca` com campo, filtros e resultados; `useFiltrosUrl` guardando os filtros na URL (link compartilhável) e `useDebounce` limitando as requisições; trecho encontrado destacado; o clique abre o chat posicionado na mensagem; estados de carregando, vazio e erro.

---

### Tópico 48 — Paleta de comandos Ctrl+K

**O que existe hoje:** a busca exige abrir a página dedicada.

**Por que importa:** acessar qualquer chat ou nota em dois toques de teclado deixa o sistema rápido sem adicionar botões.

**O que precisa acontecer:** modal aberto por Ctrl+K em qualquer tela da área logada; busca de chats e mensagens no mesmo campo, com ações rápidas (nova nota, abrir configurações); navegação por setas e Enter; atalho registrado por um hook abstrato em `shared/hooks`, sem `useEffect` em feature.

---

### Tópico 49 — Mover mensagens e ordenar chats

**O que existe hoje:** uma mensagem fica para sempre no chat onde nasceu, e a ordem dos chats é fixa.

**Por que importa:** pensar numa nota no chat errado é comum, e corrigir não deve exigir copiar e colar.

**O que precisa acontecer:** `POST /api/v1/mensagens/{uuid}/mover` passando pelo Aggregate Root; menu Mover para outro chat na mensagem; ordenação da lista de chats por atividade, nome ou data de criação (Enum `OrdenacaoChat`), com a escolha lembrada.

---

### Tópico 50 — Picture-in-Picture em janela real

**O que existe hoje:** nada no sistema novo. No app antigo, o PiP era um canvas estático, sem texto selecionável.

**Por que importa:** o PiP é a característica que dá nome ao produto, e precisa ser realmente útil.

**O que precisa acontecer:** hook `usePictureInPicture` em `shared/hooks` usando a Document Picture-in-Picture API; tipos declarados em `vite-env.d.ts`; conteúdo renderizado na janela com `createPortal`; estilos do Chakra funcionando dentro da janela por meio de um `CacheProvider` do emotion apontando para o `head` dela; detecção de suporte (Chrome e Edge).


**Documentação:** registrar na seção de ADRs de `documentation/guias/GUIA-GERAL.md` a decisão de usar a Document Picture-in-Picture API com fallback, e na página da funcionalidade os navegadores suportados e as limitações.
---

### Tópico 51 — Picture-in-Picture ao vivo e fallback

**O que existe hoje:** a janela do tópico 50 abre, mas ainda não tem conteúdo útil.

**Por que importa:** uma janela flutuante só vale se acompanhar o que o usuário escreve e funcionar fora do Chrome.

**O que precisa acontecer:** PiP de uma mensagem ou de um chat inteiro, com botão para abrir no menu; conteúdo atualizando ao vivo quando a mensagem é editada; janela redimensionável com o tema atual; fallback com `window.open` pequeno nos navegadores sem a API; fechar a janela quando o usuário sai do chat; mensagem clara quando nada for suportado.

---

### Tópico 52 — Exportação de dados

**O que existe hoje:** não há como tirar dados do sistema.

**Por que importa:** o usuário precisa ser dono dos dados, ter backup e poder migrar entre contas.

**O que precisa acontecer:** `GET /api/v1/exportacao` e `GET /api/v1/chats/{uuid}/exportacao` devolvendo o formato versão 2 (chats com cor, emoji, fixação, arquivamento e mensagens com etiquetas e datas); leitura em blocos no Repository para não carregar tudo na memória; download feito pelo Axios (que leva o token) e arquivo `pipchat-backup-AAAA-MM-DD.json`; o formato exportado é o mesmo que a importação aceita.

---

### Tópico 53 — Importação no backend

**O que existe hoje:** não há como trazer dados, inclusive o histórico do PipChat antigo.

**Por que importa:** sem importação, quem usou o PipChat antigo perderia todas as anotações.

**O que precisa acontecer:** `POST /api/v1/importacoes` recebendo um lote de chats; DTOs aninhados com validação e limites de quantidade e tamanho; `ImportarChatsService` que usa `idOrigem` para pular o que já existe (reimportar não duplica), captura a falha esperada de cada item, continua e devolve um DTO de resultado (criados, existentes, ignorados, falhas); cores distribuídas em rodízio quando o backup não traz cor; um único `flush()` por lote; só mescla, nunca apaga.


**Documentação:** criar `documentation/funcionalidades/importacao-exportacao.md` com os formatos aceitos (PipChat antigo versão 1.0.0, conteúdo do `localStorage` e versão 2), exemplos de JSON, regras de mesclagem e o relatório de resultado.
---

### Tópico 54 — Importação no frontend com prévia

**O que existe hoje:** o endpoint do tópico 53 ainda não tem interface, e o app antigo só importava colando texto.

**Por que importa:** é por esta tela que o histórico antigo entra no sistema, e ela precisa ser simples e segura.

**O que precisa acontecer:** seletor de arquivo com arrastar e soltar; `normalizarBackup` em `utils.ts` da feature reconhecendo o backup do PipChat antigo (`versao 1.0.0`), o conteúdo cru do `localStorage` (`pipchat-storage`) e o formato versão 2, com validação em Zod; prévia com totais, período, lista de chats com caixa de seleção e itens com problema; envio em lotes com barra de progresso; relatório final e opção de tentar de novo só o que falhou.

---

### Tópico 55 — Configurações e conta

**O que existe hoje:** o PipChat antigo tinha uma tela de configurações com switches que não faziam nada.

**Por que importa:** é onde ficam os dados do usuário e o acesso a exportar e importar.

**O que precisa acontecer:** página `/app/configuracoes` com abas Perfil (nome e senha), Aparência (tema claro, escuro ou do sistema), Dados (exportar, importar, link para o histórico antigo) e Conta (sair e excluir a conta com confirmação); endpoints de atualização de perfil e de senha; tudo persistido de verdade.


**Documentação:** atualizar `documentation/stack/AUTH.md` com os endpoints de perfil e senha e o fluxo de exclusão de conta.
---

### Tópico 56 — Polimento visual e animações

**O que existe hoje:** as telas funcionam, mas ainda sem acabamento de transições e microinterações.

**Por que importa:** o objetivo do projeto é um visual bonito e fluido. Telas secas passam a sensação de protótipo.

**O que precisa acontecer:** animações de entrada nas seções, abertura de modais e Drawers, troca de página e hover dos cards, usando props do Chakra (o módulo `ui-extra` só entra se houver animação de saída que não dê para fazer sem ele); estados vazios com ilustração simples; revisão de espaçamento, tipografia e hierarquia nos dois temas; respeito a `prefers-reduced-motion`.

---

### Tópico 57 — Primeiro acesso e onboarding

**O que existe hoje:** quem cria a conta cai numa tela vazia.

**Por que importa:** o primeiro minuto decide se a pessoa entende o produto. No caso do PipChat, precisa também apresentar a importação do histórico antigo.

**O que precisa acontecer:** tela de boas-vindas com três passos curtos (criar o primeiro chat, escrever uma nota, experimentar o PiP); cartão Trazer meu histórico do PipChat antigo levando à importação; chat de exemplo opcional com markdown e checklist; tudo dispensável com um clique e nunca mostrado de novo.

---

### Tópico 58 — Responsividade e acessibilidade

**O que existe hoje:** as telas do lote 1 foram construídas já responsivas, mas sem uma revisão completa; o app antigo tinha sidebar fixa e cards que não eram botões.

**Por que importa:** o sistema vai ser usado no celular e por teclado, e acessibilidade ruim exclui usuários e gera retrabalho.

**O que precisa acontecer:** revisão de todas as telas em celular, tablet e desktop; Dialog no desktop e Drawer no celular em todos os modais; foco visível, ordem de tabulação, `aria-label` em português e alvos de toque de pelo menos 44 px; cores com contraste AA nos dois temas; navegação por teclado em cards, menus e paleta Ctrl+K; uso de `100dvh` no lugar de `100vh`.

---

### Tópico 59 — Desempenho, segurança e robustez

**O que existe hoje:** o login tem limitação de tentativas, mas os endpoints novos ainda não foram revisados quanto a limites, carga e abuso.

**Por que importa:** o sistema guarda anotações pessoais. Vazamento entre contas ou lentidão com muitos dados destroem a confiança.

**O que precisa acontecer:** revisar que toda consulta filtra pelo dono; limites de tamanho de texto, de lote e de requisição; rate limiting em busca, exportação e importação; conferir N+1 e índices com dados de volume (seed grande); divisão do bundle do frontend e carregamento sob demanda do markdown e do PiP; CORS e cabeçalhos de segurança; módulo `observability` só se o time decidir ativá-lo.


**Documentação:** registrar em `documentation/stack/BACKEND.md` e `documentation/ops/DEPLOY.md` os limites, o rate limiting e os cabeçalhos de segurança adotados.
---

### Tópico 60 — Entrega e checklist final

**O que existe hoje:** o sistema roda em desenvolvimento no Docker.

**Por que importa:** o objetivo final é o sistema funcionando e pronto para uso, com visual bonito e documentado.

**O que precisa acontecer:** ambiente de produção (Docker, Apache, variáveis de ambiente, chaves JWT, migrations aplicadas, `health` respondendo); importação real do histórico antigo conferida (totais batendo); `make lint-all`, `make phpstan` e `npm run type-check` verdes; checklist de PR percorrido; `make progresso` rodado e os 60 tópicos marcados.

**Documentação:** revisão final de `README.md`, `BACKEND.md`, `FRONTEND.md`, `DOCUMENTACAO_TECNICA.md` e `ops/DEPLOY.md`; `documentation/funcionalidades/` completo e linkado; páginas `PROGRESSO_ROADMAP_2.md` e `_3.md` preenchidas; guia curto de uso para quem vai usar o sistema.
