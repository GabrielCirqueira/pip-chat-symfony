<?php

declare(strict_types=1);

namespace App\Service\Mensagem;

use App\DataObject\Mensagem\ListarMensagensDTO;
use App\DataObject\Mensagem\ResultadoCursorMensagensDTO;
use App\Entity\Usuario;
use App\Exception\Chat\ChatException;
use App\Repository\ChatRepository;
use App\Repository\MensagemRepository;
use Symfony\Component\Uid\Uuid;

final readonly class ListarMensagensService
{
    private const FOLGA_CURSOR = 1;

    public function __construct(
        private ChatRepository $chatRepository,
        private MensagemRepository $mensagemRepository,
    ) {
    }

    public function executar(Usuario $dono, string $chatUuidTexto, ListarMensagensDTO $dto): ResultadoCursorMensagensDTO
    {
        if (!Uuid::isValid($chatUuidTexto)) {
            throw ChatException::naoEncontrado();
        }

        $chat = $this->chatRepository->buscarPorUuidEUsuario(Uuid::fromString($chatUuidTexto), $dono);

        if (null === $chat) {
            throw ChatException::naoEncontrado();
        }

        $antesDe = null !== $dto->antesDe() ? Uuid::fromString($dto->antesDe()) : null;
        $limite = $dto->limite();

        $mensagens = $this->mensagemRepository->listarPorChat($chat, $antesDe, $limite + self::FOLGA_CURSOR);
        $temMais = count($mensagens) > $limite;

        if ($temMais) {
            $mensagens = array_slice($mensagens, 0, $limite);
        }

        $ultima = [] !== $mensagens ? $mensagens[array_key_last($mensagens)] : null;
        $proximoCursor = $temMais && null !== $ultima ? (string) $ultima->uuid() : null;

        return ResultadoCursorMensagensDTO::criar(
            itens: $mensagens,
            proximoCursor: $proximoCursor,
            temMais: $temMais,
            limite: $limite,
        );
    }
}
