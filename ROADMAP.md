# Roadmap — Núcleo do PipChat: chats e mensagens

> Substitua este arquivo na raiz (`ROADMAP.md`) a cada novo lote.
> O histórico concluído não fica aqui — ele vive em `documentation/progresso/`.
> Spec: [README.md](README.md) · depois de preencher: `make progresso`

**Numeração:** tópicos 21–40.

## Índice

| # | Tópico |
|---|---|
| 21 | Limpeza do template e marca PipChat |
| 22 | Paleta e tema PipChat claro e escuro |
| 23 | Cores dos chats na paleta |
| 24 | Enums do domínio e exceções de contexto |
| 25 | Resolver o usuário autenticado |
| 26 | Entidade Chat, migration e repository |
| 27 | Entidade Mensagem, migration e repository |
| 28 | API de chats |
| 29 | API de mensagens |
| 30 | Fixar e arquivar no backend |
| 31 | Layout do app autenticado e rotas |
| 32 | Types, api e hooks de chats |
| 33 | Tela Início com cards coloridos |
| 34 | Criar e editar chat |
| 35 | Tela do chat e lista de mensagens |
| 36 | Composer de mensagem |
| 37 | Ações da mensagem |
| 38 | Fixar e arquivar no frontend |
| 39 | Carregamento, vazio e erro |
| 40 | Fechamento do lote 1 |

## Checklist

- [x] **21. Limpeza do template e marca PipChat**
- [x] **22. Paleta e tema PipChat claro e escuro**
- [x] **23. Cores dos chats na paleta**
- [x] **24. Enums do domínio e exceções de contexto**
- [x] **25. Resolver o usuário autenticado**
- [x] **26. Entidade Chat, migration e repository**
- [x] **27. Entidade Mensagem, migration e repository**
- [x] **28. API de chats**
- [x] **29. API de mensagens**
- [ ] **30. Fixar e arquivar no backend**
- [ ] **31. Layout do app autenticado e rotas**
- [ ] **32. Types, api e hooks de chats**
- [ ] **33. Tela Início com cards coloridos**
- [ ] **34. Criar e editar chat**
- [ ] **35. Tela do chat e lista de mensagens**
- [ ] **36. Composer de mensagem**
- [ ] **37. Ações da mensagem**
- [ ] **38. Fixar e arquivar no frontend**
- [ ] **39. Carregamento, vazio e erro**
- [ ] **40. Fechamento do lote 1**

## Detalhamento

### Tópico 21 — Limpeza do template e marca PipChat

**O que existe hoje:** o repositório é o skeleton com a landing de showcase (`Home.tsx`, mais de 700 linhas), comentários espalhados em arquivos do template (`RotaProtegida`, hooks, utils) e textos e metadados com o nome do template.

**Por que importa:** tudo que for criado depois herda a bagunça, e a regra de zero comentários e o checklist de PR já nascem quebrados.

**O que precisa acontecer:** remover o showcase e deixar uma landing pública enxuta (nome, três benefícios, botões Entrar e Criar conta); retirar os comentários do código do template (mantendo só DocBlocks de Services e Utils); textos em português; README, `index.html` e `useSEO` com a identidade PipChat; `make lint-all` verde.


**Documentação:** atualizar `README.md` e `documentation/README.md` com o nome e a identidade do PipChat e conferir links quebrados depois da limpeza.
---

### Tópico 22 — Paleta e tema PipChat claro e escuro

**O que existe hoje:** paleta gerada por `scripts/gerar-paleta-brand.sh` com a cor e o nome herdados do template, `ThemeContext` com a classe `dark` no `<html>` e toggle no Header.

**Por que importa:** a identidade visual nova depende de tokens consistentes. Sem eles, cada tela escolhe cor por conta própria, como acontecia no PipChat antigo.

**O que precisa acontecer:** definir a cor brand do PipChat pelo script e renomear a paleta para `pip_chart`; criar tokens semânticos de fundo, superfície, borda e texto para os dois temas; fontes servidas localmente (Poppins e Lato já estão no `package.json`); preferência de tema persistida; zero hex fora do arquivo de tema.


