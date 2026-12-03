<?php

declare(strict_types=1);

namespace App\DataObject\Chat;

use App\Enum\OrdenacaoChat;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class ListarChatsDTO
{
    private const PAGINA_PADRAO = 1;
    private const POR_PAGINA_PADRAO = 20;

    public function __construct(
        public OrdenacaoChat $ordenacao = OrdenacaoChat::Atividade,
        public bool $incluirArquivados = false,
        public bool $somenteArquivados = false,
        #[Assert\Positive(message: 'A página deve ser maior que zero.')]
        public int $pagina = self::PAGINA_PADRAO,
        #[Assert\Range(min: 1, max: 100, notInRangeMessage: 'O limite por página deve ficar entre 1 e 100.')]
        public int $porPagina = self::POR_PAGINA_PADRAO,
    ) {
    }

    public function ordenacao(): OrdenacaoChat
    {
        return $this->ordenacao;
    }

    public function incluirArquivados(): bool
    {
        return $this->incluirArquivados;
    }

    public function somenteArquivados(): bool
    {
        return $this->somenteArquivados;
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

