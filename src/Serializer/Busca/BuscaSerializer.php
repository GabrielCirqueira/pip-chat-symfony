<?php

declare(strict_types=1);

namespace App\Serializer\Busca;

use App\DataObject\Busca\ResultadoBuscaDTO;
use App\DataObject\Busca\ResultadoItemBuscaDTO;

final class BuscaSerializer
{
    /**
     * @return array<string, mixed>
     */
    public function serializarItem(ResultadoItemBuscaDTO $item): array
    {
        $mensagem = $item->mensagem();
        $chat = $item->chat();

        $etiquetas = [];
        foreach ($mensagem->etiquetas() as $etiqueta) {
            $etiquetas[] = [
                'uuid' => (string) $etiqueta->uuid(),
                'nome' => $etiqueta->nome(),
            ];
        }

        return [
            'uuid' => (string) $mensagem->uuid(),
            'chatUuid' => (string) $chat->uuid(),
            'trecho' => $item->trecho(),
            'criadoEm' => $mensagem->criadoEm()->format(\DateTimeInterface::ATOM),
            'fixada' => $mensagem->isFixada(),
            'editada' => $mensagem->isEditada(),
            'etiquetas' => $etiquetas,
            'chat' => [
                'uuid' => (string) $chat->uuid(),
                'titulo' => $chat->titulo(),
                'cor' => $chat->cor()->value,
                'emoji' => $chat->emoji(),
            ],
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function serializarLista(ResultadoBuscaDTO $resultado): array
    {
        return array_map($this->serializarItem(...), $resultado->itens());
    }
}
