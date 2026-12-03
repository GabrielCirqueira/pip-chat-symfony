<?php

declare(strict_types=1);

namespace App\Serializer\Chat;

use App\DataObject\Chat\ResumoChatDTO;
use App\Entity\Chat;
use App\Entity\Mensagem;

final class ChatSerializer
{
    /**
     * @return array<string, mixed>
     */
    public function serializar(Chat $chat, int $totalMensagens = 0, ?Mensagem $ultimaMensagem = null): array
    {
        return [
            'uuid' => (string) $chat->uuid(),
            'titulo' => $chat->titulo(),
            'cor' => $chat->cor()->value,
            'emoji' => $chat->emoji(),
            'fixado' => $chat->isFixado(),
            'arquivado' => $chat->isArquivado(),
            'arquivadoEm' => $chat->arquivadoEm()?->format(\DateTimeInterface::ATOM),
            'ultimaAtividadeEm' => $chat->ultimaAtividadeEm()->format(\DateTimeInterface::ATOM),
            'criadoEm' => $chat->criadoEm()->format(\DateTimeInterface::ATOM),
            'atualizadoEm' => $chat->atualizadoEm()->format(\DateTimeInterface::ATOM),
            'idOrigem' => $chat->idOrigem(),
            'totalMensagens' => $totalMensagens,
            'ultimaMensagem' => null !== $ultimaMensagem ? [
                'uuid' => (string) $ultimaMensagem->uuid(),
                'conteudo' => $ultimaMensagem->conteudo(),
                'criadoEm' => $ultimaMensagem->criadoEm()->format(\DateTimeInterface::ATOM),
            ] : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function serializarResumo(ResumoChatDTO $resumo): array
    {
        return $this->serializar(
            $resumo->chat(),
            $resumo->totalMensagens(),
            $resumo->ultimaMensagem(),
        );
    }

    /**
     * @param list<ResumoChatDTO> $resumos
     *
     * @return list<array<string, mixed>>
     */
    public function serializarLista(array $resumos): array
    {
        return array_map($this->serializarResumo(...), $resumos);
    }
}

