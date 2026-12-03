<?php

declare(strict_types=1);

namespace App\DataObject\Mensagem;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class CriarMensagemDTO
{
    public function __construct(
        #[Assert\NotBlank(message: 'O conteúdo da mensagem é obrigatório.')]
        #[Assert\Length(max: 10000, maxMessage: 'A mensagem deve ter no máximo 10000 caracteres.')]
        public string $conteudo,
        #[Assert\Length(max: 255, maxMessage: 'O identificador de origem deve ter no máximo 255 caracteres.')]
        public ?string $idOrigem = null,
    ) {
    }

    public static function criar(string $conteudo, ?string $idOrigem = null): self
    {
        return new self($conteudo, $idOrigem);
    }

    public function conteudo(): string
    {
        return $this->conteudo;
    }

    public function idOrigem(): ?string
    {
        return $this->idOrigem;
    }
}
