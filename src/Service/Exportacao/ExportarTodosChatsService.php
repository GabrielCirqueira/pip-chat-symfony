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
            $chatsPorUuid = [];
            $uuidsDoBloco = [];
            foreach ($blocoChats as $chat) {
                $chatUuid = $chat->uuid();
                if (null !== $chatUuid) {
                    $chatsPorUuid[(string) $chatUuid] = $chat;
                    $uuidsDoBloco[] = $chatUuid;
                }
            }

            $mensagensPorChat = array_fill_keys(array_keys($chatsPorUuid), []);

            foreach ($this->mensagemRepository->iterarPorChatsEmBlocos($uuidsDoBloco) as $blocoMensagens) {
                foreach ($blocoMensagens as $mensagem) {
                    $mensagensPorChat[(string) $mensagem->chat()->uuid()][] = MensagemExportadaDTO::deEntidade($mensagem);
                }
            }

            foreach ($chatsPorUuid as $chatUuid => $chat) {
                $chatsExportados[] = ChatExportadoDTO::deEntidade($chat, $mensagensPorChat[$chatUuid]);
            }
        }

        return BackupExportacaoDTO::criar(self::VERSAO_FORMATO, $chatsExportados);
    }
}
