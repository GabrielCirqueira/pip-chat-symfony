<?php

declare(strict_types=1);

namespace App\Controller\Exportacao;

use App\Attribute\LimitarRequisicoes;
use App\Controller\Common\DefaultController;
use App\Feature\Exportacao\ExportacaoFeature;
use App\Serializer\Exportacao\ExportacaoSerializer;
use App\Service\Auth\ResolverUsuarioPorTokenService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class ExportacaoController extends DefaultController
{
    public function __construct(
        private readonly ResolverUsuarioPorTokenService $resolverUsuario,
        private readonly ExportacaoFeature $exportacaoFeature,
        private readonly ExportacaoSerializer $serializer,
    ) {
    }

    #[Route('/api/v1/exportacao', name: 'exportacao_tudo', methods: ['GET'])]
    #[LimitarRequisicoes('api_exportacao')]
    public function exportarTudo(): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $backup = $this->exportacaoFeature->exportarTudo($usuario);

        return $this->success($this->serializer->serializar($backup));
    }

    #[Route('/api/v1/chats/{uuid}/exportacao', name: 'exportacao_chat', methods: ['GET'])]
    #[LimitarRequisicoes('api_exportacao')]
    public function exportarChat(string $uuid): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $backup = $this->exportacaoFeature->exportarChat($usuario, $uuid);

        return $this->success($this->serializer->serializar($backup));
    }
}
