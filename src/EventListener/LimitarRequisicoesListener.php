<?php

declare(strict_types=1);

namespace App\EventListener;

use App\Attribute\LimitarRequisicoes;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Event\ControllerEvent;
use Symfony\Component\HttpKernel\Exception\TooManyRequestsHttpException;
use Symfony\Component\HttpKernel\KernelEvents;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;

#[AsEventListener(event: KernelEvents::CONTROLLER)]
final readonly class LimitarRequisicoesListener
{
    private const MENSAGEM_LIMITE = 'Muitas requisições em pouco tempo. Aguarde %d segundos e tente de novo.';

    /** @var array<string, RateLimiterFactoryInterface> */
    private array $limitadores;

    public function __construct(
        private Security $security,
        #[Autowire(service: 'limiter.api_busca')]
        RateLimiterFactoryInterface $busca,
        #[Autowire(service: 'limiter.api_exportacao')]
        RateLimiterFactoryInterface $exportacao,
        #[Autowire(service: 'limiter.api_importacao')]
        RateLimiterFactoryInterface $importacao,
        #[Autowire(service: 'limiter.api_registro')]
        RateLimiterFactoryInterface $registro,
    ) {
        $this->limitadores = [
            'api_busca' => $busca,
            'api_exportacao' => $exportacao,
            'api_importacao' => $importacao,
            'api_registro' => $registro,
        ];
    }

    public function __invoke(ControllerEvent $event): void
    {
        foreach ($event->getAttributes(LimitarRequisicoes::class) as $atributo) {
            $this->consumir($atributo->limitador, $event->getRequest());
        }
    }

    private function consumir(string $nomeLimitador, Request $request): void
    {
        $fabrica = $this->limitadores[$nomeLimitador] ?? throw new \LogicException(sprintf('Limitador "%s" não registrado.', $nomeLimitador));
        $limite = $fabrica->create($this->chave($request))->consume();

        if ($limite->isAccepted()) {
            return;
        }

        $segundos = max(1, $limite->getRetryAfter()->getTimestamp() - time());

        throw new TooManyRequestsHttpException($segundos, sprintf(self::MENSAGEM_LIMITE, $segundos));
    }

    private function chave(Request $request): string
    {
        $usuario = $this->security->getUser();

        if (null !== $usuario) {
            return 'usuario:'.$usuario->getUserIdentifier();
        }

        return 'ip:'.($request->getClientIp() ?? 'desconhecido');
    }
}
