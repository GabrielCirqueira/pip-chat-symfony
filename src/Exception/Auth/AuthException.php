<?php

declare(strict_types=1);

namespace App\Exception\Auth;

final class AuthException extends \DomainException
{
    public static function usuarioNaoAutenticado(): self
    {
        return new self('O usuário não está autenticado.', 401);
    }

    public static function usernameIndisponivel(): self
    {
        return new self('Este nome de usuário já está em uso.', 409);
    }
}
