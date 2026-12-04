<?php

declare(strict_types=1);

namespace App\DataObject\Exportacao;

final readonly class BackupExportacaoDTO
{
    /**
     * @param list<ChatExportadoDTO> $chats
     */
    private function __construct(
        public int $versao,
        public \DateTimeImmutable $exportadoEm,
        public array $chats,
    ) {
    }

    /**
     * @param list<ChatExportadoDTO> $chats
     */
    public static function criar(int $versao, array $chats): self
    {
        return new self($versao, new \DateTimeImmutable(), $chats);
    }

    public function versao(): int
    {
        return $this->versao;
    }

    public function exportadoEm(): \DateTimeImmutable
    {
        return $this->exportadoEm;
    }

    /**
     * @return list<ChatExportadoDTO>
     */
    public function chats(): array
    {
        return $this->chats;
    }
}
