<?php

declare(strict_types=1);

namespace App\DataObject\Busca;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class BuscarMensagensDTO
{
    private const PAGINA_PADRAO = 1;
    private const POR_PAGINA_PADRAO = 20;
    private const LIMITE_CONSULTA = 200;
    private const LIMITE_ETIQUETA = 50;

    public function __construct(
        #[Assert\Length(max: self::LIMITE_CONSULTA, maxMessage: 'A consulta de busca deve ter no máximo 200 caracteres.')]
        public string $q = '',
        #[Assert\Length(max: self::LIMITE_ETIQUETA, maxMessage: 'A etiqueta de busca deve ter no máximo 50 caracteres.')]
        public string $etiqueta = '',
        #[Assert\Uuid(message: 'O chat informado para a busca é inválido.')]
        public ?string $chat = null,
        public ?bool $fixadas = null,
        #[Assert\Date(message: 'A data inicial do período de busca é inválida.')]
        public ?string $de = null,
        #[Assert\Date(message: 'A data final do período de busca é inválida.')]
        public ?string $ate = null,
        #[Assert\Positive(message: 'A página deve ser maior que zero.')]
        public int $pagina = self::PAGINA_PADRAO,
        #[Assert\Range(min: 1, max: 100, notInRangeMessage: 'O limite por página deve ficar entre 1 e 100.')]
        public int $porPagina = self::POR_PAGINA_PADRAO,
    ) {
    }

    public function q(): string
    {
        return $this->q;
    }

    public function etiqueta(): string
    {
        return $this->etiqueta;
    }

    public function chat(): ?string
    {
        return $this->chat;
    }

    public function fixadas(): ?bool
    {
        return $this->fixadas;
    }

    public function de(): ?string
    {
        return $this->de;
    }

    public function ate(): ?string
    {
        return $this->ate;
    }

    public function pagina(): int
    {
        return $this->pagina;
    }

    public function porPagina(): int
    {
        return $this->porPagina;
    }
}
