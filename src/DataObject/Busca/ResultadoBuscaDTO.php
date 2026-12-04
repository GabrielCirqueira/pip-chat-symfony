<?php

declare(strict_types=1);

namespace App\DataObject\Busca;

final readonly class ResultadoBuscaDTO
{
    /**
     * @param list<ResultadoItemBuscaDTO> $itens
     */
    private function __construct(
        private array $itens,
        private int $total,
    ) {
    }

    /**
     * @param list<ResultadoItemBuscaDTO> $itens
     */
    public static function criar(array $itens, int $total): self
    {
        return new self($itens, $total);
    }

    /**
     * @return list<ResultadoItemBuscaDTO>
     */
    public function itens(): array
    {
        return $this->itens;
    }

    public function total(): int
    {
        return $this->total;
    }
}
