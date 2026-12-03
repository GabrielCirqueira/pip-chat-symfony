<?php

declare(strict_types=1);

namespace App\Serializer\Mensagem;

use App\DataObject\Mensagem\ResultadoCursorMensagensDTO;
use App\Entity\Mensagem;

final class MensagemSerializer
{
    /**
     * @return array<string, mixed>
     */
    public function serializar(Mensagem $mensagem): array
    {
        return [
            'uuid' => (string) $mensagem->uuid(),
            'chatUuid' => (string) $mensagem->chat()->uuid(),
            'conteudo' => $mensagem->conteudo(),
            'fixada' => $mensagem->isFixada(),
            'editada' => $mensagem->isEditada(),
            'editadaEm' => $mensagem->editadaEm()?->format(\DateTimeInterface::ATOM),
            'criadoEm' => $mensagem->criadoEm()->format(\DateTimeInterface::ATOM),
            'atualizadoEm' => $mensagem->atualizadoEm()->format(\DateTimeInterface::ATOM),
            'idOrigem' => $mensagem->idOrigem(),
        ];
    }

    /**
     * @param list<Mensagem> $mensagens
     *
     * @return list<array<string, mixed>>
     */
    public function serializarLista(array $mensagens): array
    {
        return array_map($this->serializar(...), $mensagens);
    }

    /**
     * @return array<string, mixed>
     */
    public function serializarCursor(ResultadoCursorMensagensDTO $resultado): array
    {
        return [
            'itens' => $this->serializarLista($resultado->itens()),
            'proximoCursor' => $resultado->proximoCursor(),
            'temMais' => $resultado->temMais(),
            'limite' => $resultado->limite(),
        ];
    }
}

