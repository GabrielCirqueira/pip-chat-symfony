# Funcionalidade — Primeiro acesso e onboarding

Quem cria a conta vê, no topo da tela **Início** (`/app`), o quadro **Boas-vindas** com três passos curtos, o atalho para trazer o histórico do PipChat antigo e a opção de criar um chat de exemplo. O quadro some com um clique e não volta mais, em nenhum aparelho.

---

## Regras

- **Quando aparece:** `usuario.onboardingConcluido === false` (vem de `/api/v1/auth/me`), na visão **Ativos**, depois que a lista de chats carregou. Enquanto o quadro está visível, o estado vazio "Crie seu primeiro chat" não é mostrado, para não repetir a chamada.
- **Passos:**

| # | Passo | Concluído quando | Ação |
| :--- | :--- | :--- | :--- |
| 1 | Crie seu primeiro chat | o usuário tem ao menos um chat ativo | abre o formulário de novo chat (`?nova=1`) |
| 2 | Escreva uma nota | a soma de notas dos chats ativos é maior que zero | abre o chat com atividade mais recente |
| 3 | Experimente o PiP | uma janela flutuante foi aberta com sucesso neste navegador | abre o chat com atividade mais recente |

  Os passos 1 e 2 vêm dos dados reais. O passo 3 é gravado em `localStorage` (`pipchat.onboarding.pip-experimentado`) por `marcarPipComoExperimentado()`, chamado pelo `TelaChat` quando o PiP abre.
- **Histórico antigo:** o cartão "Trazer meu histórico do PipChat antigo" leva a `/app/importacao`.
- **Chat de exemplo (opcional):** cria "Boas-vindas ao PipChat" (👋, roxo) com três notas: uma em markdown, fixada; um checklist com `#pipchat`; uma dica com `#ideias`. Usa `idOrigem = onboarding-boas-vindas`, então clicar de novo devolve o mesmo chat em vez de duplicar. Depois de criar, o app abre o chat.
- **Dispensar:** o `X` no canto, "Agora não, obrigado" ou "Fechar" (quando os três passos estão feitos) chamam `POST /api/v1/onboarding/conclusao`, que grava `usuario.onboarding_concluido_em`. O `useAuthStore` recebe o usuário atualizado e o quadro some na hora. A conclusão fica no servidor, por isso vale em todos os aparelhos.
- **Contas que já existiam** antes da migration `Version20261204173900` têm a coluna nula e veem o quadro uma vez, o que também apresenta a importação do histórico.

## Backend

| Peça | Arquivo |
| :--- | :--- |
| Controller | `src/Controller/Onboarding/OnboardingController.php` |
| Orquestração | `src/Feature/Onboarding/OnboardingFeature.php` |
| Services | `src/Service/Onboarding/ConcluirOnboardingService.php`, `src/Service/Onboarding/CriarChatExemploOnboardingService.php` |
| Entidade | `Usuario::concluirOnboarding()`, `Usuario::isOnboardingConcluido()` |

## Frontend

| Peça | Arquivo |
| :--- | :--- |
| Quadro e passos | `web/features/onboarding/components/BoasVindas.tsx`, `PassoOnboarding.tsx` |
| Hooks | `web/features/onboarding/hooks/useConcluirOnboarding.ts`, `useCriarChatExemplo.ts` |
| Progresso local do PiP | `web/features/onboarding/progressoLocal.ts` |
| Uso | `web/features/chats/InicioChats.tsx`, `web/features/chats/TelaChat.tsx` |
