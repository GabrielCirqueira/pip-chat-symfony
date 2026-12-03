<?php

declare(strict_types=1);

namespace App\Controller\Chat;

use App\Controller\Common\DefaultController;
use App\DataObject\Chat\CriarChatDTO;
use App\DataObject\Chat\EditarChatDTO;
use App\DataObject\Chat\ListarChatsDTO;
use App\Feature\Chat\ChatFeature;
use App\Serializer\Chat\ChatSerializer;
use App\Service\Auth\ResolverUsuarioPorTokenService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/v1/chats', name: 'chats_')]
final class ChatController extends DefaultController
{
    public function __construct(
        private readonly ResolverUsuarioPorTokenService $resolverUsuario,
        private readonly ChatFeature $chatFeature,
        private readonly ChatSerializer $serializer,
    ) {
    }

    #[Route('', name: 'listar', methods: ['GET'])]
    public function listar(#[MapQueryString] ListarChatsDTO $dto = new ListarChatsDTO()): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $resultado = $this->chatFeature->listar($usuario, $dto);

        return $this->paginated(
            $this->serializer->serializarLista($resultado->itens()),
            $resultado->total(),
            $resultado->pagina(),
            $resultado->porPagina(),
        );
    }

    #[Route('/{uuid}', name: 'buscar', methods: ['GET'])]
    public function buscar(string $uuid): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $resumo = $this->chatFeature->buscar($usuario, $uuid);

        return $this->success($this->serializer->serializarResumo($resumo));
    }

    #[Route('', name: 'criar', methods: ['POST'])]
    public function criar(#[MapRequestPayload] CriarChatDTO $dto): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $chat = $this->chatFeature->criar($usuario, $dto);

        return $this->created($this->serializer->serializar($chat));
    }

    #[Route('/{uuid}', name: 'editar', methods: ['PUT'])]
    public function editar(string $uuid, #[MapRequestPayload] EditarChatDTO $dto): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $resumo = $this->chatFeature->editar($usuario, $uuid, $dto);

        return $this->success($this->serializer->serializarResumo($resumo));
    }

    #[Route('/{uuid}', name: 'excluir', methods: ['DELETE'])]
    public function excluir(string $uuid): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $this->chatFeature->excluir($usuario, $uuid);

        return $this->noContent();
    }

    #[Route('/{uuid}/fixar', name: 'fixar', methods: ['PATCH'])]
    public function alternarFixacao(string $uuid): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $resumo = $this->chatFeature->alternarFixacao($usuario, $uuid);

        return $this->success($this->serializer->serializarResumo($resumo));
    }

    #[Route('/{uuid}/arquivar', name: 'arquivar', methods: ['PATCH'])]
    public function alternarArquivamento(string $uuid): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $resumo = $this->chatFeature->alternarArquivamento($usuario, $uuid);

        return $this->success($this->serializer->serializarResumo($resumo));
    }
}

