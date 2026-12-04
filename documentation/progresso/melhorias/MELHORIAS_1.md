# Melhorias 1–20

> Detalhamento das melhorias **M1–M20**. Cada bloco tem no máximo 20 itens.

---

### M1 — Corrigir `#[ORM\HasLifecycleCallbacks]` e binding `UuidType::NAME` {#m1}
- **Problema:** `Chat` e `Mensagem` declaravam `#[ORM\PreUpdate]` sem `#[ORM\HasLifecycleCallbacks]`, impedindo atualização automática de `atualizadoEm`; além disso, `MensagemRepository::listarPorChat()` passava a entidade `Chat` diretamente em DQL com PK `BINARY(16)`, retornando lista vazia.
- **Correção:** adicionado `#[ORM\HasLifecycleCallbacks]` nas duas entidades e `->setParameter('chat', $chat->uuid(), UuidType::NAME)` em `MensagemRepository::listarPorChat()`.

### M2 — Substituir `date-fns` ausente por `Intl` nativo em `formatarData.ts` {#m2}
- **Problema:** `web/shared/utils/formatarData.ts` importava `date-fns` e `date-fns/locale`, ausentes no `package.json`, quebrando `npm run type-check` e o build Vite quando `@/shared/utils` era importado.
- **Correção:** reimplementadas `formatarData`, `formatarDataHora` e `tempoRelativo` com `Intl.DateTimeFormat` e `Intl.RelativeTimeFormat` (`pt-BR`), sem novas dependências.

### M3 — Corrigir `make phpstan` no repositório {#m3}
- **Problema:** `.tooling/quality/phpstan.neon` apontava para `paths: [src]` (resolvido como `.tooling/quality/src`), e `JwtMasterCommand` mantinha propriedade `$params` não utilizada.
- **Correção:** ajustado `paths` para `../../src` e removida a propriedade não usada, deixando `make phpstan` verde no nível 6.

### M4 — Corrigir a rota de renovação do token no interceptor do Axios {#m4}
- **Problema:** `web/config/api.ts` renovava o token em `/api/token/refresh`, mas o firewall do Symfony atende em `/api/v1/token/refresh`. A chamada voltava `401` (`JWT Token not found`) e o usuário era deslogado quando o access token expirava (1 hora), em vez de ter a sessão renovada.
- **Correção:** URL de renovação e verificação de loop no interceptor trocadas para `/api/v1/token/refresh`. Conferido com `curl`: o caminho novo devolve token e refresh token novos.

### M5 — Prévias sem sintaxe markdown {#m5}
- **Problema:** com o markdown nas mensagens (tópico 41), a prévia da última nota no `CartaoChat` e o bloco de mensagens fixadas mostravam o texto cru (`## Título`, `**negrito**`, `- [ ] item`).
- **Correção:** novo `resumirMarkdown` em `web/shared/utils/resumirMarkdown.ts`, que transforma o markdown numa linha de texto puro (títulos, ênfases, links, listas, checklists, código e citações), sem mexer em `snake_case` nem em `2 * 3`. Usado no `CartaoChat` e no `BlocoMensagensFixadas`.
