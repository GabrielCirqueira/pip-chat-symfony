<?php

declare(strict_types=1);

namespace App\EventListener;

use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpKernel\KernelEvents;

#[AsEventListener(event: KernelEvents::RESPONSE)]
final readonly class CabecalhosSegurancaListener
{
    private const CABECALHOS = [
        'X-Content-Type-Options' => 'nosniff',
        'X-Frame-Options' => 'DENY',
        'Referrer-Policy' => 'strict-origin-when-cross-origin',
        'Permissions-Policy' => 'camera=(), microphone=(), geolocation=(), payment=()',
        'Cross-Origin-Opener-Policy' => 'same-origin-allow-popups',
    ];

    private const POLITICA_CONTEUDO = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

    private const HSTS = 'max-age=31536000; includeSubDomains';

    public function __construct(
        #[Autowire('%kernel.debug%')]
        private bool $modoDepuracao,
    ) {
    }

    public function __invoke(ResponseEvent $event): void
    {
        if (!$event->isMainRequest()) {
            return;
        }

        $cabecalhos = $event->getResponse()->headers;

        foreach (self::CABECALHOS as $nome => $valor) {
            if (!$cabecalhos->has($nome)) {
                $cabecalhos->set($nome, $valor);
            }
        }

        if ($this->modoDepuracao) {
            return;
        }

        $cabecalhos->set('Content-Security-Policy', self::POLITICA_CONTEUDO);

        if ($event->getRequest()->isSecure()) {
            $cabecalhos->set('Strict-Transport-Security', self::HSTS);
        }
    }
}
