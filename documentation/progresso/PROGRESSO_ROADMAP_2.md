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

### ⏳ Tópico 26 — Entidade Chat, migration e repository
- **Status**: Pendente

### ⏳ Tópico 27 — Entidade Mensagem, migration e repository
- **Status**: Pendente

### ⏳ Tópico 28 — API de chats
- **Status**: Pendente

### ⏳ Tópico 29 — API de mensagens
- **Status**: Pendente

### ⏳ Tópico 30 — Fixar e arquivar no backend
- **Status**: Pendente

### ⏳ Tópico 31 — Layout do app autenticado e rotas
- **Status**: Pendente

### ⏳ Tópico 32 — Types, api e hooks de chats
- **Status**: Pendente

### ⏳ Tópico 33 — Tela Início com cards coloridos
- **Status**: Pendente

### ⏳ Tópico 34 — Criar e editar chat
- **Status**: Pendente

### ⏳ Tópico 35 — Tela do chat e lista de mensagens
- **Status**: Pendente

### ⏳ Tópico 36 — Composer de mensagem
- **Status**: Pendente

### ⏳ Tópico 37 — Ações da mensagem
- **Status**: Pendente

### ⏳ Tópico 38 — Fixar e arquivar no frontend
- **Status**: Pendente

### ⏳ Tópico 39 — Carregamento, vazio e erro
- **Status**: Pendente

### ⏳ Tópico 40 — Fechamento do lote 1
- **Status**: Pendente
