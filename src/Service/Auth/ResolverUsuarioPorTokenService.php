<?php

declare(strict_types=1);

namespace App\Service\Auth;

use App\Entity\Usuario;
use App\Exception\Auth\AuthException;
use Symfony\Bundle\SecurityBundle\Security;

final readonly class ResolverUsuarioPorTokenService
{
    public function __construct(
        private Security $security,
    ) {
    }

    public function executar(): Usuario
    {
        $usuario = $this->security->getUser();

        if (!$usuario instanceof Usuario) {
            throw AuthException::usuarioNaoAutenticado();
        }

        return $usuario;
    }
}
