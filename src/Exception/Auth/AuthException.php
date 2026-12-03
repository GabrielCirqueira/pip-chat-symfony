<?php

declare(strict_types=1);

namespace App\Exception\Auth;

final class AuthException extends \DomainException
{
    public static function usuarioNaoAutenticado(): self
    {
        return new self('O usuário não está autenticado.', 401);
    }
}
