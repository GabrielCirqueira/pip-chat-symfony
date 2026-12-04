<?php

declare(strict_types=1);

namespace App\Attribute;

#[\Attribute(\Attribute::TARGET_METHOD)]
final readonly class LimitarRequisicoes
{
    public function __construct(
        public string $limitador,
    ) {
    }
}
