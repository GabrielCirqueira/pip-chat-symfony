<?php

declare(strict_types=1);

namespace App\DataObject\Exportacao;

use App\Entity\Chat;

final readonly class ChatExportadoDTO
{
    /**
     * @param list<MensagemExportadaDTO> $mensagens
     */
    private function __construct(
        public string $uuid,
        public ?string $idOrigem,
        public string $titulo,
        public string $cor,
        public string $emoji,
        public bool $fixado,
        public bool $arquivado,
        public ?\DateTimeImmutable $arquivadoEm,
        public \DateTimeImmutable $ultimaAtividadeEm,
        public \DateTimeImmutable $criadoEm,
        public \DateTimeImmutable $atualizadoEm,
        public array $mensagens,
    ) {
    }

    /**
     * @param list<MensagemExportadaDTO> $mensagens
     */
    public static function deEntidade(Chat $chat, array $mensagens): self
    {
        return new self(
            uuid: (string) $chat->uuid(),
            idOrigem: $chat->idOrigem(),
            titulo: $chat->titulo(),
            cor: $chat->cor()->value,
            emoji: $chat->emoji(),
            fixado: $chat->isFixado(),
            arquivado: $chat->isArquivado(),
            arquivadoEm: $chat->arquivadoEm(),
            ultimaAtividadeEm: $chat->ultimaAtividadeEm(),
            criadoEm: $chat->criadoEm(),
            atualizadoEm: $chat->atualizadoEm(),
            mensagens: $mensagens,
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

    public function titulo(): string
    {
        return $this->titulo;
    }

    public function cor(): string
    {
        return $this->cor;
    }

    public function emoji(): string
    {
        return $this->emoji;
    }

    public function isFixado(): bool
    {
        return $this->fixado;
    }

    public function isArquivado(): bool
    {
        return $this->arquivado;
    }

    public function arquivadoEm(): ?\DateTimeImmutable
    {
        return $this->arquivadoEm;
    }

    public function ultimaAtividadeEm(): \DateTimeImmutable
    {
        return $this->ultimaAtividadeEm;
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
     * @return list<MensagemExportadaDTO>
     */
    public function mensagens(): array
    {
        return $this->mensagens;
    }
}
