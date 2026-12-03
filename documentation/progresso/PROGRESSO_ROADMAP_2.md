# Progresso do Roadmap — Feature 2 (Núcleo do PipChat: chats e mensagens)

> Detalhamento dos tópicos 21 ao 40.

---

### ✅ Tópico 21 — Limpeza do template e marca PipChat
- **Status**: Concluído
- **Implementação**: showcase do template removido; landing pública enxuta com nome, três benefícios e botões Entrar/Criar conta. Header, Footer, AuthLayout e ModalAuth com a marca PipChat. Comentários explicativos retirados do código do template (DocBlocks mantidos só em Utils). `templates/base.html.twig` com título, descrição e tema do PipChat; `useSEO` aplicado na landing.
- **Arquivos**: `web/features/home/Home.tsx`, `web/layouts/Header.tsx`, `web/layouts/Footer.tsx`, `web/layouts/AuthLayout.tsx`, `web/features/auth/ModalAuth.tsx`, `web/shared/hooks/`, `templates/base.html.twig`, `README.md`, `documentation/README.md`, `documentation/stack/FRONTEND.md`

---

### ✅ Tópico 22 — Paleta e tema PipChat claro e escuro
- **Status**: Concluído
- **Implementação**: paleta renomeada para `pip_chart` e brand violeta `#8b5cf6` gerada por `scripts/gerar-paleta-brand.sh`. Tokens semânticos `bg`, `fg` e `border` (com variantes) para claro e escuro. Fontes Poppins/Lato servidas por `@fontsource`. Tema persistido em `localStorage.theme`, com fallback para `prefers-color-scheme` e aplicação da classe antes do React montar. Zero hex fora de `theme.ts`.
- **Arquivos**: `web/config/theme/theme.ts`, `scripts/gerar-paleta-brand.mjs`, `web/contexts/ThemeContext.tsx`, `templates/base.html.twig`, `documentation/guias/DESIGN.md`, `documentation/stack/FRONTEND.md`

---

### ✅ Tópico 23 — Cores dos chats na paleta
- **Status**: Concluído
- **Implementação**: oito escalas categóricas (`ardosia`, `azul`, `verde`, `amarelo`, `laranja`, `vermelho`, `rosa`, `roxo`) com os tokens `suave`, `borda`, `destaque` e `escuro`. Escala `slate` adicionada à geração. Contraste AA conferido nos dois temas (mínimo 6,76:1). Helper `corDoChat` traduz a cor para os tokens.
- **Arquivos**: `scripts/gerar-paleta-brand.mjs`, `web/config/theme/theme.ts`, `web/shared/utils/corDoChat.ts`, `web/shared/utils/index.ts`, `documentation/guias/DESIGN.md`

---

### ✅ Tópico 24 — Enums do domínio e exceções de contexto
- **Status**: Concluído
- **Implementação**: `CorChat` com as oito cores da paleta (`ardosia`, `azul`, `verde`, `amarelo`, `laranja`, `vermelho`, `rosa`, `roxo`) e `OrdenacaoChat` com `atividade`, `criacao` e `alfabetica`. Exceções de contexto `ChatException` (404, 409, 422), `MensagemException` (404, 409, 422) e `AuthException` (401), todas com factories estáticos, mensagem em frase completa e status HTTP no código.
- **Arquivos**: `src/Enum/CorChat.php`, `src/Enum/OrdenacaoChat.php`, `src/Exception/Chat/ChatException.php`, `src/Exception/Mensagem/MensagemException.php`, `src/Exception/Auth/AuthException.php`

---

### ✅ Tópico 25 — Resolver o usuário autenticado
- **Status**: Concluído
- **Implementação**: `ResolverUsuarioPorTokenService` em `src/Service/Auth/` lê o usuário do token via `Security`, garante que é um `Usuario` e lança `AuthException::usuarioNaoAutenticado()` (401) quando não há autenticação. O `AuthController::me` passou a usar o serviço.
- **Arquivos**: `src/Service/Auth/ResolverUsuarioPorTokenService.php`, `src/Controller/Auth/AuthController.php`

---

