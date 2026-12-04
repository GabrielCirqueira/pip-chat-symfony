<?php

declare(strict_types=1);

namespace App\DataObject\Importacao;

final readonly class FalhaImportacaoDTO
{
    private function __construct(
        public string $tipo,
        public int $indice,
        public string $identificador,
        public string $motivo,
    ) {
    }

    public static function criar(string $tipo, int $indice, string $identificador, string $motivo): self
    {
        return new self($tipo, $indice, $identificador, $motivo);
    }

    public function tipo(): string
    {
        return $this->tipo;
    }

    public function indice(): int
    {
        return $this->indice;
    }

    public function identificador(): string
    {
        return $this->identificador;
    }

    public function motivo(): string
    {
        return $this->motivo;
    }
}
