<?php

declare(strict_types=1);

namespace App\DataObject\Mensagem;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class AlternarChecklistDTO
{
    public function __construct(
        #[Assert\GreaterThanOrEqual(value: 0, message: 'O índice do item do checklist deve ser zero ou maior.')]
        public int $indice,
    ) {
    }

    public static function criar(int $indice): self
    {
        return new self($indice);
    }

    public function indice(): int
    {
        return $this->indice;
    }
}
