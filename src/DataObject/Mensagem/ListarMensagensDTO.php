<?php

declare(strict_types=1);

namespace App\DataObject\Mensagem;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class ListarMensagensDTO
{
    private const LIMITE_PADRAO = 30;

    public function __construct(
        #[Assert\Uuid(message: 'O cursor informado é inválido.')]
        public ?string $antesDe = null,
        #[Assert\Range(min: 1, max: 100, notInRangeMessage: 'O limite deve ficar entre 1 e 100.')]
        public int $limite = self::LIMITE_PADRAO,
    ) {
    }

    public function antesDe(): ?string
    {
        return $this->antesDe;
    }

    public function limite(): int
    {
        return $this->limite;
    }
}

