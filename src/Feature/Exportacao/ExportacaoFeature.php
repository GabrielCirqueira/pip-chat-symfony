<?php

declare(strict_types=1);

namespace App\Feature\Exportacao;

use App\DataObject\Exportacao\BackupExportacaoDTO;
use App\Entity\Usuario;
use App\Service\Exportacao\ExportarChatService;
use App\Service\Exportacao\ExportarTodosChatsService;

final readonly class ExportacaoFeature
{
    public function __construct(
        private ExportarTodosChatsService $exportarTodosChatsService,
        private ExportarChatService $exportarChatService,
    ) {
    }

    public function exportarTudo(Usuario $dono): BackupExportacaoDTO
    {
        return $this->exportarTodosChatsService->executar($dono);
    }

    public function exportarChat(Usuario $dono, string $uuid): BackupExportacaoDTO
    {
        return $this->exportarChatService->executar($dono, $uuid);
    }
}
