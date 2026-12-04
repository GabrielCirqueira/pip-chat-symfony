<?php

declare(strict_types=1);

namespace App\DataObject\Conta;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class AlterarSenhaDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'Informe a senha atual.')]
        public string $senhaAtual,
        #[Assert\NotBlank(message: 'Informe a nova senha.')]
        #[Assert\Length(
            min: 8,
            max: 4096,
            minMessage: 'A nova senha deve ter ao menos 8 caracteres.',
            maxMessage: 'A nova senha é longa demais.',
        )]
        public string $novaSenha,
    ) {
    }

    public function senhaAtual(): string
    {
        return $this->senhaAtual;
    }

    public function novaSenha(): string
    {
        return $this->novaSenha;
    }
}
