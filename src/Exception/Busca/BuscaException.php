<?php

declare(strict_types=1);

namespace App\Exception\Busca;

final class BuscaException extends \DomainException
{
    public static function criteriosObrigatorios(): self
    {
        return new self('Informe ao menos um critério de busca: texto, etiqueta, chat, fixação ou período.', 422);
    }

    public static function periodoInvalido(): self
    {
        return new self('O período de busca é inválido: a data final deve ser igual ou posterior à data inicial.', 422);
    }
}
