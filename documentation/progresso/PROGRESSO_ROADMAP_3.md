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

### ✅ Tópico 47 — Tela de busca com destaque
- **Status**: Concluído
- **Implementação**: página `/app/busca` completa com campo de busca, filtros (`FiltrosBusca`: período `de`/`ate`, fixadas, chips removíveis de etiqueta e chat) e resultados paginados. `useFiltrosUrl` estendido para ler `q`, `etiqueta`, `chat`, `fixadas`, `de`, `ate` da URL (link compartilhável); `useDebounce` (400 ms) limita as requisições. `ResultadoBuscaItem` destaca os termos da consulta no trecho via `dividirTrechoParaDestaque` (regex com escape), mostrando chat, data, fixação e etiquetas. Clique navega para `/app/chats/{uuid}?mensagem={uuid}` posicionando na mensagem. Estados de carregando (esqueleto), vazio (`EstadoVazio` com `SearchX`) e erro (`EstadoErroRede`) cobertos.
- **Arquivos**: `web/features/busca/Busca.tsx`, `web/features/busca/types.ts`, `web/features/busca/api.ts`, `web/features/busca/utils.ts`, `web/features/busca/hooks/useBuscaMensagens.ts`, `web/features/busca/hooks/index.ts`, `web/features/busca/components/ResultadoBuscaItem.tsx`, `web/features/busca/components/FiltrosBusca.tsx`, `web/shared/hooks/useFiltrosUrl.ts`

---

### ✅ Tópico 48 — Paleta de comandos Ctrl+K
- **Status**: Concluído
- **Implementação**: `PaletaComandos` em `web/shared/components/paleta/` montada no `AppLayout`, aberta por `Ctrl+K` (ou `Cmd+K`) em qualquer tela da área logada. Busca chats (filtro client-side via `useChats`) e mensagens (via `useBuscaMensagens` com debounce de 300 ms) no mesmo campo, com ações rápidas sempre visíveis (Nova nota → `/app?nova=1`, Ir para busca → `/app/busca`, Abrir configurações → `/app/configuracoes`). Navegação por `↑`/`↓`, `Enter` para selecionar e `Escape` para fechar. Atalho registrado pelo hook abstrato `useAtalhoTeclado` em `web/shared/hooks/` (sem `useEffect` em feature). Componente usa `Dialog.Root` do Chakra com dica de atalho no rodapé.
- **Arquivos**: `web/shared/components/paleta/PaletaComandos.tsx`, `web/shared/components/paleta/index.ts`, `web/shared/hooks/useAtalhoTeclado.ts`, `web/shared/hooks/index.ts`, `web/layouts/AppLayout.tsx`

---

### ✅ Tópico 49 — Mover mensagens e ordenar chats
- **Status**: Concluído
- **Implementação**: `POST /api/v1/mensagens/{uuid}/mover` (`MoverMensagemDTO` com `{chat}`) passando pelo Aggregate Root — `Mensagem::moverPara()` valida o destino (`422` se já estiver nele, `404` para chat alheio/inexistente, `409` para destino arquivado) e troca o vínculo; `Chat::receberMensagem()` atualiza a collection e `ultimaAtividadeEm` do destino sem tocar no chat de origem (evita `orphanRemoval`). No frontend, botão `MoveRight` no `ItemMensagem` abre `DialogoMoverMensagem` (`DialogOuDrawer`) com os chats ativos do dono (exceto o atual) e `useMoverMensagem` invalida mensagens, detalhes dos dois chats e listas. Ordenação da lista de chats por Atividade / Data de criação / Nome (A–Z) via `Menu` na InicioChats, com a escolha lembrada em `localStorage` pelo hook abstrato `usePreferenciaLocal`.
- **Arquivos**: `src/DataObject/Mensagem/MoverMensagemDTO.php`, `src/Service/Mensagem/MoverMensagemService.php`, `src/Feature/Mensagem/MensagemFeature.php`, `src/Controller/Mensagem/MensagemController.php`, `src/Entity/Mensagem.php`, `src/Entity/Chat.php`, `src/Exception/Mensagem/MensagemException.php`, `web/features/chats/api.ts`, `web/features/chats/types.ts`, `web/features/chats/hooks/useMoverMensagem.ts`, `web/features/chats/components/DialogoMoverMensagem.tsx`, `web/features/chats/components/ItemMensagem.tsx`, `web/features/chats/components/ListaMensagens.tsx`, `web/features/chats/TelaChat.tsx`, `web/features/chats/InicioChats.tsx`, `web/shared/hooks/usePreferenciaLocal.ts`