### ✅ Tópico 26 — Entidade Chat, migration e repository
- **Status**: Concluído
- **Implementação**: entidade `Chat` com UUID v7, dono, título, cor (`CorChat`), emoji, `fixado`, `arquivadoEm`, `ultimaAtividadeEm`, datas e `idOrigem` opcional; índices por dono/fixação/atividade, por dono/arquivamento e único por dono/origem. `fromDTO` usa `CriarChatDTO`. `ChatRepository` busca por UUID e por UUID + dono, lista com paginação, ordenação e filtro de arquivados, além de `salvar` e `remover`. `Usuario` ganhou a coleção inversa `chats`. `symfony/uid` foi adicionado para o tipo `uuid` do Doctrine.
- **Arquivos**: `src/Entity/Chat.php`, `src/Entity/Usuario.php`, `src/DataObject/Chat/CriarChatDTO.php`, `src/Repository/ChatRepository.php`, `src/Exception/Chat/ChatException.php`, `migrations/Version20261203183755.php`, `composer.json`

---

### ✅ Tópico 27 — Entidade Mensagem, migration e repository
- **Status**: Concluído
- **Implementação**: entidade `Mensagem` com UUID v7, chat, conteúdo em texto longo, `fixada`, `editadaEm`, `idOrigem` opcional e datas; índice por chat/data/UUID e único por chat/origem. `Chat` virou Aggregate Root com `adicionarMensagem` e `removerMensagem`, cascade persist/remove e `orphanRemoval`. `MensagemRepository` só lê: busca por UUID e listagem por cursor `antesDe`, ordenada por `criadoEm` e `uuid`. Migration gerada por `make doctrine-diff`, revisada para não derrubar a tabela do Messenger.
- **Arquivos**: `src/Entity/Mensagem.php`, `src/Entity/Chat.php`, `src/DataObject/Mensagem/CriarMensagemDTO.php`, `src/Repository/MensagemRepository.php`, `migrations/Version20261203183755.php`, `documentation/referencia/DOCUMENTACAO_TECNICA.md`, `documentation/stack/BACKEND.md`

---

### ✅ Tópico 28 — API de chats
- **Status**: Concluído
- **Implementação**: `ChatController` em `/api/v1/chats` (listar, buscar, criar, editar e excluir) resolvendo o dono autenticado via `ResolverUsuarioPorTokenService` e delegando para `ChatFeature`. Cinco Services atômicos (`ListarChatsService`, `BuscarChatService`, `CriarChatService`, `EditarChatService`, `ExcluirChatService`), DTOs `final readonly` validados (`EditarChatDTO`, `ListarChatsDTO`, `ResumoChatDTO`, `ResultadoPaginadoChatsDTO`), e `ChatSerializer` na saída com contagem e última mensagem carregadas em lote sem N+1. Filtro de arquivados (`incluirArquivados` e `somenteArquivados`), ordenação e paginação.
- **Arquivos**: `src/Controller/Chat/ChatController.php`, `src/Feature/Chat/ChatFeature.php`, `src/Serializer/Chat/ChatSerializer.php`, `src/Service/Chat/`, `src/DataObject/Chat/`, `src/Entity/Chat.php`, `src/Repository/ChatRepository.php`, `src/Repository/MensagemRepository.php`

---

### ✅ Tópico 29 — API de mensagens
- **Status**: Concluído
- **Implementação**: `MensagemController` em `/api/v1/chats/{uuid}/mensagens` (listar por cursor `antesDe`, criar, editar preenchendo `editadaEm` e excluir) orquestrado por `MensagemFeature` e quatro Services atômicos (`ListarMensagensService`, `CriarMensagemService`, `EditarMensagemService`, `ExcluirMensagemService`). Persistência e remoção sempre via Aggregate Root `Chat`, atualizando `ultimaAtividadeEm` ao enviar e bloqueando envio em chats arquivados (409). DTOs validados com limite de 10.000 caracteres e `MensagemSerializer` com envelope de cursor (`itens`, `proximoCursor`, `temMais`, `limite`). Rotas, formato do cursor e ADR registrados na documentação.
- **Arquivos**: `src/Controller/Mensagem/MensagemController.php`, `src/Feature/Mensagem/MensagemFeature.php`, `src/Serializer/Mensagem/MensagemSerializer.php`, `src/Service/Mensagem/`, `src/DataObject/Mensagem/`, `src/Entity/Mensagem.php`, `documentation/stack/BACKEND.md`, `documentation/guias/GUIA-GERAL.md`

