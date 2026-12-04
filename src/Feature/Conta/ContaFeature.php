<?php

declare(strict_types=1);

namespace App\Feature\Conta;

use App\DataObject\Conta\AlterarSenhaDTO;
use App\DataObject\Conta\AtualizarPerfilDTO;
use App\DataObject\Conta\ExcluirContaDTO;
use App\Entity\Usuario;
use App\Service\Conta\AlterarSenhaService;
use App\Service\Conta\AtualizarPerfilService;
use App\Service\Conta\ExcluirContaService;

final readonly class ContaFeature
{
    public function __construct(
        private AtualizarPerfilService $atualizarPerfilService,
        private AlterarSenhaService $alterarSenhaService,
        private ExcluirContaService $excluirContaService,
    ) {
    }

    public function atualizarPerfil(Usuario $usuario, AtualizarPerfilDTO $dto): Usuario
    {
        return $this->atualizarPerfilService->executar($usuario, $dto);
    }

    public function alterarSenha(Usuario $usuario, AlterarSenhaDTO $dto): void
    {
        $this->alterarSenhaService->executar($usuario, $dto);
    }

    public function excluirConta(Usuario $usuario, ExcluirContaDTO $dto): void
    {
        $this->excluirContaService->executar($usuario, $dto);
    }
}