### ✅ Tópico 50 — Picture-in-Picture em janela real
- **Status**: Concluído
- **Implementação**: hook `usePictureInPicture` em `web/shared/hooks/` usando a Document Picture-in-Picture API — detecta suporte (`'documentPictureInPicture' in window`), `abrir()` chama `requestWindow()` copiando os atributos de tema do `<html>` principal para a janela nova e `fechar()`/`pagehide` encerram o ciclo. Tipos `DocumentPictureInPicture` e `Window.documentPictureInPicture` declarados em `web/vite-env.d.ts`. Conteúdo renderizado com `createPortal` em `JanelaPictureInPicture` (`web/shared/components/pip/`), envolvido num `CacheProvider` do `@emotion/cache` apontando para o `head` da janela para os estilos do Chakra funcionarem nela. `JanelaChat` mostra emoji, título, contagem e até 30 notas; botão `PictureInPicture2` no `CabecalhoChat` aparece só quando suportado (Chrome/Edge 116+). ADR registrado em `GUIA-GERAL.md` e limitações em `documentation/funcionalidades/PIP.md`.
- **Arquivos**: `web/shared/hooks/usePictureInPicture.ts`, `web/shared/components/pip/JanelaPictureInPicture.tsx`, `web/shared/components/pip/index.ts`, `web/vite-env.d.ts`, `web/features/chats/components/JanelaChat.tsx`, `web/features/chats/components/CabecalhoChat.tsx`, `web/features/chats/TelaChat.tsx`, `documentation/funcionalidades/PIP.md`, `documentation/guias/GUIA-GERAL.md`

---

### ✅ Tópico 51 — Picture-in-Picture ao vivo e fallback
- **Status**: Concluído
- **Implementação**: `usePictureInPicture` estendido com fallback automático para `window.open` pequeno e redimensionável (`popup=yes,resizable=yes,scrollbars=yes`), sincronização ao vivo de tema (adicionando e removendo a classe `dark` via `MutationObserver`), fechamento automático ao trocar ou sair do chat (`pagehide`, `beforeunload` e limpeza por `alvo`), e retorno estruturado diferenciando navegador sem suporte de pop-up bloqueado com mensagem clara. Suporte a abrir tanto o chat inteiro (`JanelaChat` exibindo as 30 notas mais recentes com Markdown e checklists interativos ao vivo) quanto uma mensagem isolada (`JanelaMensagem`, acompanhando edições ao vivo e avisando caso a nota seja removida ou movida) via botão em `CabecalhoChat` e `ItemMensagem`.
- **Arquivos**: `web/shared/hooks/usePictureInPicture.ts`, `web/shared/hooks/index.ts`, `web/features/chats/components/JanelaChat.tsx`, `web/features/chats/components/JanelaMensagem.tsx`, `web/features/chats/components/ItemMensagem.tsx`, `web/features/chats/components/ListaMensagens.tsx`, `web/features/chats/TelaChat.tsx`

---

### ✅ Tópico 52 — Exportação de dados
- **Status**: Concluído
- **Implementação**: `ExportacaoController` com `GET /api/v1/exportacao` e `GET /api/v1/chats/{uuid}/exportacao` orquestrados por `ExportacaoFeature`, `ExportarTodosChatsService` e `ExportarChatService`, devolvendo o formato JSON versão 2 (`ExportacaoSerializer` com `versao`, `exportadoEm`, chats com cor/emoji/fixação/arquivamento e mensagens com etiquetas e datas). Leitura em blocos por cursor em `ChatRepository::iterarPorDonoEmBlocos` e `MensagemRepository::iterarPorChatEmBlocos` (com hidratação de etiquetas sem N+1 e limpeza de memória entre blocos). No frontend, download autenticado via Axios (`web/shared/api/exportacao.ts`, `useExportarTudo`, `useExportarChat`) salvando `pipchat-backup-AAAA-MM-DD.json` em `Configuracoes` e `CabecalhoChat`.
- **Arquivos**: `src/Controller/Exportacao/ExportacaoController.php`, `src/Feature/Exportacao/ExportacaoFeature.php`, `src/Service/Exportacao/ExportarTodosChatsService.php`, `src/Service/Exportacao/ExportarChatService.php`, `src/DataObject/Exportacao/BackupExportacaoDTO.php`, `src/DataObject/Exportacao/ChatExportadoDTO.php`, `src/DataObject/Exportacao/MensagemExportadaDTO.php`, `src/Serializer/Exportacao/ExportacaoSerializer.php`, `src/Repository/ChatRepository.php`, `src/Repository/MensagemRepository.php`, `web/shared/types/exportacao.ts`, `web/shared/api/exportacao.ts`, `web/shared/utils/baixarJson.ts`, `web/shared/hooks/useExportacao.ts`, `web/features/chats/components/CabecalhoChat.tsx`, `web/features/chats/TelaChat.tsx`, `web/features/configuracoes/Configuracoes.tsx`, `documentation/stack/BACKEND.md`