---

### ✅ Tópico 30 — Fixar e arquivar no backend
- **Status**: Concluído
- **Implementação**: métodos de intenção `alternarFixacao()`, `arquivar()`, `restaurar()` e `alternarArquivamento()` em `Chat` e `alternarFixacao()` em `Mensagem`. Services atômicos `AlternarFixacaoChatService`, `AlternarArquivamentoChatService` e `AlternarFixacaoMensagemService` integrados em `ChatFeature` e `MensagemFeature`. Endpoints `PATCH /api/v1/chats/{uuid}/fixar`, `PATCH /api/v1/chats/{uuid}/arquivar` e `PATCH /api/v1/chats/{uuid}/mensagens/{mensagemUuid}/fixar` devolvendo o objeto atualizado via Serializer.
- **Arquivos**: `src/Entity/Chat.php`, `src/Entity/Mensagem.php`, `src/Service/Chat/AlternarFixacaoChatService.php`, `src/Service/Chat/AlternarArquivamentoChatService.php`, `src/Service/Mensagem/AlternarFixacaoMensagemService.php`, `src/Feature/Chat/ChatFeature.php`, `src/Feature/Mensagem/MensagemFeature.php`, `src/Controller/Chat/ChatController.php`, `src/Controller/Mensagem/MensagemController.php`, `documentation/stack/BACKEND.md`

---

### ✅ Tópico 31 — Layout do app autenticado e rotas
- **Status**: Concluído
- **Implementação**: casca do app autenticado `AppLayout` separada da landing, com `SidebarApp` (botão Nova nota, Início, Busca, seções Fixados e Recentes e Configurações) fixa no desktop e em `Drawer` no celular, além de `HeaderApp` com menu mobile, alternador de tema, identificação do usuário e saída com limpeza de cache. Rotas lazy protegidas por `RotaProtegida` em `web/App.tsx`: `/app`, `/app/chats/:uuid`, `/app/busca` e `/app/configuracoes`, todas com `useSEO({ noindex: true })`. Documentação de rotas e estrutura atualizada.
- **Arquivos**: `web/layouts/AppLayout.tsx`, `web/layouts/SidebarApp.tsx`, `web/layouts/HeaderApp.tsx`, `web/layouts/index.ts`, `web/App.tsx`, `web/features/chats/InicioChats.tsx`, `web/features/chats/TelaChat.tsx`, `web/features/busca/Busca.tsx`, `web/features/configuracoes/Configuracoes.tsx`, `documentation/stack/FRONTEND.md`, `documentation/guias/Estruturação.md`, `documentation/referencia/STRUCTURE.md`

---

### ✅ Tópico 32 — Types, api e hooks de chats
- **Status**: Concluído
- **Implementação**: `web/features/chats/types.ts` com contrato espelhado nos Serializers e DTOs do backend (`Chat`, `CorChat`, `OrdenacaoChat`, `CriarChatInput`, `EditarChatInput`, `FiltrosListarChats`). `web/features/chats/api.ts` usando somente a instância central de `web/config/api.ts`. Hooks TanStack Query (`useChats`, `useChat`, `useCriarChat`, `useEditarChat`, `useExcluirChat`) com chaves em `chavesChats.ts`, toasts dentro dos hooks e invalidação/atualização precisa de cache.
- **Arquivos**: `web/features/chats/types.ts`, `web/features/chats/api.ts`, `web/features/chats/utils.ts`, `web/features/chats/hooks/`

---

### ✅ Tópico 33 — Tela Início com cards coloridos
- **Status**: Concluído
- **Implementação**: `InicioChats` com grade responsiva de `CartaoChat` colorido via `corDoChat` (emoji, título, prévia da última mensagem, contagem de notas e atividade relativa), fixados exibidos primeiro, botão grande **Nova nota**, atalho **Retomar o último chat** (`AtalhoUltimoChat`), dois contadores discretos (total de notas e notas da semana), `EsqueletoGradeChats`, `EstadoVazioChats` e tratamento de erro com `ErrorBoundary`. `SidebarApp` também conectada ao mesmo cache do `useChats` para listar fixados e recentes reais.
- **Arquivos**: `web/features/chats/InicioChats.tsx`, `web/features/chats/components/CartaoChat.tsx`, `web/features/chats/components/AtalhoUltimoChat.tsx`, `web/features/chats/components/EsqueletoGradeChats.tsx`, `web/features/chats/components/EstadoVazioChats.tsx`, `web/layouts/SidebarApp.tsx`

