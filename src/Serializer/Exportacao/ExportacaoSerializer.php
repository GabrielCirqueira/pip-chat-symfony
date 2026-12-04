<?php

declare(strict_types=1);

namespace App\Serializer\Exportacao;

use App\DataObject\Exportacao\BackupExportacaoDTO;
use App\DataObject\Exportacao\ChatExportadoDTO;
use App\DataObject\Exportacao\MensagemExportadaDTO;

final class ExportacaoSerializer
{
    /**
     * @return array<string, mixed>
     */
    public function serializar(BackupExportacaoDTO $backup): array
    {
        return [
            'versao' => $backup->versao(),
            'exportadoEm' => $backup->exportadoEm()->format(\DateTimeInterface::ATOM),
            'chats' => array_map($this->serializarChat(...), $backup->chats()),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function serializarChat(ChatExportadoDTO $chat): array
    {
        return [
            'uuid' => $chat->uuid(),
            'idOrigem' => $chat->idOrigem(),
            'titulo' => $chat->titulo(),
            'cor' => $chat->cor(),
            'emoji' => $chat->emoji(),
            'fixado' => $chat->isFixado(),
            'arquivado' => $chat->isArquivado(),
            'arquivadoEm' => $chat->arquivadoEm()?->format(\DateTimeInterface::ATOM),
            'ultimaAtividadeEm' => $chat->ultimaAtividadeEm()->format(\DateTimeInterface::ATOM),
            'criadoEm' => $chat->criadoEm()->format(\DateTimeInterface::ATOM),
            'atualizadoEm' => $chat->atualizadoEm()->format(\DateTimeInterface::ATOM),
            'mensagens' => array_map($this->serializarMensagem(...), $chat->mensagens()),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function serializarMensagem(MensagemExportadaDTO $mensagem): array
    {
        return [
            'uuid' => $mensagem->uuid(),
            'idOrigem' => $mensagem->idOrigem(),
            'conteudo' => $mensagem->conteudo(),
            'fixada' => $mensagem->isFixada(),
            'editadaEm' => $mensagem->editadaEm()?->format(\DateTimeInterface::ATOM),
            'criadoEm' => $mensagem->criadoEm()->format(\DateTimeInterface::ATOM),
            'atualizadoEm' => $mensagem->atualizadoEm()->format(\DateTimeInterface::ATOM),
            'etiquetas' => $mensagem->etiquetas(),
        ];
    }
}
