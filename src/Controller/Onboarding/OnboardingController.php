<?php

declare(strict_types=1);

namespace App\Controller\Onboarding;

use App\Controller\Common\DefaultController;
use App\Feature\Onboarding\OnboardingFeature;
use App\Serializer\Chat\ChatSerializer;
use App\Serializer\Usuario\UsuarioSerializer;
use App\Service\Auth\ResolverUsuarioPorTokenService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/v1/onboarding', name: 'onboarding_')]
final class OnboardingController extends DefaultController
{
    public function __construct(
        private readonly ResolverUsuarioPorTokenService $resolverUsuario,
        private readonly OnboardingFeature $onboardingFeature,
        private readonly UsuarioSerializer $usuarioSerializer,
        private readonly ChatSerializer $chatSerializer,
    ) {
    }

    #[Route('/conclusao', name: 'concluir', methods: ['POST'])]
    public function concluir(): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $usuarioAtualizado = $this->onboardingFeature->concluir($usuario);

        return $this->success($this->usuarioSerializer->serializar($usuarioAtualizado));
    }

    #[Route('/chat-exemplo', name: 'chat_exemplo', methods: ['POST'])]
    public function criarChatExemplo(): Response
    {
        $usuario = $this->resolverUsuario->executar();
        $chat = $this->onboardingFeature->criarChatExemplo($usuario);

        return $this->created($this->chatSerializer->serializar($chat, $chat->mensagens()->count()));
    }
}
