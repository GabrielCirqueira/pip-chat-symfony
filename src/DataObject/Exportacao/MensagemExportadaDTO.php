<?php

declare(strict_types=1);

namespace App\DataObject\Exportacao;

use App\Entity\Etiqueta;
use App\Entity\Mensagem;

final readonly class MensagemExportadaDTO
{
    /**
     * @param list<string> $etiquetas
     */
    private function __construct(
        public string $uuid,
        public ?string $idOrigem,
        public string $conteudo,
        public bool $fixada,
        public ?\DateTimeImmutable $editadaEm,
        public \DateTimeImmutable $criadoEm,
        public \DateTimeImmutable $atualizadoEm,
        public array $etiquetas,
    ) {
    }

    public static function deEntidade(Mensagem $mensagem): self
    {
        $etiquetas = array_values(array_map(
            static fn (Etiqueta $etiqueta): string => $etiqueta->nome(),
            $mensagem->etiquetas()->toArray(),
        ));
        sort($etiquetas);

        return new self(
            uuid: (string) $mensagem->uuid(),
            idOrigem: $mensagem->idOrigem(),
            conteudo: $mensagem->conteudo(),
            fixada: $mensagem->isFixada(),
            editadaEm: $mensagem->editadaEm(),
            criadoEm: $mensagem->criadoEm(),
            atualizadoEm: $mensagem->atualizadoEm(),
            etiquetas: $etiquetas,
        );
    }

    public function uuid(): string
    {
        return $this->uuid;
    }

    public function idOrigem(): ?string
    {
        return $this->idOrigem;
    }

    public function conteudo(): string
    {
        return $this->conteudo;
    }

    public function isFixada(): bool
    {
        return $this->fixada;
    }

    public function editadaEm(): ?\DateTimeImmutable
    {
        return $this->editadaEm;
    }

    public function criadoEm(): \DateTimeImmutable
    {
        return $this->criadoEm;
    }

    public function atualizadoEm(): \DateTimeImmutable
    {
        return $this->atualizadoEm;
    }

    /**
     * @return list<string>
     */
    public function etiquetas(): array
    {
        return $this->etiquetas;
    }
}
