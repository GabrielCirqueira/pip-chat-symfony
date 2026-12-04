<?php

declare(strict_types=1);

namespace App\Service\Mensagem;

use App\DataObject\Mensagem\MoverMensagemDTO;
use App\Entity\Mensagem;
use App\Entity\Usuario;
use App\Exception\Chat\ChatException;
use App\Exception\Mensagem\MensagemException;
use App\Repository\ChatRepository;
use App\Repository\MensagemRepository;
use Symfony\Component\Uid\Uuid;

final readonly class MoverMensagemService
{
    public function __construct(
        private ChatRepository $chatRepository,
        private MensagemRepository $mensagemRepository,
    ) {
    }

    public function executar(Usuario $dono, string $mensagemUuidTexto, MoverMensagemDTO $dto): Mensagem
    {
        if (!Uuid::isValid($mensagemUuidTexto)) {
            throw MensagemException::naoEncontrada();
        }

        if (!Uuid::isValid($dto->chat())) {
            throw ChatException::naoEncontrado();
        }

        $mensagem = $this->mensagemRepository->buscarPorUuid(Uuid::fromString($mensagemUuidTexto));

        if (null === $mensagem || !$mensagem->chat()->isPertenceAoUsuario($dono)) {
            throw MensagemException::naoEncontrada();
        }

        $chatDestino = $this->chatRepository->buscarPorUuidEUsuario(Uuid::fromString($dto->chat()), $dono);

        if (null === $chatDestino) {
            throw ChatException::naoEncontrado();
        }

        if ($chatDestino->isArquivado()) {
            throw ChatException::arquivado();
        }

        $mensagem->moverPara($chatDestino);
        $chatDestino->receberMensagem($mensagem);
        $this->chatRepository->salvar($chatDestino);

        return $mensagem;
    }
}
