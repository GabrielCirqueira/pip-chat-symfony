<?php

declare(strict_types=1);

namespace App\DataObject\Importacao;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class ChatImportacaoDTO
{
    /**
     * @param list<MensagemImportacaoDTO> $mensagens
     */
    public function __construct(
        #[Assert\Length(max: 255, maxMessage: 'O título do chat deve ter no máximo 255 caracteres.')]
        public string $titulo = '',
        #[Assert\Length(max: 20, maxMessage: 'A cor do chat deve ter no máximo 20 caracteres.')]
        public ?string $cor = null,
        #[Assert\Length(max: 32, maxMessage: 'O emoji do chat deve ter no máximo 32 caracteres.')]
        public ?string $emoji = null,
        #[Assert\Length(max: 255, maxMessage: 'O identificador de origem do chat deve ter no máximo 255 caracteres.')]
        public ?string $idOrigem = null,
        public bool $fixado = false,
        public bool $arquivado = false,
        #[Assert\Length(max: 64, maxMessage: 'A data de arquivamento é inválida.')]
        public ?string $arquivadoEm = null,
        #[Assert\Length(max: 64, maxMessage: 'A data de criação é inválida.')]
        public ?string $criadoEm = null,
        #[Assert\Length(max: 64, maxMessage: 'A data de última atividade é inválida.')]
        public ?string $ultimaAtividadeEm = null,
        #[Assert\Count(max: 500, maxMessage: 'Cada chat pode conter no máximo 500 mensagens por lote.')]
        #[Assert\Valid]
        public array $mensagens = [],
    ) {
    }

    public function titulo(): string
    {
        return $this->titulo;
    }

    public function cor(): ?string
    {
        return $this->cor;
    }

    public function emoji(): ?string
    {
        return $this->emoji;
    }

    public function idOrigem(): ?string
    {
        return $this->idOrigem;
    }

    public function isFixado(): bool
    {
        return $this->fixado;
    }

    public function isArquivado(): bool
    {
        return $this->arquivado;
    }

    public function arquivadoEm(): ?string
    {
        return $this->arquivadoEm;
    }

    public function criadoEm(): ?string
    {
        return $this->criadoEm;
    }

    public function ultimaAtividadeEm(): ?string
    {
        return $this->ultimaAtividadeEm;
    }

    /**
     * @return list<MensagemImportacaoDTO>
     */
    public function mensagens(): array
    {
        return $this->mensagens;
    }
}
