<?php

declare(strict_types=1);

namespace App\Exception\Etiqueta;

final class EtiquetaException extends \DomainException
{
    public static function nomeInvalido(): self
    {
        return new self('O nome da etiqueta é inválido.', 422);
    }
}
