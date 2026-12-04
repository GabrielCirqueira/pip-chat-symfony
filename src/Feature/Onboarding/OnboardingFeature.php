<?php

declare(strict_types=1);

namespace App\Feature\Onboarding;

use App\Entity\Chat;
use App\Entity\Usuario;
use App\Service\Onboarding\ConcluirOnboardingService;
use App\Service\Onboarding\CriarChatExemploOnboardingService;

final readonly class OnboardingFeature
{
    public function __construct(
        private ConcluirOnboardingService $concluirOnboardingService,
        private CriarChatExemploOnboardingService $criarChatExemploService,
    ) {
    }

    public function concluir(Usuario $usuario): Usuario
    {
        return $this->concluirOnboardingService->executar($usuario);
    }

    public function criarChatExemplo(Usuario $usuario): Chat
    {
        return $this->criarChatExemploService->executar($usuario);
    }
}