---

### ✅ Tópico 34 — Criar e editar chat
- **Status**: Concluído
- **Implementação**: `FormularioChatModal` usando `DialogOuDrawer` (Dialog no desktop e Drawer no celular) com prévia ao vivo do card, campos de título, seletor das 8 cores da paleta (`corDoChat`) e grade de 24 emojis curados sem biblioteca externa. Validação via Zod (`esquemaFormularioChat`). O mesmo formulário cria (redirecionando imediatamente para `/app/chats/:uuid`) e edita (acionável tanto nos cards da tela Início quanto no cabeçalho da tela do chat).
- **Arquivos**: `web/features/chats/components/FormularioChatModal.tsx`, `web/features/chats/constants.ts`, `web/features/chats/schemas.ts`, `web/features/chats/InicioChats.tsx`, `web/features/chats/components/CartaoChat.tsx`

---

### ✅ Tópico 35 — Tela do chat e lista de mensagens
- **Status**: Concluído
- **Implementação**: `TelaChat` com `CabecalhoChat` colorido (emoji, título, contagem de notas, selos de fixado/arquivado e botão editar), `ListaMensagens` alimentada por `useMensagens` (`useInfiniteQuery` por cursor `antesDe`) em ordem cronológica com separadores de dia (`Hoje`, `Ontem` e data). Hook compartilhado `useRolagemHistorico` mantém a posição de rolagem sem pulo ao carregar mensagens antigas no topo, rola ao fim ao receber novas mensagens e suporta abrir posicionado e destacado em `?mensagem=uuid`. Inclui estados de carregamento, vazio, erro e 404 com `ErrorBoundary`.
- **Arquivos**: `web/features/chats/TelaChat.tsx`, `web/features/chats/components/CabecalhoChat.tsx`, `web/features/chats/components/ListaMensagens.tsx`, `web/features/chats/components/ItemMensagem.tsx`, `web/features/chats/hooks/useMensagens.ts`, `web/features/chats/api.ts`, `web/features/chats/types.ts`, `web/shared/hooks/useRolagemHistorico.ts`

---

### ✅ Tópico 36 — Composer de mensagem
- **Status**: Concluído
- **Implementação**: `ComposerMensagem` com `Textarea` autoajustável (`autoresize`), Enter para enviar e Shift+Enter para quebrar linha, botão desabilitado quando vazio ou acima do limite, contador regressivo visível a partir de 8.500 caracteres (limite de 10.000) e aviso de bloqueio quando o chat está arquivado. Rascunho salvo por chat em `localStorage` com debounce via `useRascunhoLocal` e limpo ao enviar (restaurado em caso de falha). Envio otimista em `useEnviarMensagem` atualizando lista e cabeçalho imediatamente.
- **Arquivos**: `web/features/chats/components/ComposerMensagem.tsx`, `web/features/chats/hooks/useEnviarMensagem.ts`, `web/shared/hooks/useRascunhoLocal.ts`, `web/features/chats/constants.ts`, `web/features/chats/TelaChat.tsx`

---

### ✅ Tópico 37 — Ações da mensagem
- **Status**: Concluído
- **Implementação**: ações em `ItemMensagem` (copiar texto com confirmação visual e toast, editar inline com Enter salvando e Esc cancelando via `useEditarMensagem` otimista, e excluir sem `window.confirm` via `useExcluirMensagemComDesfazer` com janela de 5s e ação `Desfazer` em `toast.desfazer`). Selo "editada" com timestamp no tooltip; barra de ações revelada por hover e foco de teclado no desktop e sempre visível em telas de toque.
- **Arquivos**: `web/features/chats/components/ItemMensagem.tsx`, `web/features/chats/components/ListaMensagens.tsx`, `web/features/chats/hooks/useEditarMensagem.ts`, `web/features/chats/hooks/useExcluirMensagemComDesfazer.ts`, `web/shared/ui/toaster.tsx`, `web/features/chats/TelaChat.tsx`