---

### ✅ Tópico 53 — Importação no backend
- **Status**: Concluído
- **Implementação**: `POST /api/v1/importacoes` (`ImportacaoController`) recebendo `ImportarLoteChatsDTO` com DTOs aninhados (`ChatImportacaoDTO`, `MensagemImportacaoDTO`) e limites de quantidade e tamanho (1–50 chats/lote, até 500 msgs/chat, até 10.000 caracteres/mensagem). `ImportarChatsService` carrega chats e mensagens existentes em lote por `idOrigem` (`ChatRepository::buscarPorDonoEIdsOrigem`, `MensagemRepository::buscarIdsOrigemExistentesPorChat`) para garantir mesclagem idempotente sem duplicar nem apagar dados; distribui cores em rodízio sobre `CorChat::cases()` a partir de `indiceCorInicial`; sincroniza `#etiquetas` com cache em memória no lote (`SincronizarEtiquetasMensagemService`) e realiza um único `flush()` por lote; captura falhas esperadas por item (`ChatException`, `MensagemException`, `EtiquetaException`, `ImportacaoException`) devolvendo `ResultadoImportacaoDTO` via `ImportacaoSerializer`. Formatos, exemplos JSON, regras de mesclagem e relatório documentados em `documentation/funcionalidades/importacao-exportacao.md`, linkado em `documentation/README.md` e registrado em `documentation/stack/BACKEND.md`.
- **Arquivos**: `src/Controller/Importacao/ImportacaoController.php`, `src/Service/Importacao/ImportarChatsService.php`, `src/Domain/Importacao/InterpretarDataImportacaoDomainService.php`, `src/Exception/Importacao/ImportacaoException.php`, `src/DataObject/Importacao/ImportarLoteChatsDTO.php`, `src/DataObject/Importacao/ChatImportacaoDTO.php`, `src/DataObject/Importacao/MensagemImportacaoDTO.php`, `src/DataObject/Importacao/FalhaImportacaoDTO.php`, `src/DataObject/Importacao/ResultadoImportacaoDTO.php`, `src/Serializer/Importacao/ImportacaoSerializer.php`, `src/Entity/Chat.php`, `src/Entity/Mensagem.php`, `src/Repository/ChatRepository.php`, `src/Repository/MensagemRepository.php`, `src/Service/Etiqueta/SincronizarEtiquetasMensagemService.php`, `documentation/funcionalidades/importacao-exportacao.md`, `documentation/README.md`, `documentation/stack/BACKEND.md`

---

### ✅ Tópico 54 — Importação no frontend com prévia
- **Status**: Concluído
- **Implementação**: feature `web/features/importacao/` acessível na rota protegida `/app/importacao` (com link em `Configuracoes`). `SeletorArquivoBackup` oferece arrastar-e-soltar e seletor de arquivo JSON; `normalizarBackup` em `web/features/importacao/utils.ts` usa Zod para reconhecer e normalizar backups do PipChat v2, PipChat antigo (`versao 1.0.0` / `version 1.0.0`, com campos PT/EN e mensagens embutidas ou externas) e conteúdo bruto do `localStorage` (`pipchat-storage`), listando problemas por item. `PreviaImportacao` exibe formato detectado, totais, faixa de datas, avisos e seleção individual/total dos chats via checkboxes Chakra. `useImportarBackup` divide o envio em lotes sequenciais (`dividirChatsEmLotes`, fracionando chats muito grandes com o mesmo `idOrigem` e preservando o rodízio contínuo de cores), exibe progresso em `Progress.Root` (`ProgressoERelatorioImportacao`), invalida cache de chats e etiquetas, apresenta relatório final e permite reenviar apenas os chats que falharam.
- **Arquivos**: `web/features/importacao/Importacao.tsx`, `web/features/importacao/types.ts`, `web/features/importacao/api.ts`, `web/features/importacao/utils.ts`, `web/features/importacao/hooks/useImportarBackup.ts`, `web/features/importacao/hooks/index.ts`, `web/features/importacao/components/SeletorArquivoBackup.tsx`, `web/features/importacao/components/PreviaImportacao.tsx`, `web/features/importacao/components/ProgressoERelatorioImportacao.tsx`, `web/features/importacao/components/index.ts`, `web/App.tsx`, `web/features/configuracoes/Configuracoes.tsx`, `documentation/stack/FRONTEND.md`

