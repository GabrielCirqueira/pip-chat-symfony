<?php

declare(strict_types=1);

namespace App\DataObject\Importacao;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class MensagemImportacaoDTO
{
    public function __construct(
        #[Assert\Length(max: 10000, maxMessage: 'A mensagem deve ter no máximo 10000 caracteres.')]
        public string $conteudo = '',
        #[Assert\Length(max: 255, maxMessage: 'O identificador de origem da mensagem deve ter no máximo 255 caracteres.')]
        public ?string $idOrigem = null,
        public bool $fixada = false,
        #[Assert\Length(max: 64, maxMessage: 'A data de edição é inválida.')]
        public ?string $editadaEm = null,
        #[Assert\Length(max: 64, maxMessage: 'A data de criação é inválida.')]
        public ?string $criadoEm = null,
    ) {
    }

    public function conteudo(): string
    {
        return $this->conteudo;
    }

    public function idOrigem(): ?string
    {
        return $this->idOrigem;
    }

    public function isFixada(): bool
    {
        return $this->fixada;
    }

    public function editadaEm(): ?string
    {
        return $this->editadaEm;
    }

    public function criadoEm(): ?string
    {
        return $this->criadoEm;
    }
}
