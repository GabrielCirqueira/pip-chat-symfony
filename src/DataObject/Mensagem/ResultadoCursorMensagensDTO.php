<?php

declare(strict_types=1);

namespace App\DataObject\Mensagem;

use App\Entity\Mensagem;

final readonly class ResultadoCursorMensagensDTO
{
    /**
     * @param list<Mensagem> $itens
     */
    private function __construct(
        public array $itens,
        public ?string $proximoCursor,
        public bool $temMais,
        public int $limite,
    ) {
    }

    /**
     * @param list<Mensagem> $itens
     */
    public static function criar(array $itens, ?string $proximoCursor, bool $temMais, int $limite): self
    {
        return new self($itens, $proximoCursor, $temMais, $limite);
    }

    /**
     * @return list<Mensagem>
     */
    public function itens(): array
    {
        return $this->itens;
    }

    public function proximoCursor(): ?string
    {
        return $this->proximoCursor;
    }

    public function temMais(): bool
    {
        return $this->temMais;
    }

    public function limite(): int
    {
        return $this->limite;
    }
}