---

### ✅ Tópico 38 — Fixar e arquivar no frontend
- **Status**: Concluído
- **Implementação**: botões de pino e arquivar/restaurar em `CartaoChat` e `CabecalhoChat`, botão de pino em `ItemMensagem`, bloco recolhível `BlocoMensagensFixadas` no topo de `TelaChat` (com salto direto para a mensagem e desafixação rápida), botão de restaurar chat no `ComposerMensagem` arquivado e alternância **Ativos / Arquivados** em `InicioChats`. Atualizações otimistas com rollback completo em caso de erro em `useAlternarFixacaoChat`, `useAlternarArquivamentoChat` e `useAlternarFixacaoMensagem`.
- **Arquivos**: `web/features/chats/api.ts`, `web/features/chats/hooks/useAlternarFixacaoChat.ts`, `web/features/chats/hooks/useAlternarArquivamentoChat.ts`, `web/features/chats/hooks/useAlternarFixacaoMensagem.ts`, `web/features/chats/components/BlocoMensagensFixadas.tsx`, `web/features/chats/components/CartaoChat.tsx`, `web/features/chats/components/CabecalhoChat.tsx`, `web/features/chats/components/ComposerMensagem.tsx`, `web/features/chats/components/ItemMensagem.tsx`, `web/features/chats/InicioChats.tsx`, `web/features/chats/TelaChat.tsx`

---

### ✅ Tópico 39 — Carregamento, vazio e erro
- **Status**: Concluído
- **Implementação**: componentes compartilhados `EstadoErroRede` e `EstadoVazio` em `web/shared/components/estado/`, esqueletos específicos no formato de cada lista (`EsqueletoGradeChats`, esqueleto da `SidebarApp`, esqueleto de cabeçalho e bolhas em `TelaChat`), `ErrorBoundary` envolvendo todas as listas conectadas à API (`InicioChats`, `TelaChat`, `SidebarApp`), estados vazios com ação clara para ativos, arquivados e chat sem mensagens, e tela dedicada de chat não encontrado para 404 ou chat de outro usuário.
- **Arquivos**: `web/shared/components/estado/EstadoErroRede.tsx`, `web/shared/components/estado/EstadoVazio.tsx`, `web/shared/components/estado/index.ts`, `web/layouts/SidebarApp.tsx`, `web/features/chats/InicioChats.tsx`, `web/features/chats/TelaChat.tsx`, `web/features/chats/components/ListaMensagens.tsx`

---

### ✅ Tópico 40 — Fechamento do lote 1
- **Status**: Concluído
- **Implementação**: seed de desenvolvimento idempotente (`app:seed` + `PopularChatsExemploService`) populando 8 chats de exemplo (um por cor da paleta `CorChat`) com mensagens, fixados e arquivado para `user@projeto.com`; auditoria confirmando zero consultas ou acesso a banco fora de `src/Repository/`; correção de `.tooling/quality/phpstan.neon` e `JwtMasterCommand` para `make phpstan` passar no nível 6; criação das páginas de documentação de funcionalidades (`CHATS.md` e `MENSAGENS.md`) linkadas no `documentation/README.md`, registro de melhorias pontuais em `documentation/progresso/melhorias/` e sincronização final via `make progresso`. `make lint-all`, `make phpstan`, `npm run type-check`, `npm run build` e `make doctrine-validate` todos verdes.
- **Arquivos**: `src/Service/Sistema/PopularChatsExemploService.php`, `src/Command/AppSeedCommand.php`, `src/Repository/UsuarioRepository.php`, `src/Repository/ChatRepository.php`, `src/DataObject/Chat/CriarChatDTO.php`, `src/DataObject/Mensagem/CriarMensagemDTO.php`, `.tooling/quality/phpstan.neon`, `src/Command/JwtMasterCommand.php`, `documentation/funcionalidades/CHATS.md`, `documentation/funcionalidades/MENSAGENS.md`, `documentation/README.md`, `documentation/stack/FRONTEND.md`, `documentation/progresso/melhorias/MELHORIAS.md`, `documentation/progresso/melhorias/MELHORIAS_1.md`
