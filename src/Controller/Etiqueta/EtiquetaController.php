<?php

declare(strict_types=1);

namespace App\Controller\Etiqueta;

use App\Controller\Common\DefaultController;
use App\Serializer\Etiqueta\EtiquetaSerializer;
use App\Service\Auth\ResolverUsuarioPorTokenService;
use App\Service\Etiqueta\ListarEtiquetasService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/v1/etiquetas', name: 'etiquetas_')]
final class EtiquetaController extends DefaultController
{
    public function __construct(
        private readonly ResolverUsuarioPorTokenService $resolverUsuario,
        private readonly ListarEtiquetasService $listarEtiquetasService,
        private readonly EtiquetaSerializer $serializer,
    ) {
    }

    #[Route('', name: 'listar', methods: ['GET'])]
    public function listar(): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $resumos = $this->listarEtiquetasService->executar($usuario);

        return $this->success($this->serializer->serializarLista($resumos));
    }
}
