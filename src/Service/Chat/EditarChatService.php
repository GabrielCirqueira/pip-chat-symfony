<?php

declare(strict_types=1);

namespace App\Service\Chat;

use App\DataObject\Chat\EditarChatDTO;
use App\DataObject\Chat\ResumoChatDTO;
use App\Entity\Usuario;
use App\Exception\Chat\ChatException;
use App\Repository\ChatRepository;
use App\Repository\MensagemRepository;
use Symfony\Component\Uid\Uuid;

final readonly class EditarChatService
{
    public function __construct(
        private ChatRepository $chatRepository,
        private MensagemRepository $mensagemRepository,
    ) {
    }

    public function executar(Usuario $dono, string $uuidTexto, EditarChatDTO $dto): ResumoChatDTO
    {
        if (!Uuid::isValid($uuidTexto)) {
            throw ChatException::naoEncontrado();
        }

        $chat = $this->chatRepository->buscarPorUuidEUsuario(Uuid::fromString($uuidTexto), $dono);

        if (null === $chat) {
            throw ChatException::naoEncontrado();
        }

        $chat->atualizarPorDTO($dto);
        $this->chatRepository->salvar($chat);

        $chave = (string) $chat->uuid();
        $totais = $this->mensagemRepository->contarPorChats([$chat]);
        $ultimas = $this->mensagemRepository->buscarUltimaPorChats([$chat]);

        return ResumoChatDTO::criar(
            chat: $chat,
            totalMensagens: $totais[$chave] ?? 0,
            ultimaMensagem: $ultimas[$chave] ?? null,
        );
    }
}
