<?php

declare(strict_types=1);

namespace App\Exception\Conta;

final class ContaException extends \DomainException
{
    public static function senhaAtualIncorreta(): self
    {
        return new self('A senha atual está incorreta.', 422);
    }

    public static function novaSenhaIgualAAtual(): self
    {
        return new self('A nova senha precisa ser diferente da senha atual.', 422);
    }

    public static function senhaDeConfirmacaoIncorreta(): self
    {
        return new self('A senha informada não confere. A conta não foi excluída.', 422);
    }
}
