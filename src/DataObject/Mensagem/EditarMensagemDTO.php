<?php

declare(strict_types=1);

namespace App\DataObject\Mensagem;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class EditarMensagemDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'O conteúdo da mensagem é obrigatório.')]
        #[Assert\Length(max: 10000, maxMessage: 'A mensagem deve ter no máximo 10000 caracteres.')]
        public string $conteudo,
    ) {
    }

    public function conteudo(): string
    {
        return $this->conteudo;
    }
}

