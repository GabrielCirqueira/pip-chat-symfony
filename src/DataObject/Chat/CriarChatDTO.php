<?php

declare(strict_types=1);

namespace App\DataObject\Chat;

use App\Enum\CorChat;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class CriarChatDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'O título é obrigatório.')]
        #[Assert\Length(max: 255, maxMessage: 'O título deve ter no máximo 255 caracteres.')]
        public string $titulo,
        #[Assert\NotNull(message: 'A cor é obrigatória.')]
        public CorChat $cor,
        #[Assert\NotBlank(message: 'O emoji é obrigatório.')]
        #[Assert\Length(max: 32, maxMessage: 'O emoji deve ter no máximo 32 caracteres.')]
        public string $emoji,
        #[Assert\Length(max: 255, maxMessage: 'O identificador de origem deve ter no máximo 255 caracteres.')]
        public ?string $idOrigem = null,
    ) {
    }

    public function titulo(): string
    {
        return $this->titulo;
    }

    public function cor(): CorChat
    {
        return $this->cor;
    }

    public function emoji(): string
    {
        return $this->emoji;
    }

    public function idOrigem(): ?string
    {
        return $this->idOrigem;
    }
}
