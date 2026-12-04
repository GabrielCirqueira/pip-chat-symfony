<?php

declare(strict_types=1);

namespace App\Entity;

use App\DataObject\Mensagem\CriarMensagemDTO;
use App\Exception\Mensagem\MensagemException;
use App\Repository\MensagemRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: MensagemRepository::class)]
#[ORM\HasLifecycleCallbacks]
#[ORM\Table(name: 'mensagem')]
#[ORM\Index(name: 'IDX_MENSAGEM_CHAT_CRIADO_UUID', columns: ['chat_id', 'criado_em', 'uuid'])]
#[ORM\UniqueConstraint(name: 'UNIQ_MENSAGEM_CHAT_ID_ORIGEM', columns: ['chat_id', 'id_origem'])]
class Mensagem
{
    private const LIMITE_CONTEUDO = 10000;
    private const LIMITE_ID_ORIGEM = 255;

    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    #[ORM\GeneratedValue(strategy: 'CUSTOM')]
    #[ORM\CustomIdGenerator(class: 'doctrine.uuid_generator')]
    private ?Uuid $uuid = null;

    #[ORM\ManyToOne(targetEntity: Chat::class, inversedBy: 'mensagens')]
    #[ORM\JoinColumn(name: 'chat_id', referencedColumnName: 'uuid', nullable: false, onDelete: 'CASCADE')]
    private Chat $chat;

    #[ORM\Column(type: 'text')]
    private string $conteudo;

    #[ORM\Column(type: 'boolean')]
    private bool $fixada = false;

    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    private ?\DateTimeImmutable $editadaEm = null;

    #[ORM\Column(type: 'string', length: 255, nullable: true)]
    private ?string $idOrigem = null;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $criadoEm;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $atualizadoEm;

    /** @var Collection<int, Etiqueta> */
    #[ORM\ManyToMany(targetEntity: Etiqueta::class, inversedBy: 'mensagens', cascade: ['persist'])]
    #[ORM\JoinTable(
        name: 'mensagem_etiqueta',
        joinColumns: [new ORM\JoinColumn(name: 'mensagem_id', referencedColumnName: 'uuid', onDelete: 'CASCADE')],
        inverseJoinColumns: [new ORM\JoinColumn(name: 'etiqueta_id', referencedColumnName: 'uuid', onDelete: 'CASCADE')],
    )]
    private Collection $etiquetas;

    public function __construct(Chat $chat, string $conteudo, ?string $idOrigem = null)
    {
        $this->chat = $chat;
        $this->etiquetas = new ArrayCollection();
        $this->setConteudo($conteudo);
        $this->setIdOrigem($idOrigem);
        $this->criadoEm = new \DateTimeImmutable();
        $this->atualizadoEm = new \DateTimeImmutable();
    }

    public static function fromDTO(CriarMensagemDTO $dto, Chat $chat): self
    {
        return new self($chat, $dto->conteudo(), $dto->idOrigem());
    }

    public function uuid(): ?Uuid
    {
        return $this->uuid;
    }

    public function chat(): Chat
    {
        return $this->chat;
    }

    public function conteudo(): string
    {
        return $this->conteudo;
    }

    public function isFixada(): bool
    {
        return $this->fixada;
    }

    public function editadaEm(): ?\DateTimeImmutable
    {
        return $this->editadaEm;
    }

    public function isEditada(): bool
    {
        return null !== $this->editadaEm;
    }

    public function isDoChat(Chat $chat): bool
    {
        $uuidDoChat = $chat->uuid();
        $uuidVinculado = $this->chat->uuid();

        if (null === $uuidDoChat || null === $uuidVinculado) {
            return false;
        }

        return $uuidVinculado->equals($uuidDoChat);
    }

    public function idOrigem(): ?string
    {
        return $this->idOrigem;
    }

    public function criadoEm(): \DateTimeImmutable
    {
        return $this->criadoEm;
    }

    public function atualizadoEm(): \DateTimeImmutable
    {
        return $this->atualizadoEm;
    }

    /** @return Collection<int, Etiqueta> */
    public function etiquetas(): Collection
    {
        return $this->etiquetas;
    }

    /**
     * @param list<Etiqueta> $etiquetas
     */
    public function sincronizarEtiquetas(array $etiquetas): self
    {
        foreach ($this->etiquetas->toArray() as $existente) {
            if (!in_array($existente, $etiquetas, true)) {
                $this->etiquetas->removeElement($existente);
            }
        }

        foreach ($etiquetas as $etiqueta) {
            if (!$this->etiquetas->contains($etiqueta)) {
                $this->etiquetas->add($etiqueta);
            }
        }

        return $this;
    }

    public function vincularChat(Chat $chat): self
    {
        $this->chat = $chat;

        return $this;
    }

    public function moverPara(Chat $chat): self
    {
        if ($this->isDoChat($chat)) {
            throw MensagemException::jaEstaNoChat();
        }

        return $this->vincularChat($chat);
    }

    public function setConteudo(string $conteudo): self
    {
        if ('' === trim($conteudo)) {
            throw MensagemException::conteudoVazio();
        }

        if (mb_strlen($conteudo) > self::LIMITE_CONTEUDO) {
            throw MensagemException::conteudoMuitoLongo(self::LIMITE_CONTEUDO);
        }

        $this->conteudo = $conteudo;

        return $this;
    }

    public function setIdOrigem(?string $idOrigem): self
    {
        $idOrigem = null !== $idOrigem ? trim($idOrigem) : null;

        if (null !== $idOrigem && mb_strlen($idOrigem) > self::LIMITE_ID_ORIGEM) {
            throw MensagemException::idOrigemInvalido();
        }

        $this->idOrigem = '' === $idOrigem ? null : $idOrigem;

        return $this;
    }

    public function editarConteudo(string $conteudo): self
    {
        $this->setConteudo($conteudo);
        $this->marcarEditada();

        return $this;
    }

    public function aplicarConteudoChecklist(string $conteudo): self
    {
        return $this->setConteudo($conteudo);
    }

    public function alternarFixacao(): self
    {
        $this->fixada = !$this->fixada;

        return $this;
    }

    public function marcarEditada(): self
    {
        $this->editadaEm = new \DateTimeImmutable();

        return $this;
    }

    public function aplicarMetadadosImportacao(
        bool $fixada,
        ?\DateTimeImmutable $editadaEm,
        ?\DateTimeImmutable $criadoEm,
    ): self {
        $this->fixada = $fixada;
        $this->editadaEm = $editadaEm;

        if (null !== $criadoEm) {
            $this->criadoEm = $criadoEm;
            $this->atualizadoEm = $editadaEm ?? $criadoEm;
        }

        return $this;
    }

    #[ORM\PreUpdate]
    public function marcarAtualizado(): void
    {
        $this->atualizadoEm = new \DateTimeImmutable();
    }
}
