<?php

declare(strict_types=1);

namespace App\DataObject\Etiqueta;

use App\Entity\Etiqueta;

final readonly class ResumoEtiquetaDTO
{
    private function __construct(
        public Etiqueta $etiqueta,
        public int $totalMensagens,
    ) {
    }

    public static function criar(Etiqueta $etiqueta, int $totalMensagens): self
    {
        return new self($etiqueta, $totalMensagens);
    }

    public function etiqueta(): Etiqueta
    {
        return $this->etiqueta;
    }

    public function totalMensagens(): int
    {
        return $this->totalMensagens;
    }
}
