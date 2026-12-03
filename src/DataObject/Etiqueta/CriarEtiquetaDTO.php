<?php

declare(strict_types=1);

namespace App\DataObject\Etiqueta;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class CriarEtiquetaDTO
{
    private function __construct(
        #[Assert\NotBlank(message: 'O nome da etiqueta é obrigatório.')]
        #[Assert\Length(max: 50, maxMessage: 'O nome da etiqueta deve ter no máximo 50 caracteres.')]
        public string $nome,
    ) {
    }

    public static function criar(string $nome): self
    {
        return new self($nome);
    }

    public function nome(): string
    {
        return $this->nome;
    }
}
