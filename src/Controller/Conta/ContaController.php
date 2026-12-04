<?php

declare(strict_types=1);

namespace App\Controller\Conta;

use App\Controller\Common\DefaultController;
use App\DataObject\Conta\AlterarSenhaDTO;
use App\DataObject\Conta\AtualizarPerfilDTO;
use App\DataObject\Conta\ExcluirContaDTO;
use App\Feature\Conta\ContaFeature;
use App\Serializer\Usuario\UsuarioSerializer;
use App\Service\Auth\ResolverUsuarioPorTokenService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/v1/conta', name: 'conta_')]
final class ContaController extends DefaultController
{
    public function __construct(
        private readonly ResolverUsuarioPorTokenService $resolverUsuario,
        private readonly ContaFeature $contaFeature,
        private readonly UsuarioSerializer $serializer,
    ) {
    }

    #[Route('/perfil', name: 'atualizar_perfil', methods: ['PUT'])]
    public function atualizarPerfil(#[MapRequestPayload] AtualizarPerfilDTO $dto): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $usuarioAtualizado = $this->contaFeature->atualizarPerfil($usuario, $dto);

        return $this->success($this->serializer->serializar($usuarioAtualizado));
    }

    #[Route('/senha', name: 'alterar_senha', methods: ['PUT'])]
    public function alterarSenha(#[MapRequestPayload] AlterarSenhaDTO $dto): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $this->contaFeature->alterarSenha($usuario, $dto);

        return $this->noContent();
    }

    #[Route('', name: 'excluir', methods: ['DELETE'])]
    public function excluir(#[MapRequestPayload] ExcluirContaDTO $dto): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $this->contaFeature->excluirConta($usuario, $dto);

        return $this->noContent();
    }
}
