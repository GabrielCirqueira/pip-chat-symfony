<?php

declare(strict_types=1);

namespace App\Service\Chat;

use App\DataObject\Chat\ListarChatsDTO;
use App\DataObject\Chat\ResultadoPaginadoChatsDTO;
use App\DataObject\Chat\ResumoChatDTO;
use App\Entity\Usuario;
use App\Repository\ChatRepository;
use App\Repository\MensagemRepository;

final readonly class ListarChatsService
{
    public function __construct(
        private ChatRepository $chatRepository,
        private MensagemRepository $mensagemRepository,
    ) {
    }

    public function executar(Usuario $dono, ListarChatsDTO $dto): ResultadoPaginadoChatsDTO
    {
        $resultado = $this->chatRepository->listar(
            dono: $dono,
            ordenacao: $dto->ordenacao(),
            incluirArquivados: $dto->incluirArquivados(),
            somenteArquivados: $dto->somenteArquivados(),
            pagina: $dto->pagina(),
            porPagina: $dto->porPagina(),
        );

        $chats = $resultado['itens'];
        $totais = $this->mensagemRepository->contarPorChats($chats);
        $ultimas = $this->mensagemRepository->buscarUltimaPorChats($chats);

        $itens = [];
        foreach ($chats as $chat) {
            $chave = (string) $chat->uuid();
            $itens[] = ResumoChatDTO::criar(
                chat: $chat,
                totalMensagens: $totais[$chave] ?? 0,
                ultimaMensagem: $ultimas[$chave] ?? null,
            );
        }

        return ResultadoPaginadoChatsDTO::criar(
            itens: $itens,
            total: $resultado['total'],
            pagina: $dto->pagina(),
            porPagina: $dto->porPagina(),
        );
    }
}
