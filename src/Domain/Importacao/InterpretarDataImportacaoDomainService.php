<?php

declare(strict_types=1);

namespace App\Domain\Importacao;

use App\Exception\Importacao\ImportacaoException;

final readonly class InterpretarDataImportacaoDomainService
{
    public function executar(?string $valor, string $campo): ?\DateTimeImmutable
    {
        if (null === $valor) {
            return null;
        }

        $limpo = trim($valor);

        if ('' === $limpo) {
            return null;
        }

        if (ctype_digit($limpo)) {
            $numero = (int) $limpo;
            $segundos = $numero > 9999999999 ? (int) floor($numero / 1000) : $numero;

            return (new \DateTimeImmutable())->setTimestamp($segundos);
        }

        try {
            return new \DateTimeImmutable($limpo);
        } catch (\DateMalformedStringException $erro) {
            throw ImportacaoException::dataInvalida($campo);
        }
    }
}
