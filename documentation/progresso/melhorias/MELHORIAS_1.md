# Melhorias 1–20

> Detalhamento das melhorias **M1–M20**. Cada bloco tem no máximo 20 itens.

---

<a id="m1"></a>

### M1 — Corrigir `#[ORM\HasLifecycleCallbacks]` e binding `UuidType::NAME`
- **Problema:** `Chat` e `Mensagem` declaravam `#[ORM\PreUpdate]` sem `#[ORM\HasLifecycleCallbacks]`, impedindo atualização automática de `atualizadoEm`; além disso, `MensagemRepository::listarPorChat()` passava a entidade `Chat` diretamente em DQL com PK `BINARY(16)`, retornando lista vazia.
- **Correção:** adicionado `#[ORM\HasLifecycleCallbacks]` nas duas entidades e `->setParameter('chat', $chat->uuid(), UuidType::NAME)` em `MensagemRepository::listarPorChat()`.

<a id="m2"></a>

### M2 — Substituir `date-fns` ausente por `Intl` nativo em `formatarData.ts`
- **Problema:** `web/shared/utils/formatarData.ts` importava `date-fns` e `date-fns/locale`, ausentes no `package.json`, quebrando `npm run type-check` e o build Vite quando `@/shared/utils` era importado.
- **Correção:** reimplementadas `formatarData`, `formatarDataHora` e `tempoRelativo` com `Intl.DateTimeFormat` e `Intl.RelativeTimeFormat` (`pt-BR`), sem novas dependências.

<a id="m3"></a>

### M3 — Corrigir `make phpstan` no repositório
- **Problema:** `.tooling/quality/phpstan.neon` apontava para `paths: [src]` (resolvido como `.tooling/quality/src`), e `JwtMasterCommand` mantinha propriedade `$params` não utilizada.
- **Correção:** ajustado `paths` para `../../src` e removida a propriedade não usada, deixando `make phpstan` verde no nível 6.

<a id="m4"></a>

### M4 — Corrigir a rota de renovação do token no interceptor do Axios
- **Problema:** `web/config/api.ts` renovava o token em `/api/token/refresh`, mas o firewall do Symfony atende em `/api/v1/token/refresh`. A chamada voltava `401` (`JWT Token not found`) e o usuário era deslogado quando o access token expirava (1 hora), em vez de ter a sessão renovada.
- **Correção:** URL de renovação e verificação de loop no interceptor trocadas para `/api/v1/token/refresh`. Conferido com `curl`: o caminho novo devolve token e refresh token novos.

<a id="m5"></a>

### M5 — Prévias sem sintaxe markdown
- **Problema:** com o markdown nas mensagens (tópico 41), a prévia da última nota no `CartaoChat` e o bloco de mensagens fixadas mostravam o texto cru (`## Título`, `**negrito**`, `- [ ] item`).
- **Correção:** novo `resumirMarkdown` em `web/shared/utils/resumirMarkdown.ts`, que transforma o markdown numa linha de texto puro (títulos, ênfases, links, listas, checklists, código e citações), sem mexer em `snake_case` nem em `2 * 3`. Usado no `CartaoChat` e no `BlocoMensagensFixadas`.

<a id="m6"></a>

### M6 — Relatório da importação contando chat fracionado várias vezes
- **Problema:** um chat com mais mensagens que o limite por lote é enviado em vários lotes. O relatório somava `chatsExistentes` de cada parte: ao reimportar o backup de conferência (60 chats, um deles com 1.200 notas), aparecia "62 chats já existentes".
- **Correção:** `LoteEnvioImportacao.continuacaoDeChat` marca a 2ª parte em diante (`dividirChatsEmLotes`), e `useImportarBackup` só soma os totais de chats no primeiro lote de cada chat. As mensagens continuam somadas em todos. O relatório da reimportação mostra 60.

<a id="m7"></a>

### M7 — Primeiro boot de produção falhando no `cache:warmup`
- **Problema:** o `bootstrap.sh` rodava as migrations como root, o que criava `var/cache/prod` com dono root; em seguida o `cache:warmup` como `www-data` falhava com `Permission denied` e o container não subia. Achado ao subir a imagem de produção do zero, com banco vazio.
- **Correção:** função `console()` no `bootstrap.sh` que roda todo comando do console como `www-data` (espera do banco, migrations e warmup). Conferido em dois boots: banco novo e chaves já existentes.

<a id="m8"></a>

### M8 — Imagem de produção levando `vendor` de dev e `.env` local
- **Problema:** sem `.dockerignore` para o `Dockerfile.prod`, o `COPY . .` do estágio builder sobrescrevia o `vendor` instalado com `--no-dev` pelo `vendor` local (com PHPStan, PHP-CS-Fixer etc.) e copiava `.env`, `node_modules` e chaves `.pem` para dentro das camadas. Além disso, sem volume para `config/jwt`, cada novo deploy gerava chaves JWT novas e derrubava todas as sessões.
- **Correção:** `devops/php/Dockerfile.prod.dockerignore` (contexto caiu para ~100 kB) e volume `jwt_keys` no `docker-compose.prod.yaml`. A imagem foi conferida: sem `.env`, sem `.pem`, só dependências de produção.
