<?php

declare(strict_types=1);

namespace App\Service\Chat;

use App\DataObject\Chat\CriarChatDTO;
use App\Entity\Chat;
use App\Entity\Usuario;
use App\Exception\Chat\ChatException;
use App\Repository\ChatRepository;

final readonly class CriarChatService
{
    public function __construct(
        private ChatRepository $chatRepository,
    ) {
    }

    public function executar(Usuario $dono, CriarChatDTO $dto): Chat
    {
        $idOrigem = null !== $dto->idOrigem() ? trim($dto->idOrigem()) : null;

        if (null !== $idOrigem && '' !== $idOrigem && $this->chatRepository->existePorDonoEIdOrigem($dono, $idOrigem)) {
            throw ChatException::idOrigemDuplicado($idOrigem);
        }

        $chat = Chat::fromDTO($dto, $dono);
        $this->chatRepository->salvar($chat);

        return $chat;
    }
}

