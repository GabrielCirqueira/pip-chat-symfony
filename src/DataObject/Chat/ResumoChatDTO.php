<?php

declare(strict_types=1);

namespace App\DataObject\Chat;

use App\Entity\Chat;
use App\Entity\Mensagem;

final readonly class ResumoChatDTO
{
    private function __construct(
        public Chat $chat,
        public int $totalMensagens = 0,
        public ?Mensagem $ultimaMensagem = null,
    ) {
    }

    public static function criar(Chat $chat, int $totalMensagens = 0, ?Mensagem $ultimaMensagem = null): self
    {
        return new self($chat, $totalMensagens, $ultimaMensagem);
    }

    public function chat(): Chat
    {
        return $this->chat;
    }

    public function totalMensagens(): int
    {
        return $this->totalMensagens;
    }

    public function ultimaMensagem(): ?Mensagem
    {
        return $this->ultimaMensagem;
    }
}
