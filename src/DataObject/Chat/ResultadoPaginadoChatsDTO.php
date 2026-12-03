<?php

declare(strict_types=1);

namespace App\DataObject\Chat;

final readonly class ResultadoPaginadoChatsDTO
{
    /**
     * @param list<ResumoChatDTO> $itens
     */
    private function __construct(
        public array $itens,
        public int $total,
        public int $pagina,
        public int $porPagina,
    ) {
    }

    /**
     * @param list<ResumoChatDTO> $itens
     */
    public static function criar(array $itens, int $total, int $pagina, int $porPagina): self
    {
        return new self($itens, $total, $pagina, $porPagina);
    }

    /**
     * @return list<ResumoChatDTO>
     */
    public function itens(): array
    {
        return $this->itens;
    }

    public function total(): int
    {
        return $this->total;
    }

    public function pagina(): int
    {
        return $this->pagina;
    }

    public function porPagina(): int
    {
        return $this->porPagina;
    }
}