**Documentação:** registrar a paleta `pip_chart`, os tokens semânticos e o comportamento dos temas em `documentation/guias/DESIGN.md`, e a regra de uso de cores em `documentation/stack/FRONTEND.md`.
---

### Tópico 23 — Cores dos chats na paleta

**O que existe hoje:** só existem escalas de marca, cinza e semânticas (azul, verde, etc.), nenhuma pensada para diferenciar chats entre si.

**Por que importa:** os cards coloridos por chat são a base do visual novo, e as cores precisam ter contraste suficiente nos dois temas.

**O que precisa acontecer:** oito escalas categóricas (ardósia, azul, verde, amarelo, laranja, vermelho, rosa, roxo) com os tons usados nos cards (fundo suave, borda, destaque, fundo escuro); contraste AA conferido no claro e no escuro; helper `corDoChat` em `shared/utils` que traduz o valor do Enum para os tokens.

---

### Tópico 24 — Enums do domínio e exceções de contexto

**O que existe hoje:** `src/Enum` está vazio e `src/Exception` só tem a exceção HTTP do template.

**Por que importa:** cor e ordenação são conjuntos fechados, e sem Enum viram string solta. Sem exceções de contexto, cada erro vira `DomainException` genérica, o que a guia proíbe.

**O que precisa acontecer:** `CorChat` e `OrdenacaoChat` em `src/Enum/`; `ChatException` e `MensagemException` em `src/Exception/` com factories estáticos descritivos, mensagem em frase completa e status HTTP correto (404, 409, 422).

---

### Tópico 25 — Resolver o usuário autenticado

**O que existe hoje:** a guia manda resolver o usuário por um `ResolverUsuarioPorTokenService`, mas `src/Service` está vazio e esse serviço não existe.

**Por que importa:** todo endpoint de chats e mensagens precisa filtrar por dono. Sem um ponto único, cada controller resolve o usuário do seu jeito e um esquecimento vira vazamento de dados.

**O que precisa acontecer:** serviço em `src/Service/Auth/` que devolve o `Usuario` do token ou lança a exceção 401; usado por todos os controllers novos.

---

### Tópico 26 — Entidade Chat, migration e repository

**O que existe hoje:** só existem `Usuario` e `RefreshToken`; o `Usuario` usa id inteiro por ser contrato do `UserInterface`.

**Por que importa:** o chat é a raiz do domínio, e o modelo precisa já prever fixar, arquivar e importar para não exigir várias migrations depois.

**O que precisa acontecer:** entidade `Chat` com UUID, dono, título, cor (Enum), emoji, `fixado`, `arquivadoEm`, `ultimaAtividadeEm`, datas de criação e atualização e `idOrigem` opcional; índices por usuário, fixação e atividade e índice único em usuário e `idOrigem`; predicados `isFixado()` e `isArquivado()`; `fromDTO`; migration gerada só por `make doctrine-diff`; `ChatRepository` com busca por UUID e usuário, listagem, `salvar` e `remover`.

---

### Tópico 27 — Entidade Mensagem, migration e repository

**O que existe hoje:** não há mensagens no domínio.

**Por que importa:** as mensagens são o conteúdo principal e as que mais crescem. Índices e consultas ruins aqui pesam no sistema inteiro.

**O que precisa acontecer:** entidade `Mensagem` com UUID, chat, conteúdo (texto longo), `fixada`, `editadaEm`, `idOrigem` opcional e datas; índice por chat e data, e índice único em chat e `idOrigem`; `Chat` como Aggregate Root (`adicionarMensagem`, `removerMensagem`) e nunca persistir `Mensagem` solta; `MensagemRepository` com leitura paginada por cursor; migration por `make doctrine-diff`.


**Documentação:** descrever o modelo de dados (Chat, Mensagem, índices, Aggregate Root e `idOrigem`) em `documentation/referencia/DOCUMENTACAO_TECNICA.md` e as regras das entidades em `documentation/stack/BACKEND.md`.
---

