<?php

declare(strict_types=1);

namespace App\Entity;

use App\DataObject\Etiqueta\CriarEtiquetaDTO;
use App\Exception\Etiqueta\EtiquetaException;
use App\Repository\EtiquetaRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: EtiquetaRepository::class)]
#[ORM\HasLifecycleCallbacks]
#[ORM\Table(name: 'etiqueta')]
#[ORM\Index(name: 'IDX_ETIQUETA_DONO_NOME', columns: ['dono_id', 'nome'])]
#[ORM\UniqueConstraint(name: 'UNIQ_ETIQUETA_DONO_NOME', columns: ['dono_id', 'nome'])]
class Etiqueta
{
    private const LIMITE_NOME = 50;
    private const PADRAO_NOME_VALIDO = '/^[\p{L}][\p{L}\p{N}_-]{0,49}$/u';

    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    #[ORM\GeneratedValue(strategy: 'CUSTOM')]
    #[ORM\CustomIdGenerator(class: 'doctrine.uuid_generator')]
    private ?Uuid $uuid = null;

    #[ORM\ManyToOne(targetEntity: Usuario::class)]
    #[ORM\JoinColumn(name: 'dono_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    private Usuario $dono;

    #[ORM\Column(type: 'string', length: 50)]
    private string $nome;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $criadoEm;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $atualizadoEm;

    /** @var Collection<int, Mensagem> */
    #[ORM\ManyToMany(targetEntity: Mensagem::class, mappedBy: 'etiquetas')]
    private Collection $mensagens;

    public function __construct(Usuario $dono, string $nome)
    {
        $this->dono = $dono;
        $this->mensagens = new ArrayCollection();
        $this->setNome($nome);
        $this->criadoEm = new \DateTimeImmutable();
        $this->atualizadoEm = new \DateTimeImmutable();
    }

    public static function fromDTO(CriarEtiquetaDTO $dto, Usuario $dono): self
    {
        return new self($dono, $dto->nome());
    }

    public function uuid(): ?Uuid
    {
        return $this->uuid;
    }

    public function dono(): Usuario
    {
        return $this->dono;
    }

    public function nome(): string
    {
        return $this->nome;
    }

    public function criadoEm(): \DateTimeImmutable
    {
        return $this->criadoEm;
    }

    public function atualizadoEm(): \DateTimeImmutable
    {
        return $this->atualizadoEm;
    }

    /** @return Collection<int, Mensagem> */
    public function mensagens(): Collection
    {
        return $this->mensagens;
    }

    public function setNome(string $nome): self
    {
        $normalizado = mb_strtolower(trim($nome), 'UTF-8');

        if (
            '' === $normalizado
            || mb_strlen($normalizado, 'UTF-8') > self::LIMITE_NOME
            || 1 !== preg_match(self::PADRAO_NOME_VALIDO, $normalizado)
        ) {
            throw EtiquetaException::nomeInvalido();
        }

        $this->nome = $normalizado;

        return $this;
    }

    #[ORM\PreUpdate]
    public function marcarAtualizado(): void
    {
        $this->atualizadoEm = new \DateTimeImmutable();
    }
}
