<?php

declare(strict_types=1);

namespace App\DataObject\Importacao;

final readonly class ResultadoImportacaoDTO
{
    /**
     * @param list<FalhaImportacaoDTO> $falhas
     */
    private function __construct(
        public int $chatsCriados,
        public int $chatsExistentes,
        public int $chatsIgnorados,
        public int $mensagensCriadas,
        public int $mensagensExistentes,
        public int $mensagensIgnoradas,
        public array $falhas,
    ) {
    }

    /**
     * @param list<FalhaImportacaoDTO> $falhas
     */
    public static function criar(
        int $chatsCriados,
        int $chatsExistentes,
        int $chatsIgnorados,
        int $mensagensCriadas,
        int $mensagensExistentes,
        int $mensagensIgnoradas,
        array $falhas,
    ): self {
        return new self(
            $chatsCriados,
            $chatsExistentes,
            $chatsIgnorados,
            $mensagensCriadas,
            $mensagensExistentes,
            $mensagensIgnoradas,
            $falhas,
        );
    }

    public function chatsCriados(): int
    {
        return $this->chatsCriados;
    }

    public function chatsExistentes(): int
    {
        return $this->chatsExistentes;
    }

    public function chatsIgnorados(): int
    {
        return $this->chatsIgnorados;
    }

    public function mensagensCriadas(): int
    {
        return $this->mensagensCriadas;
    }

    public function mensagensExistentes(): int
    {
        return $this->mensagensExistentes;
    }

    public function mensagensIgnoradas(): int
    {
        return $this->mensagensIgnoradas;
    }

    /**
     * @return list<FalhaImportacaoDTO>
     */
    public function falhas(): array
    {
        return $this->falhas;
    }
}