### Tópico 28 — API de chats

**O que existe hoje:** apenas as rotas de autenticação.

**Por que importa:** é o contrato que o frontend vai consumir, e precisa ser estável desde o início.

**O que precisa acontecer:** `ChatController` em `/api/v1/chats` (listar, buscar, criar, editar, excluir) apenas orquestrando; DTOs `final readonly` com validação; um Service por ação; `ChatSerializer` na saída; filtro de arquivados, ordenação e paginação; sempre filtrando pelo dono.

---

### Tópico 29 — API de mensagens

**O que existe hoje:** nada.

**Por que importa:** o chat é rolado para cima para carregar o histórico. Paginação por número de página quebra quando chegam mensagens novas.

**O que precisa acontecer:** criar, editar (preenchendo `editadaEm`) e excluir mensagens; listagem por cursor (`antesDe`) em `/api/v1/chats/{uuid}/mensagens`; cada envio atualiza `ultimaAtividadeEm` do chat; `MensagemSerializer`; limite de tamanho do texto validado no DTO.


**Documentação:** registrar em `documentation/stack/BACKEND.md` a tabela de rotas de chats e mensagens e o formato da paginação por cursor, com a decisão (por que não usar número de página) na seção de ADRs de `documentation/guias/GUIA-GERAL.md`.
---

### Tópico 30 — Fixar e arquivar no backend

**O que existe hoje:** nenhuma ação de fixar ou arquivar.

**Por que importa:** são as duas formas de organizar sem criar pastas, e fazem parte da promessa de simplicidade.

**O que precisa acontecer:** endpoints `PATCH` para alternar a fixação de chat e mensagem e o arquivamento de chat; métodos de intenção na entidade (`alternarFixacao`, `arquivar`, `restaurar`); retorno do objeto atualizado pelo Serializer.

---

### Tópico 31 — Layout do app autenticado e rotas

**O que existe hoje:** `MainLayout` com Header e Footer pensados para a landing, e `/app` apontando para a Home.

**Por que importa:** a área logada precisa de navegação própria. Reaproveitar o layout da landing deixaria o app com cara de site institucional.

**O que precisa acontecer:** casca do app com sidebar (nova nota, busca, chats fixados e recentes, configurações) e header com tema e usuário; no celular a sidebar vira Drawer; rotas lazy e protegidas `/app`, `/app/chats/:uuid`, `/app/busca` e `/app/configuracoes`; `useSEO` com `noindex` nas rotas privadas.


**Documentação:** atualizar o mapa de rotas e a estrutura de `features/` em `documentation/stack/FRONTEND.md`, `documentation/guias/Estruturação.md` e `documentation/referencia/STRUCTURE.md`.
---

### Tópico 32 — Types, api e hooks de chats

**O que existe hoje:** não existe a feature `chats` no frontend.

**Por que importa:** é a base de dados de todas as telas seguintes. Fazer certo uma vez evita retrabalho.

**O que precisa acontecer:** `features/chats/types.ts` com os nomes idênticos aos do backend; `api.ts` usando só a instância de `config/api.ts`; hooks de listar, buscar, criar, editar e excluir com TanStack Query; toasts dentro dos hooks; invalidação de cache correta.

---

### Tópico 33 — Tela Início com cards coloridos

**O que existe hoje:** não há tela inicial logada.

**Por que importa:** é a primeira impressão do sistema e o lugar onde o usuário decide o que fazer.

**O que precisa acontecer:** grade de `CartaoChat` com cor, emoji, título e última mensagem; fixados primeiro; botão grande Nova nota; atalho Retomar o último chat; dois números discretos (total de notas e da semana); esqueleto de carregamento e estado vazio com chamada para criar o primeiro chat.

---

### Tópico 34 — Criar e editar chat

**O que existe hoje:** não há formulário de chat.

**Por que importa:** cor e emoji definem a identidade de cada chat, e o fluxo precisa ser rápido, com poucos campos.

