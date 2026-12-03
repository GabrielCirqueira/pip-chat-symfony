<?php

declare(strict_types=1);

namespace App\Service\Chat;

use App\Entity\Usuario;
use App\Exception\Chat\ChatException;
use App\Repository\ChatRepository;
use Symfony\Component\Uid\Uuid;

final readonly class ExcluirChatService
{
    public function __construct(
        private ChatRepository $chatRepository,
    ) {
    }

    public function executar(Usuario $dono, string $uuidTexto): void
    {
        if (!Uuid::isValid($uuidTexto)) {
            throw ChatException::naoEncontrado();
        }

        $chat = $this->chatRepository->buscarPorUuidEUsuario(Uuid::fromString($uuidTexto), $dono);

        if (null === $chat) {
            throw ChatException::naoEncontrado();
        }

        $this->chatRepository->remover($chat);
    }
}

