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
            'id' => $usuario->id(),
            'nomeCompleto' => $usuario->nomeCompleto(),
            'username' => $usuario->username(),
            'roles' => $usuario->getRoles(),
            'criadoEm' => $usuario->criadoEm()->format(\DateTimeInterface::ATOM),
            'onboardingConcluido' => $usuario->isOnboardingConcluido(),
        ];
    }
}
