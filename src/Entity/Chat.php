<?php

declare(strict_types=1);

namespace App\Entity;

use App\DataObject\Chat\CriarChatDTO;
use App\DataObject\Chat\EditarChatDTO;
use App\Enum\CorChat;
use App\Exception\Chat\ChatException;
use App\Repository\ChatRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: ChatRepository::class)]
#[ORM\HasLifecycleCallbacks]
#[ORM\Table(name: 'chat')]
#[ORM\Index(name: 'IDX_CHAT_DONO_FIXADO_ATIVIDADE', columns: ['dono_id', 'fixado', 'ultima_atividade_em'])]
#[ORM\Index(name: 'IDX_CHAT_DONO_ARQUIVADO', columns: ['dono_id', 'arquivado_em'])]
#[ORM\UniqueConstraint(name: 'UNIQ_CHAT_DONO_ID_ORIGEM', columns: ['dono_id', 'id_origem'])]
class Chat
{
    private const LIMITE_TITULO = 255;
    private const LIMITE_EMOJI = 32;
    private const LIMITE_ID_ORIGEM = 255;

    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    #[ORM\GeneratedValue(strategy: 'CUSTOM')]
    #[ORM\CustomIdGenerator(class: 'doctrine.uuid_generator')]
    private ?Uuid $uuid = null;

    #[ORM\ManyToOne(targetEntity: Usuario::class, inversedBy: 'chats')]
    #[ORM\JoinColumn(name: 'dono_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    private Usuario $dono;

    #[ORM\Column(type: 'string', length: 255)]
    private string $titulo;

    #[ORM\Column(type: 'string', length: 20, enumType: CorChat::class)]
    private CorChat $cor;

    #[ORM\Column(type: 'string', length: 32)]
    private string $emoji;

    #[ORM\Column(type: 'boolean')]
    private bool $fixado = false;

    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    private ?\DateTimeImmutable $arquivadoEm = null;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $ultimaAtividadeEm;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $criadoEm;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $atualizadoEm;

    #[ORM\Column(type: 'string', length: 255, nullable: true)]
    private ?string $idOrigem = null;

    /** @var Collection<int, Mensagem> */
    #[ORM\OneToMany(mappedBy: 'chat', targetEntity: Mensagem::class, cascade: ['persist', 'remove'], orphanRemoval: true)]
    private Collection $mensagens;

    public function __construct(Usuario $dono, string $titulo, CorChat $cor, string $emoji, ?string $idOrigem = null)
    {
        $this->dono = $dono;
        $this->mensagens = new ArrayCollection();
        $this->setTitulo($titulo);
        $this->setCor($cor);
        $this->setEmoji($emoji);
        $this->setIdOrigem($idOrigem);
        $this->criadoEm = new \DateTimeImmutable();
        $this->atualizadoEm = new \DateTimeImmutable();
        $this->ultimaAtividadeEm = new \DateTimeImmutable();
    }

    public static function fromDTO(CriarChatDTO $dto, Usuario $dono): self
    {
        return new self($dono, $dto->titulo(), $dto->cor(), $dto->emoji(), $dto->idOrigem());
    }

    public function uuid(): ?Uuid
    {
        return $this->uuid;
    }

    public function dono(): Usuario
    {
        return $this->dono;
    }

    public function titulo(): string
    {
        return $this->titulo;
    }

    public function cor(): CorChat
    {
        return $this->cor;
    }

    public function emoji(): string
    {
        return $this->emoji;
    }

    public function isFixado(): bool
    {
        return $this->fixado;
    }

    public function arquivadoEm(): ?\DateTimeImmutable
    {
        return $this->arquivadoEm;
    }

    public function isArquivado(): bool
    {
        return null !== $this->arquivadoEm;
    }

    public function isPertenceAoUsuario(Usuario $usuario): bool
    {
        return $this->dono->getId() === $usuario->getId();
    }

    public function ultimaAtividadeEm(): \DateTimeImmutable
    {
        return $this->ultimaAtividadeEm;
    }

