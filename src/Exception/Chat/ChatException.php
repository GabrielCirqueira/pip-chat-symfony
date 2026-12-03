<?php

declare(strict_types=1);

namespace App\Exception\Chat;

final class ChatException extends \DomainException
{
    public static function naoEncontrado(): self
    {
        return new self('Chat não encontrado.', 404);
    }

    public static function idOrigemDuplicado(string $idOrigem): self
    {
        return new self(sprintf('Já existe um chat com o identificador de origem "%s".', $idOrigem), 409);
    }

    public static function arquivado(): self
    {
        return new self('O chat está arquivado e não aceita novas mensagens.', 409);
    }

    public static function tituloInvalido(): self
    {
        return new self('O título do chat é inválido.', 422);
    }

    public static function emojiInvalido(): self
    {
        return new self('O emoji do chat é inválido.', 422);
    }

    public static function idOrigemInvalido(): self
    {
        return new self('O identificador de origem do chat é inválido.', 422);
    }
}
