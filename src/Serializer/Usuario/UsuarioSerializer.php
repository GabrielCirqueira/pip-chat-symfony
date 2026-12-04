<?php

declare(strict_types=1);

namespace App\Serializer\Usuario;

use App\Entity\Usuario;

final class UsuarioSerializer
{
    /**
     * @return array<string, mixed>
     */
    public function serializar(Usuario $usuario): array
    {
        return [
            'id' => $usuario->getId(),
            'nomeCompleto' => $usuario->getNomeCompleto(),
            'username' => $usuario->getUsername(),
            'roles' => $usuario->getRoles(),
            'criadoEm' => $usuario->getCriadoEm()->format(\DateTimeInterface::ATOM),
            'onboardingConcluido' => $usuario->isOnboardingConcluido(),
        ];
    }
}
