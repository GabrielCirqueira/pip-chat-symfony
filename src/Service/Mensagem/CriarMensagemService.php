<?php

declare(strict_types=1);

namespace App\Service\Mensagem;

use App\DataObject\Mensagem\CriarMensagemDTO;
use App\Entity\Mensagem;
use App\Entity\Usuario;
use App\Exception\Chat\ChatException;
use App\Exception\Mensagem\MensagemException;
use App\Repository\ChatRepository;
use App\Repository\MensagemRepository;
use App\Service\Etiqueta\SincronizarEtiquetasMensagemService;
use Symfony\Component\Uid\Uuid;

final readonly class CriarMensagemService
{
    public function __construct(
        private ChatRepository $chatRepository,
        private MensagemRepository $mensagemRepository,
        private SincronizarEtiquetasMensagemService $sincronizarEtiquetas,
    ) {
    }

    public function executar(Usuario $dono, string $chatUuidTexto, CriarMensagemDTO $dto): Mensagem
    {
        if (!Uuid::isValid($chatUuidTexto)) {
            throw ChatException::naoEncontrado();
        }

        $chat = $this->chatRepository->buscarPorUuidEUsuario(Uuid::fromString($chatUuidTexto), $dono);

        if (null === $chat) {
            throw ChatException::naoEncontrado();
        }

        if ($chat->isArquivado()) {
            throw ChatException::arquivado();
        }

        $idOrigem = null !== $dto->idOrigem() ? trim($dto->idOrigem()) : null;

        if (null !== $idOrigem && '' !== $idOrigem && $this->mensagemRepository->existePorChatEIdOrigem($chat, $idOrigem)) {
            throw MensagemException::idOrigemDuplicado($idOrigem);
        }

        $mensagem = Mensagem::fromDTO($dto, $chat);
        $this->sincronizarEtiquetas->executar($dono, $mensagem);
        $chat->adicionarMensagem($mensagem);
        $this->chatRepository->salvar($chat);

        return $mensagem;
    }
}