**O que precisa acontecer:** Dialog no desktop e Drawer no celular, usando o padrão de `shared/components/responsive`; campos título, cor e emoji (lista curada, sem biblioteca pesada); validação com Zod; criar e editar usam o mesmo formulário; ao criar, abre o chat novo.

---

### Tópico 35 — Tela do chat e lista de mensagens

**O que existe hoje:** não há tela de chat.

**Por que importa:** é onde o usuário passa a maior parte do tempo. A experiência de rolagem precisa ser firme, o que o app antigo não conseguia.

**O que precisa acontecer:** lista com `useInfiniteQuery` por cursor; carregar mensagens antigas ao rolar para cima sem pular a posição; rolar para o fim ao enviar; suporte a abrir já posicionado numa mensagem (`?mensagem=uuid`), usado depois pela busca; cabeçalho com o título, cor e contagem.

---

### Tópico 36 — Composer de mensagem

**O que existe hoje:** não há caixa de envio.

**Por que importa:** é a ação mais repetida do sistema. Perder texto digitado é o pior erro possível.

**O que precisa acontecer:** campo que cresce com o texto; Enter envia e Shift+Enter quebra linha; rascunho salvo por chat no navegador com debounce e limpo ao enviar; envio otimista; botão desabilitado quando vazio; contador perto do limite.

---

### Tópico 37 — Ações da mensagem

**O que existe hoje:** nenhuma ação sobre mensagens.

**Por que importa:** editar e excluir sem medo é o que torna o sistema confortável de usar no dia a dia.

**O que precisa acontecer:** editar no próprio lugar (Enter salva, Esc cancela); excluir com toast de desfazer por alguns segundos, no lugar do `window.confirm`; copiar texto; selo "editada"; ações visíveis ao passar o mouse e sempre acessíveis por toque e teclado.

---

### Tópico 38 — Fixar e arquivar no frontend

**O que existe hoje:** os endpoints do tópico 30 ainda não têm interface.

**Por que importa:** é a organização que substitui as pastas, e precisa responder na hora para parecer leve.

**O que precisa acontecer:** botão de pino nos cards e nas mensagens; mensagens fixadas num bloco no topo do chat; arquivar e restaurar chats, com seção ou filtro de arquivados; atualização otimista com retorno ao estado anterior em caso de erro.

---

### Tópico 39 — Carregamento, vazio e erro

**O que existe hoje:** o template tem `ErrorBoundary` e página 404, mas as listas novas ainda não os usam.

**Por que importa:** sem esses estados, qualquer falha de rede ou lista vazia deixa a tela em branco e confunde o usuário.

**O que precisa acontecer:** esqueleto no formato de cada lista (Subflow); `ErrorBoundary` em volta das listas que buscam dados; estados vazios com texto curto e botão de ação; erro de rede com botão Tentar novamente; chat inexistente ou de outro usuário cai numa tela clara de não encontrado.

---

### Tópico 40 — Fechamento do lote 1

**O que existe hoje:** as peças do núcleo estão prontas, mas ainda não foram validadas em conjunto.

**Por que importa:** o lote 2 constrói em cima deste. Dívida aqui se multiplica depois.

**O que precisa acontecer:** seed de desenvolvimento com um chat de exemplo por cor; `make lint-all`, `make phpstan` e `npm run type-check` passando; revisão de que nenhuma consulta nem acesso a banco ficou fora do Repository; `make progresso` rodado e este lote marcado.

**Documentação:** preencher as páginas dos tópicos 21–40 em `documentation/progresso/PROGRESSO_ROADMAP_2.md` (o `make progresso` cria a página); conferir que `BACKEND.md`, `FRONTEND.md` e `DOCUMENTACAO_TECNICA.md` refletem o que foi feito; criar `documentation/funcionalidades/` com uma página por funcionalidade (Chats e Mensagens) e linkar no `documentation/README.md`; problemas pontuais encontrados no caminho vão para `documentation/progresso/melhorias/`.
