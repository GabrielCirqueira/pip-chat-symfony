<?php

declare(strict_types=1);

namespace App\Entity;

use App\DataObject\Conta\AtualizarPerfilDTO;
use App\Repository\UsuarioRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

#[ORM\Entity(repositoryClass: UsuarioRepository::class)]
#[ORM\Table(name: 'usuario')]
#[ORM\UniqueConstraint(name: 'UNIQ_USUARIO_USERNAME', fields: ['username'])]
class Usuario implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'integer')]
    private ?int $id = null;

    #[ORM\Column(type: 'string', length: 255)]
    private string $nomeCompleto;

    #[ORM\Column(type: 'string', length: 100, unique: true)]
    private string $username;

    #[ORM\Column(type: 'string')]
    private string $password;

    /** @var list<string> */
    #[ORM\Column(type: 'json')]
    private array $roles = [];

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $criadoEm;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $atualizadoEm;

    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    private ?\DateTimeImmutable $onboardingConcluidoEm = null;

    /** @var Collection<int, Chat> */
    #[ORM\OneToMany(mappedBy: 'dono', targetEntity: Chat::class)]
    private Collection $chats;

    public function __construct(string $nomeCompleto, string $username)
    {
        $this->nomeCompleto = $nomeCompleto;
        $this->username = $username;
        $this->password = '';
        $this->chats = new ArrayCollection();
        $this->criadoEm = new \DateTimeImmutable();
        $this->atualizadoEm = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getNomeCompleto(): string
    {
        return $this->nomeCompleto;
    }

    public function setNomeCompleto(string $nomeCompleto): static
    {
        $this->nomeCompleto = $nomeCompleto;
        $this->atualizadoEm = new \DateTimeImmutable();

        return $this;
    }

    public function atualizarPerfilPorDTO(AtualizarPerfilDTO $dto): void
    {
        $this->setNomeCompleto($dto->nomeCompleto());
    }

    public function getUsername(): string
    {
        return $this->username;
    }

    /** @return non-empty-string */
    public function getUserIdentifier(): string
    {
        return $this->username;
    }

    public function setUsername(string $username): static
    {
        $this->username = $username;
        $this->atualizadoEm = new \DateTimeImmutable();

        return $this;
    }

    public function getPassword(): string
    {
        return $this->password;
    }

    public function setPassword(string $password): static
    {
        $this->password = $password;
        $this->atualizadoEm = new \DateTimeImmutable();

        return $this;
    }

    /** @return list<string> */
    public function getRoles(): array
    {
        $roles = $this->roles;
        $roles[] = 'ROLE_USER';

        return array_unique($roles);
    }

    /** @param list<string> $roles */
    public function setRoles(array $roles): static
    {
        $this->roles = $roles;

        return $this;
    }

    public function eraseCredentials(): void
    {
    }

    public function getCriadoEm(): \DateTimeImmutable
    {
        return $this->criadoEm;
    }

    public function getAtualizadoEm(): \DateTimeImmutable
    {
        return $this->atualizadoEm;
    }

    public function concluirOnboarding(): void
    {
        if ($this->isOnboardingConcluido()) {
            return;
        }

        $this->onboardingConcluidoEm = new \DateTimeImmutable();
        $this->atualizadoEm = new \DateTimeImmutable();
    }

    public function isOnboardingConcluido(): bool
    {
        return null !== $this->onboardingConcluidoEm;
    }

    public function onboardingConcluidoEm(): ?\DateTimeImmutable
    {
        return $this->onboardingConcluidoEm;
    }

    /** @return Collection<int, Chat> */
    public function chats(): Collection
    {
        return $this->chats;
    }
}
