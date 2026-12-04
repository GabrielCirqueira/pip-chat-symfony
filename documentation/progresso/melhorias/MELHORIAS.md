# Registro de Melhorias e Correções

> Histórico de melhorias pontuais, refinamentos de UI/UX e correções do pip-chart.

> [!IMPORTANT]
> Para registrar uma nova melhoria, siga o fluxo descrito em [README.md](README.md).
> Alterações de frontend → [FRONTEND.md](../../stack/FRONTEND.md). Alterações de backend → [BACKEND.md](../../stack/BACKEND.md).

> Os detalhes de cada melhoria estão nos arquivos desta pasta:
> - **M1–M20** → [MELHORIAS_1.md](MELHORIAS_1.md)

| ID | Melhoria / Tarefa | Status | Data | Detalhes |
|---|---|---|---|---|
| M1 | Corrigir `#[ORM\HasLifecycleCallbacks]` e binding `UuidType::NAME` em `MensagemRepository` | ✅ Concluído | 03/12/2026 | [ver](MELHORIAS_1.md#m1) |
| M2 | Remover dependência ausente `date-fns` de `formatarData.ts` usando `Intl` nativo | ✅ Concluído | 03/12/2026 | [ver](MELHORIAS_1.md#m2) |
| M3 | Corrigir caminho relativo em `.tooling/quality/phpstan.neon` e propriedade não usada em `JwtMasterCommand` | ✅ Concluído | 03/12/2026 | [ver](MELHORIAS_1.md#m3) |
| M4 | Corrigir a rota de renovação do token no interceptor do Axios (`/api/v1/token/refresh`) | ✅ Concluído | 04/12/2026 | [ver](MELHORIAS_1.md#m4) |
| M5 | Prévias de cartão e de mensagens fixadas sem sintaxe markdown (`resumirMarkdown`) | ✅ Concluído | 04/12/2026 | [ver](MELHORIAS_1.md#m5) |
| M6 | Relatório da importação contando chat fracionado em vários lotes mais de uma vez | ✅ Concluído | 04/12/2026 | [ver](MELHORIAS_1.md#m6) |
| M7 | Primeiro boot de produção falhando no `cache:warmup` (console rodando como root) | ✅ Concluído | 04/12/2026 | [ver](MELHORIAS_1.md#m7) |
| M8 | Imagem de produção com `vendor` de dev e `.env` local; chaves JWT sem volume | ✅ Concluído | 04/12/2026 | [ver](MELHORIAS_1.md#m8) |
