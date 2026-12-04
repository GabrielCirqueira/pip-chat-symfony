<?php

declare(strict_types=1);

namespace App\Exception\Importacao;

final class ImportacaoException extends \DomainException
{
    public static function dataInvalida(string $campo): self
    {
        return new self(sprintf('A data informada em "%s" é inválida.', $campo), 422);
    }

    public static function loteVazio(): self
    {
        return new self('O lote de importação deve conter ao menos um chat.', 422);
    }
}
