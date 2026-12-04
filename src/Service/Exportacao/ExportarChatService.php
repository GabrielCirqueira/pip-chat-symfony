<?php

declare(strict_types=1);

namespace App\Service\Exportacao;

use App\DataObject\Exportacao\BackupExportacaoDTO;
use App\DataObject\Exportacao\ChatExportadoDTO;
use App\DataObject\Exportacao\MensagemExportadaDTO;
use App\Entity\Usuario;
use App\Exception\Chat\ChatException;
use App\Repository\ChatRepository;
use App\Repository\MensagemRepository;
use Symfony\Component\Uid\Uuid;

final readonly class ExportarChatService
{
    private const VERSAO_FORMATO = 2;

    public function __construct(
        private ChatRepository $chatRepository,
        private MensagemRepository $mensagemRepository,
    ) {
    }

    public function executar(Usuario $dono, string $uuidTexto): BackupExportacaoDTO
    {
        if (!Uuid::isValid($uuidTexto)) {
            throw ChatException::naoEncontrado();
        }

        $chat = $this->chatRepository->buscarPorUuidEUsuario(Uuid::fromString($uuidTexto), $dono);

        if (null === $chat || null === $chat->uuid()) {
            throw ChatException::naoEncontrado();
        }

        $mensagensExportadas = [];
        foreach ($this->mensagemRepository->iterarPorChatEmBlocos($chat->uuid()) as $blocoMensagens) {
            foreach ($blocoMensagens as $mensagem) {
                $mensagensExportadas[] = MensagemExportadaDTO::deEntidade($mensagem);
            }
        }

        return BackupExportacaoDTO::criar(
            self::VERSAO_FORMATO,
            [ChatExportadoDTO::deEntidade($chat, $mensagensExportadas)],
        );
    }
}
