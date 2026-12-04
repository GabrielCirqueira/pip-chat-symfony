<?php

declare(strict_types=1);

namespace App\Service\Busca;

use App\DataObject\Busca\BuscarMensagensDTO;
use App\DataObject\Busca\ResultadoBuscaDTO;
use App\DataObject\Busca\ResultadoItemBuscaDTO;
use App\Domain\Busca\ExtrairTrechoDomainService;
use App\Entity\Usuario;
use App\Exception\Busca\BuscaException;
use App\Exception\Chat\ChatException;
use App\Repository\ChatRepository;
use App\Repository\MensagemRepository;
use Symfony\Component\Uid\Uuid;

final readonly class BuscarMensagensService
{
    private const HORA_FINAL_DO_DIA = [23, 59, 59];

    public function __construct(
        private MensagemRepository $mensagens,
        private ChatRepository $chats,
        private ExtrairTrechoDomainService $extrairTrecho,
    ) {
    }

    public function executar(Usuario $dono, BuscarMensagensDTO $dto): ResultadoBuscaDTO
    {
        $consulta = trim($dto->q());
        $etiqueta = mb_strtolower(trim($dto->etiqueta()), 'UTF-8');

        if ('' === $consulta && '' === $etiqueta && null === $dto->chat() && null === $dto->fixadas() && null === $dto->de() && null === $dto->ate()) {
            throw BuscaException::criteriosObrigatorios();
        }

        if (null !== $dto->de() && null !== $dto->ate() && $dto->de() > $dto->ate()) {
            throw BuscaException::periodoInvalido();
        }

        $chat = null;
        if (null !== $dto->chat()) {
            $chat = $this->chats->buscarPorUuidEUsuario(Uuid::fromString($dto->chat()), $dono);

            if (null === $chat) {
                throw ChatException::naoEncontrado();
            }
        }

        $resultado = $this->mensagens->buscarGlobal(
            dono: $dono,
            consulta: $consulta,
            etiqueta: '' === $etiqueta ? null : $etiqueta,
            chat: $chat,
            fixadas: $dto->fixadas(),
            de: null !== $dto->de() ? new \DateTimeImmutable($dto->de()) : null,
            ate: null !== $dto->ate()
                ? (new \DateTimeImmutable($dto->ate()))->setTime(...self::HORA_FINAL_DO_DIA)
                : null,
            pagina: $dto->pagina(),
            porPagina: $dto->porPagina(),
        );

        $itens = [];
        foreach ($resultado['itens'] as $mensagem) {
            $itens[] = ResultadoItemBuscaDTO::criar(
                $mensagem,
                $mensagem->chat(),
                $this->extrairTrecho->executar($mensagem->conteudo(), $consulta),
            );
        }

        return ResultadoBuscaDTO::criar($itens, $resultado['total']);
    }
}
