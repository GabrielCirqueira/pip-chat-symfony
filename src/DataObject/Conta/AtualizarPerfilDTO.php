<?php

declare(strict_types=1);

namespace App\DataObject\Conta;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class AtualizarPerfilDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'O nome completo é obrigatório.', normalizer: 'trim')]
        #[Assert\Length(
            min: 3,
            max: 255,
            minMessage: 'O nome deve ter ao menos 3 caracteres.',
            maxMessage: 'O nome deve ter no máximo 255 caracteres.',
            normalizer: 'trim',
        )]
        public string $nomeCompleto,
    ) {
    }

    public function nomeCompleto(): string
    {
        return trim($this->nomeCompleto);
    }
}
