<?php

declare(strict_types=1);

namespace App\Service\Mensagem;

use App\DataObject\Mensagem\EditarMensagemDTO;
use App\Entity\Mensagem;
use App\Entity\Usuario;
use App\Exception\Chat\ChatException;
use App\Exception\Mensagem\MensagemException;
use App\Repository\ChatRepository;
use App\Repository\MensagemRepository;
use App\Service\Etiqueta\SincronizarEtiquetasMensagemService;
use Symfony\Component\Uid\Uuid;

final readonly class EditarMensagemService
{
    public function __construct(
        private ChatRepository $chatRepository,
        private MensagemRepository $mensagemRepository,
        private SincronizarEtiquetasMensagemService $sincronizarEtiquetas,
    ) {
    }

    public function executar(Usuario $dono, string $chatUuidTexto, string $mensagemUuidTexto, EditarMensagemDTO $dto): Mensagem
    {
        if (!Uuid::isValid($chatUuidTexto)) {
            throw ChatException::naoEncontrado();
        }

        if (!Uuid::isValid($mensagemUuidTexto)) {
            throw MensagemException::naoEncontrada();
        }

        $chat = $this->chatRepository->buscarPorUuidEUsuario(Uuid::fromString($chatUuidTexto), $dono);

        if (null === $chat) {
            throw ChatException::naoEncontrado();
        }

        $mensagem = $this->mensagemRepository->buscarPorUuid(Uuid::fromString($mensagemUuidTexto));

        if (null === $mensagem || !$mensagem->isDoChat($chat)) {
            throw MensagemException::naoEncontrada();
        }

        $mensagem->editarConteudo($dto->conteudo());
        $this->sincronizarEtiquetas->executar($dono, $mensagem);
        $this->chatRepository->salvar($chat);

        return $mensagem;
    }
}
