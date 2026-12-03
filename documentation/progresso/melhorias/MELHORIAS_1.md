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
