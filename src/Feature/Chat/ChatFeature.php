<?php

declare(strict_types=1);

namespace App\Feature\Chat;

use App\DataObject\Chat\CriarChatDTO;
use App\DataObject\Chat\EditarChatDTO;
use App\DataObject\Chat\ListarChatsDTO;
use App\DataObject\Chat\ResultadoPaginadoChatsDTO;
use App\DataObject\Chat\ResumoChatDTO;
use App\Entity\Chat;
use App\Entity\Usuario;
use App\Service\Chat\AlternarArquivamentoChatService;
use App\Service\Chat\AlternarFixacaoChatService;
use App\Service\Chat\BuscarChatService;
use App\Service\Chat\CriarChatService;
use App\Service\Chat\EditarChatService;
use App\Service\Chat\ExcluirChatService;
use App\Service\Chat\ListarChatsService;

final readonly class ChatFeature
{
    public function __construct(
        private ListarChatsService $listarChatsService,
        private BuscarChatService $buscarChatService,
        private CriarChatService $criarChatService,
        private EditarChatService $editarChatService,
        private ExcluirChatService $excluirChatService,
        private AlternarFixacaoChatService $alternarFixacaoChatService,
        private AlternarArquivamentoChatService $alternarArquivamentoChatService,
    ) {
    }

    public function listar(Usuario $dono, ListarChatsDTO $dto): ResultadoPaginadoChatsDTO
    {
        return $this->listarChatsService->executar($dono, $dto);
    }

    public function buscar(Usuario $dono, string $uuid): ResumoChatDTO
    {
        return $this->buscarChatService->executar($dono, $uuid);
    }

    public function criar(Usuario $dono, CriarChatDTO $dto): Chat
    {
        return $this->criarChatService->executar($dono, $dto);
    }

    public function editar(Usuario $dono, string $uuid, EditarChatDTO $dto): ResumoChatDTO
    {
        return $this->editarChatService->executar($dono, $uuid, $dto);
    }

    public function excluir(Usuario $dono, string $uuid): void
    {
        $this->excluirChatService->executar($dono, $uuid);
    }

    public function alternarFixacao(Usuario $dono, string $uuid): ResumoChatDTO
    {
        return $this->alternarFixacaoChatService->executar($dono, $uuid);
    }

    public function alternarArquivamento(Usuario $dono, string $uuid): ResumoChatDTO
    {
        return $this->alternarArquivamentoChatService->executar($dono, $uuid);
    }
}

