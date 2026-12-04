# Registro de Melhorias e Correções

> Histórico de melhorias pontuais, refinamentos de UI/UX e correções do pip-chart.

> [!IMPORTANT]
> Para registrar uma nova melhoria, siga o fluxo descrito em [README.md](README.md).
> Alterações de frontend → [FRONTEND.md](../../stack/FRONTEND.md). Alterações de backend → [BACKEND.md](../../stack/BACKEND.md).

> Os detalhes de cada melhoria estão nos arquivos desta pasta:
> - **M1–M20** → [MELHORIAS_1.md](MELHORIAS_1.md)

| ID | Melhoria / Tarefa | Status | Data | Detalhes |
|---|---|---|---|---|
| M1 | Corrigir `#[ORM\HasLifecycleCallbacks]` e binding `UuidType::NAME` em `MensagemRepository` | ✅ Concluído | 2026-12-03 | [ver](MELHORIAS_1.md#m1) |
| M2 | Remover dependência ausente `date-fns` de `formatarData.ts` usando `Intl` nativo | ✅ Concluído | 2026-12-03 | [ver](MELHORIAS_1.md#m2) |
| M3 | Corrigir caminho relativo em `.tooling/quality/phpstan.neon` e propriedade não usada em `JwtMasterCommand` | ✅ Concluído | 2026-12-03 | [ver](MELHORIAS_1.md#m3) |
| M4 | Corrigir a rota de renovação do token no interceptor do Axios (`/api/v1/token/refresh`) | ✅ Concluído | 04/12/2026 | [ver](MELHORIAS_1.md#m4) |
| M5 | Prévias de cartão e de mensagens fixadas sem sintaxe markdown (`resumirMarkdown`) | ✅ Concluído | 04/12/2026 | [ver](MELHORIAS_1.md#m5) |
