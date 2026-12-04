<?php

declare(strict_types=1);

namespace App\Service\Onboarding;

use App\Entity\Usuario;
use App\Repository\UsuarioRepository;

final readonly class ConcluirOnboardingService
{
    public function __construct(
        private UsuarioRepository $usuarioRepository,
    ) {
    }

    public function executar(Usuario $usuario): Usuario
    {
        if ($usuario->isOnboardingConcluido()) {
            return $usuario;
        }

        $usuario->concluirOnboarding();
        $this->usuarioRepository->salvar($usuario);

        return $usuario;
    }
}