---

### ✅ Tópico 55 — Configurações e conta
- **Status**: Concluído
- **Implementação**: `ContaController` em `/api/v1/conta` orquestrado por `ContaFeature` com três Services atômicos: `AtualizarPerfilService` (`PUT /perfil`, via `Usuario::atualizarPerfilPorDTO`), `AlterarSenhaService` (`PUT /senha`, confere a senha atual, exige senha nova diferente e apaga os refresh tokens do usuário, encerrando as outras sessões) e `ExcluirContaService` (`DELETE`, confirma a senha, apaga os refresh tokens e o usuário, com chats, mensagens e etiquetas removidos em cascata pelo banco). Erros em `ContaException`; `UsuarioSerializer` novo, também usado por `/auth/me`. No front, `/app/configuracoes` virou abas Chakra (`?aba=perfil|aparencia|dados|conta` na URL): Perfil (nome e senha, validados com Zod), Aparência (tema claro, escuro ou do sistema, com `ThemeProvider` acompanhando `prefers-color-scheme` ao vivo), Dados (exportar, importar e atalho para o histórico do PipChat antigo) e Conta (sair e excluir com senha e palavra `EXCLUIR` em `DialogOuDrawer`). Hooks `useAtualizarPerfil` (atualiza o `useAuthStore`), `useAlterarSenha` (refaz o login para obter tokens novos) e `useExcluirConta`; `useSair` centraliza a saída e é reaproveitado pelo `HeaderApp`. `extrairMensagemErroApi` foi movido para `web/shared/utils`. Endpoints e fluxo de exclusão documentados em `AUTH.md`.
- **Arquivos**: `src/Controller/Conta/ContaController.php`, `src/Feature/Conta/ContaFeature.php`, `src/Service/Conta/AtualizarPerfilService.php`, `src/Service/Conta/AlterarSenhaService.php`, `src/Service/Conta/ExcluirContaService.php`, `src/DataObject/Conta/AtualizarPerfilDTO.php`, `src/DataObject/Conta/AlterarSenhaDTO.php`, `src/DataObject/Conta/ExcluirContaDTO.php`, `src/Exception/Conta/ContaException.php`, `src/Serializer/Usuario/UsuarioSerializer.php`, `src/Entity/Usuario.php`, `src/Repository/UsuarioRepository.php`, `src/Repository/RefreshTokenRepository.php`, `src/Controller/Auth/AuthController.php`, `web/features/configuracoes/Configuracoes.tsx`, `web/features/configuracoes/types.ts`, `web/features/configuracoes/api.ts`, `web/features/configuracoes/schemas.ts`, `web/features/configuracoes/hooks/`, `web/features/configuracoes/components/`, `web/contexts/ThemeContext.tsx`, `web/stores/useAuthStore.ts`, `web/features/auth/hooks.ts`, `web/layouts/HeaderApp.tsx`, `web/shared/utils/extrairMensagemErroApi.ts`, `documentation/stack/AUTH.md`, `documentation/stack/FRONTEND.md`

---

