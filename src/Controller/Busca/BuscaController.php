<?php

declare(strict_types=1);

namespace App\Controller\Busca;

use App\Attribute\LimitarRequisicoes;
use App\Controller\Common\DefaultController;
use App\DataObject\Busca\BuscarMensagensDTO;
use App\Serializer\Busca\BuscaSerializer;
use App\Service\Auth\ResolverUsuarioPorTokenService;
use App\Service\Busca\BuscarMensagensService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/v1/busca', name: 'busca_')]
final class BuscaController extends DefaultController
{
    public function __construct(
        private readonly ResolverUsuarioPorTokenService $resolverUsuario,
        private readonly BuscarMensagensService $buscarMensagens,
        private readonly BuscaSerializer $serializer,
    ) {
    }

    #[Route('', name: 'buscar', methods: ['GET'])]
    #[LimitarRequisicoes('api_busca')]
    public function buscar(#[MapQueryString] BuscarMensagensDTO $dto = new BuscarMensagensDTO()): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $resultado = $this->buscarMensagens->executar($usuario, $dto);

        return $this->paginated(
            $this->serializer->serializarLista($resultado),
            $resultado->total(),
            $dto->pagina(),
            $dto->porPagina(),
        );
    }
}
