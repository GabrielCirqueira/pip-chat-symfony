<?php

declare(strict_types=1);

namespace App\DataObject\Importacao;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class ImportarLoteChatsDTO
{
    /**
     * @param list<ChatImportacaoDTO> $chats
     */
    public function __construct(
        #[Assert\Count(
            min: 1,
            max: 50,
            minMessage: 'O lote de importação deve conter ao menos 1 chat.',
            maxMessage: 'Cada lote de importação aceita no máximo 50 chats.',
        )]
        #[Assert\Valid]
        public array $chats = [],
        #[Assert\GreaterThanOrEqual(value: 0, message: 'O índice de rodízio de cores deve ser zero ou maior.')]
        public int $indiceCorInicial = 0,
    ) {
    }

    /**
     * @return list<ChatImportacaoDTO>
     */
    public function chats(): array
    {
        return $this->chats;
    }

    public function indiceCorInicial(): int
    {
        return $this->indiceCorInicial;
    }
}
