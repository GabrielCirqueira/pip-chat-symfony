<?php

declare(strict_types=1);

namespace App\Feature\Mensagem;

use App\DataObject\Mensagem\AlternarChecklistDTO;
use App\DataObject\Mensagem\CriarMensagemDTO;
use App\DataObject\Mensagem\EditarMensagemDTO;
use App\DataObject\Mensagem\ListarMensagensDTO;
use App\DataObject\Mensagem\MoverMensagemDTO;
use App\DataObject\Mensagem\ResultadoCursorMensagensDTO;
use App\Entity\Mensagem;
use App\Entity\Usuario;
use App\Service\Mensagem\AlternarChecklistMensagemService;
use App\Service\Mensagem\AlternarFixacaoMensagemService;
use App\Service\Mensagem\CriarMensagemService;
use App\Service\Mensagem\EditarMensagemService;
use App\Service\Mensagem\ExcluirMensagemService;
use App\Service\Mensagem\ListarMensagensService;
use App\Service\Mensagem\MoverMensagemService;

final readonly class MensagemFeature
{
    public function __construct(
        private ListarMensagensService $listarMensagensService,
        private CriarMensagemService $criarMensagemService,
        private EditarMensagemService $editarMensagemService,
        private ExcluirMensagemService $excluirMensagemService,
        private AlternarFixacaoMensagemService $alternarFixacaoMensagemService,
        private AlternarChecklistMensagemService $alternarChecklistMensagemService,
        private MoverMensagemService $moverMensagemService,
    ) {
    }

    public function listar(Usuario $dono, string $chatUuid, ListarMensagensDTO $dto): ResultadoCursorMensagensDTO
    {
        return $this->listarMensagensService->executar($dono, $chatUuid, $dto);
    }

    public function criar(Usuario $dono, string $chatUuid, CriarMensagemDTO $dto): Mensagem
    {
        return $this->criarMensagemService->executar($dono, $chatUuid, $dto);
    }

    public function editar(Usuario $dono, string $chatUuid, string $mensagemUuid, EditarMensagemDTO $dto): Mensagem
    {
        return $this->editarMensagemService->executar($dono, $chatUuid, $mensagemUuid, $dto);
    }

    public function excluir(Usuario $dono, string $chatUuid, string $mensagemUuid): void
    {
        $this->excluirMensagemService->executar($dono, $chatUuid, $mensagemUuid);
    }

    public function alternarFixacao(Usuario $dono, string $chatUuid, string $mensagemUuid): Mensagem
    {
        return $this->alternarFixacaoMensagemService->executar($dono, $chatUuid, $mensagemUuid);
    }

    public function alternarChecklist(Usuario $dono, string $mensagemUuid, AlternarChecklistDTO $dto): Mensagem
    {
        return $this->alternarChecklistMensagemService->executar($dono, $mensagemUuid, $dto);
    }

    public function mover(Usuario $dono, string $mensagemUuid, MoverMensagemDTO $dto): Mensagem
    {
        return $this->moverMensagemService->executar($dono, $mensagemUuid, $dto);
    }
}
