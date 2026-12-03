<?php

declare(strict_types=1);

namespace App\Service\Mensagem;

use App\DataObject\Mensagem\AlternarChecklistDTO;
use App\Domain\Mensagem\AlternarItemChecklistDomainService;
use App\Entity\Mensagem;
use App\Entity\Usuario;
use App\Exception\Mensagem\MensagemException;
use App\Repository\ChatRepository;
use App\Repository\MensagemRepository;
use Symfony\Component\Uid\Uuid;

final readonly class AlternarChecklistMensagemService
{
    public function __construct(
        private ChatRepository $chatRepository,
        private MensagemRepository $mensagemRepository,
        private AlternarItemChecklistDomainService $alternarItemChecklist,
    ) {
    }

    public function executar(Usuario $dono, string $mensagemUuidTexto, AlternarChecklistDTO $dto): Mensagem
    {
        if (!Uuid::isValid($mensagemUuidTexto)) {
            throw MensagemException::naoEncontrada();
        }

        $mensagem = $this->mensagemRepository->buscarPorUuid(Uuid::fromString($mensagemUuidTexto));

        if (null === $mensagem || !$mensagem->chat()->isPertenceAoUsuario($dono)) {
            throw MensagemException::naoEncontrada();
        }

        $novoConteudo = $this->alternarItemChecklist->executar($mensagem->conteudo(), $dto->indice());
        $mensagem->aplicarConteudoChecklist($novoConteudo);
        $this->chatRepository->salvar($mensagem->chat());

        return $mensagem;
    }
}
