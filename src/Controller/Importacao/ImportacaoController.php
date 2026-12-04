<?php

declare(strict_types=1);

namespace App\Controller\Importacao;

use App\Attribute\LimitarRequisicoes;
use App\Controller\Common\DefaultController;
use App\DataObject\Importacao\ImportarLoteChatsDTO;
use App\Serializer\Importacao\ImportacaoSerializer;
use App\Service\Auth\ResolverUsuarioPorTokenService;
use App\Service\Importacao\ImportarChatsService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

final class ImportacaoController extends DefaultController
{
    public function __construct(
        private readonly ResolverUsuarioPorTokenService $resolverUsuario,
        private readonly ImportarChatsService $importarChats,
        private readonly ImportacaoSerializer $serializer,
    ) {
    }

    #[Route('/api/v1/importacoes', name: 'importacoes_importar', methods: ['POST'])]
    #[LimitarRequisicoes('api_importacao')]
    public function importar(#[MapRequestPayload] ImportarLoteChatsDTO $dto): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $resultado = $this->importarChats->executar($usuario, $dto);

        return $this->success($this->serializer->serializar($resultado));
    }
}