    public function criadoEm(): \DateTimeImmutable
    {
        return $this->criadoEm;
    }

    public function atualizadoEm(): \DateTimeImmutable
    {
        return $this->atualizadoEm;
    }

    public function idOrigem(): ?string
    {
        return $this->idOrigem;
    }

    /** @return Collection<int, Mensagem> */
    public function mensagens(): Collection
    {
        return $this->mensagens;
    }

    public function setTitulo(string $titulo): self
    {
        $titulo = trim($titulo);

        if ('' === $titulo || mb_strlen($titulo) > self::LIMITE_TITULO) {
            throw ChatException::tituloInvalido();
        }

        $this->titulo = $titulo;

        return $this;
    }

    public function setCor(CorChat $cor): self
    {
        $this->cor = $cor;

        return $this;
    }

    public function setEmoji(string $emoji): self
    {
        $emoji = trim($emoji);

        if ('' === $emoji || mb_strlen($emoji) > self::LIMITE_EMOJI) {
            throw ChatException::emojiInvalido();
        }

        $this->emoji = $emoji;

        return $this;
    }

    public function setIdOrigem(?string $idOrigem): self
    {
        $idOrigem = null !== $idOrigem ? trim($idOrigem) : null;

        if (null !== $idOrigem && mb_strlen($idOrigem) > self::LIMITE_ID_ORIGEM) {
            throw ChatException::idOrigemInvalido();
        }

        $this->idOrigem = '' === $idOrigem ? null : $idOrigem;

        return $this;
    }

    public function atualizarPorDTO(EditarChatDTO $dto): self
    {
        $this->setTitulo($dto->titulo());
        $this->setCor($dto->cor());
        $this->setEmoji($dto->emoji());

        return $this;
    }

    public function alternarFixacao(): self
    {
        $this->fixado = !$this->fixado;

        return $this;
    }

    public function arquivar(): self
    {
        if (!$this->isArquivado()) {
            $this->arquivadoEm = new \DateTimeImmutable();
        }

        return $this;
    }

    public function restaurar(): self
    {
        $this->arquivadoEm = null;

        return $this;
    }

    public function alternarArquivamento(): self
    {
        if ($this->isArquivado()) {
            return $this->restaurar();
        }

        return $this->arquivar();
    }

    public function atualizarAtividade(): self
    {
        $this->ultimaAtividadeEm = new \DateTimeImmutable();

        return $this;
    }

    public function aplicarMetadadosImportacao(
        bool $fixado,
        ?\DateTimeImmutable $arquivadoEm,
        ?\DateTimeImmutable $criadoEm,
        ?\DateTimeImmutable $ultimaAtividadeEm,
    ): self {
        $this->fixado = $fixado;
        $this->arquivadoEm = $arquivadoEm;

        if (null !== $criadoEm) {
            $this->criadoEm = $criadoEm;
        }

        if (null !== $ultimaAtividadeEm) {
            $this->ultimaAtividadeEm = $ultimaAtividadeEm;
        } elseif (null !== $criadoEm) {
            $this->ultimaAtividadeEm = $criadoEm;
        }

        return $this;
    }

    public function adicionarMensagem(Mensagem $mensagem): self
    {
        if (!$this->mensagens->contains($mensagem)) {
            $this->mensagens->add($mensagem);
            $mensagem->vincularChat($this);
            $this->atualizarAtividade();
        }

        return $this;
    }

    public function removerMensagem(Mensagem $mensagem): self
    {
        $this->mensagens->removeElement($mensagem);

        return $this;
    }

    public function receberMensagem(Mensagem $mensagem): self
    {
        if (!$this->mensagens->contains($mensagem)) {
            $this->mensagens->add($mensagem);
        }

        $this->atualizarAtividade();

        return $this;
    }

    #[ORM\PreUpdate]
    public function marcarAtualizado(): void
    {
        $this->atualizadoEm = new \DateTimeImmutable();
    }
}
