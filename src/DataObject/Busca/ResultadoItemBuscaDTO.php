<?php

declare(strict_types=1);

namespace App\DataObject\Busca;

use App\Entity\Chat;
use App\Entity\Mensagem;

final readonly class ResultadoItemBuscaDTO
{
    private function __construct(
        private Mensagem $mensagem,
        private Chat $chat,
        private string $trecho,
    ) {
    }

    public static function criar(Mensagem $mensagem, Chat $chat, string $trecho): self
    {
        return new self($mensagem, $chat, $trecho);
    }

    public function mensagem(): Mensagem
    {
        return $this->mensagem;
    }

    public function chat(): Chat
    {
        return $this->chat;
    }

    public function trecho(): string
    {
        return $this->trecho;
    }
}
