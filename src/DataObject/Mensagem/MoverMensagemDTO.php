<?php

declare(strict_types=1);

namespace App\DataObject\Mensagem;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class MoverMensagemDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'O chat de destino é obrigatório.')]
        public string $chat,
    ) {
    }

    public static function criar(string $chat): self
    {
        return new self($chat);
    }

    public function chat(): string
    {
        return $this->chat;
    }
}