### ✅ Tópico 56 — Polimento visual e animações
- **Status**: Concluído
- **Implementação**: sistema de movimento em `web/config/theme/movimento.ts` (`configMovimento`, somado ao tema no `createSystem` e já incluído no template de `gerar-paleta-brand.mjs`), com keyframes e `animationStyles` `entrada-pagina`, `entrada-secao` e `flutuar`, e `globalCss` que zera animações e transições em `prefers-reduced-motion: reduce` (conferido no navegador: duração cai para `0.01ms`). Troca de página anima o `<main>` do `AppLayout` (`key={pathname}`); cartões de chat e resultados de busca entram em cascata (`atrasoEntradaEmCascata`), mensagens, seções de configurações e estados de vazio e erro têm entrada suave. Hover dos cartões refeito com `transitionProperty` específico, sombra maior e retorno no `_active`; título do cartão passou a quebrar em até duas linhas em vez de cortar. Estados vazios ganharam ilustração simples (`IlustracaoEstado`: círculos brand, bolhas nas cores dos chats e ícone flutuando), e `EstadoVazioChats` passou a reutilizar `EstadoVazio`. Modais e Drawers usam a animação nativa do Chakra; o módulo `ui-extra` não foi necessário e as variantes Framer sem uso (`web/shared/utils/animacoes.ts`) foram removidas. Revisão visual feita por capturas nos temas claro e escuro, desktop e celular.
- **Arquivos**: `web/config/theme/movimento.ts`, `web/config/theme/theme.ts`, `scripts/gerar-paleta-brand.mjs`, `web/layouts/AppLayout.tsx`, `web/shared/components/estado/IlustracaoEstado.tsx`, `web/shared/components/estado/EstadoVazio.tsx`, `web/shared/components/estado/EstadoErroRede.tsx`, `web/shared/components/estado/index.ts`, `web/features/chats/components/CartaoChat.tsx`, `web/features/chats/components/EstadoVazioChats.tsx`, `web/features/chats/components/ItemMensagem.tsx`, `web/features/chats/InicioChats.tsx`, `web/features/busca/Busca.tsx`, `web/features/busca/components/ResultadoBuscaItem.tsx`, `web/features/configuracoes/components/SecaoConfiguracao.tsx`, `web/shared/utils/index.ts`, `documentation/guias/DESIGN.md`, `documentation/stack/FRONTEND.md`

---

### ✅ Tópico 57 — Primeiro acesso e onboarding
- **Status**: Concluído
- **Implementação**: `Usuario` ganhou `onboardingConcluidoEm` (migration `Version20261204173900` gerada por `make doctrine-diff`), com `concluirOnboarding()` idempotente e `isOnboardingConcluido()`, exposto como `onboardingConcluido` pelo `UsuarioSerializer`. `OnboardingController` (`/api/v1/onboarding`) orquestrado por `OnboardingFeature`: `POST /conclusao` (`ConcluirOnboardingService`) e `POST /chat-exemplo` (`CriarChatExemploOnboardingService`, que monta pelo Aggregate Root o chat "Boas-vindas ao PipChat" com nota em markdown fixada, checklist e `#etiquetas` sincronizadas, idempotente por `idOrigem` via novo `ChatRepository::buscarPorDonoEIdOrigem`). No front, feature `web/features/onboarding/` com o quadro `BoasVindas` no topo da InicioChats: três passos (`PassoOnboarding`) concluídos a partir dos dados reais (chats e notas) e do registro local de PiP aberto (`marcarPipComoExperimentado`, chamado no `TelaChat`), cartão "Trazer meu histórico do PipChat antigo" levando à importação, botão de chat de exemplo e dispensa com um clique (`X`, "Agora não" ou "Fechar"), persistida no servidor e refletida no `useAuthStore`. O login passou a guardar o usuário como vem de `/auth/me`. Fluxo conferido no navegador headless: chat de exemplo criado, 2 de 3 passos marcados, quadro dispensado e não reaparece ao recarregar. Junto, a melhoria M5: prévias de cartão e de mensagens fixadas sem sintaxe markdown (`resumirMarkdown`).
- **Arquivos**: `src/Entity/Usuario.php`, `migrations/Version20261204173900.php`, `src/Controller/Onboarding/OnboardingController.php`, `src/Feature/Onboarding/OnboardingFeature.php`, `src/Service/Onboarding/ConcluirOnboardingService.php`, `src/Service/Onboarding/CriarChatExemploOnboardingService.php`, `src/Repository/ChatRepository.php`, `src/Serializer/Usuario/UsuarioSerializer.php`, `web/features/onboarding/`, `web/features/chats/InicioChats.tsx`, `web/features/chats/TelaChat.tsx`, `web/features/auth/hooks.ts`, `web/features/auth/types.ts`, `web/shared/types/index.ts`, `web/shared/utils/resumirMarkdown.ts`, `web/features/chats/components/CartaoChat.tsx`, `web/features/chats/components/BlocoMensagensFixadas.tsx`, `documentation/funcionalidades/ONBOARDING.md`, `documentation/stack/BACKEND.md`, `documentation/stack/FRONTEND.md`, `documentation/README.md`

---

### ⏳ Tópico 58 — Responsividade e acessibilidade
- **Status**: Pendente

### ⏳ Tópico 59 — Desempenho, segurança e robustez
- **Status**: Pendente

### ⏳ Tópico 60 — Entrega e checklist final
- **Status**: Pendente
