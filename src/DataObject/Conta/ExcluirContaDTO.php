<?php

declare(strict_types=1);

namespace App\DataObject\Conta;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class ExcluirContaDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'Informe sua senha para confirmar a exclusão.')]
        public string $senha,
    ) {
    }

    public function senha(): string
    {
        return $this->senha;
    }
}
