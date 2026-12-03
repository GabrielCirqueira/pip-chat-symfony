<?php

declare(strict_types=1);

namespace App\Controller\Mensagem;

use App\Controller\Common\DefaultController;
use App\DataObject\Mensagem\CriarMensagemDTO;
use App\DataObject\Mensagem\EditarMensagemDTO;
use App\DataObject\Mensagem\ListarMensagensDTO;
use App\Feature\Mensagem\MensagemFeature;
use App\Serializer\Mensagem\MensagemSerializer;
use App\Service\Auth\ResolverUsuarioPorTokenService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/v1/chats/{uuid}/mensagens', name: 'mensagens_')]
final class MensagemController extends DefaultController
{
    public function __construct(
        private readonly ResolverUsuarioPorTokenService $resolverUsuario,
        private readonly MensagemFeature $mensagemFeature,
        private readonly MensagemSerializer $serializer,
    ) {
    }

    #[Route('', name: 'listar', methods: ['GET'])]
    public function listar(string $uuid, #[MapQueryString] ListarMensagensDTO $dto = new ListarMensagensDTO()): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $resultado = $this->mensagemFeature->listar($usuario, $uuid, $dto);

        return $this->success($this->serializer->serializarCursor($resultado));
    }

    #[Route('', name: 'criar', methods: ['POST'])]
    public function criar(string $uuid, #[MapRequestPayload] CriarMensagemDTO $dto): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $mensagem = $this->mensagemFeature->criar($usuario, $uuid, $dto);

        return $this->created($this->serializer->serializar($mensagem));
    }

    #[Route('/{mensagemUuid}', name: 'editar', methods: ['PUT'])]
    public function editar(string $uuid, string $mensagemUuid, #[MapRequestPayload] EditarMensagemDTO $dto): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $mensagem = $this->mensagemFeature->editar($usuario, $uuid, $mensagemUuid, $dto);

        return $this->success($this->serializer->serializar($mensagem));
    }

    #[Route('/{mensagemUuid}', name: 'excluir', methods: ['DELETE'])]
    public function excluir(string $uuid, string $mensagemUuid): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $this->mensagemFeature->excluir($usuario, $uuid, $mensagemUuid);

        return $this->noContent();
    }

    #[Route('/{mensagemUuid}/fixar', name: 'fixar', methods: ['PATCH'])]
    public function alternarFixacao(string $uuid, string $mensagemUuid): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $mensagem = $this->mensagemFeature->alternarFixacao($usuario, $uuid, $mensagemUuid);

        return $this->success($this->serializer->serializar($mensagem));
    }
}

