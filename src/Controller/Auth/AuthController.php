<?php

declare(strict_types=1);

namespace App\Controller\Auth;

use App\Attribute\LimitarRequisicoes;
use App\Controller\Common\DefaultController;
use App\DataObject\Auth\RegistrarUsuarioDTO;
use App\Serializer\Usuario\UsuarioSerializer;
use App\Service\Auth\RegistrarUsuarioService;
use App\Service\Auth\ResolverUsuarioPorTokenService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/v1/auth', name: 'auth_')]
final class AuthController extends DefaultController
{
    public function __construct(
        private readonly RegistrarUsuarioService $registrarUsuarioService,
        private readonly ResolverUsuarioPorTokenService $resolverUsuario,
        private readonly UsuarioSerializer $usuarioSerializer,
    ) {
    }

    #[Route('/registro', name: 'registro', methods: ['POST'])]
    #[LimitarRequisicoes('api_registro')]
    public function registro(#[MapRequestPayload] RegistrarUsuarioDTO $dto): Response
    {
        $this->registrarUsuarioService->executar($dto);

        return $this->created();
    }

    #[Route('/me', name: 'me', methods: ['GET'])]
    public function me(): Response
    {
        $usuario = $this->resolverUsuario->executar();

        return $this->success($this->usuarioSerializer->serializar($usuario));
    }
}
