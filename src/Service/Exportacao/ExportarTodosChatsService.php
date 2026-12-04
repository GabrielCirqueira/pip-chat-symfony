<?php

declare(strict_types=1);

namespace App\Service\Exportacao;

use App\DataObject\Exportacao\BackupExportacaoDTO;
use App\DataObject\Exportacao\ChatExportadoDTO;
use App\DataObject\Exportacao\MensagemExportadaDTO;
use App\Entity\Usuario;
use App\Repository\ChatRepository;
use App\Repository\MensagemRepository;

final readonly class ExportarTodosChatsService
{
    private const VERSAO_FORMATO = 2;

    public function __construct(
        private ChatRepository $chatRepository,
        private MensagemRepository $mensagemRepository,
    ) {
    }

    public function executar(Usuario $dono): BackupExportacaoDTO
    {
        $donoId = $dono->getId();

        if (null === $donoId) {
            return BackupExportacaoDTO::criar(self::VERSAO_FORMATO, []);
        }

        $chatsExportados = [];

        foreach ($this->chatRepository->iterarPorDonoEmBlocos($donoId) as $blocoChats) {
            foreach ($blocoChats as $chat) {
                $chatUuid = $chat->uuid();
                if (null === $chatUuid) {
                    continue;
                }

                $mensagensExportadas = [];
                foreach ($this->mensagemRepository->iterarPorChatEmBlocos($chatUuid) as $blocoMensagens) {
                    foreach ($blocoMensagens as $mensagem) {
                        $mensagensExportadas[] = MensagemExportadaDTO::deEntidade($mensagem);
                    }
                }

                $chatsExportados[] = ChatExportadoDTO::deEntidade($chat, $mensagensExportadas);
            }
        }

        return BackupExportacaoDTO::criar(self::VERSAO_FORMATO, $chatsExportados);
    }
}
