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

    public function id(): ?int
    {
        return $this->id;
    }

    public function nomeCompleto(): string
    {
        return $this->nomeCompleto;
    }

    public function username(): string
    {
        return $this->username;
    }

    public function criadoEm(): \DateTimeImmutable
    {
        return $this->criadoEm;
    }

    public function atualizadoEm(): \DateTimeImmutable
    {
        return $this->atualizadoEm;
    }

    public function atualizarPerfilPorDTO(AtualizarPerfilDTO $dto): void
    {
        $this->nomeCompleto = $dto->nomeCompleto();
        $this->atualizadoEm = new \DateTimeImmutable();
    }

    public function definirSenhaCriptografada(string $senhaCriptografada): void
    {
        $this->password = $senhaCriptografada;
        $this->atualizadoEm = new \DateTimeImmutable();
    }

    public function promoverAAdministrador(): void
    {
        if (in_array('ROLE_ADMIN', $this->roles, true)) {
            return;
        }

        $this->roles[] = 'ROLE_ADMIN';
        $this->atualizadoEm = new \DateTimeImmutable();
    }

    /** @return non-empty-string */
    public function getUserIdentifier(): string
    {
        return $this->username;
    }

    public function getPassword(): string
    {
        return $this->password;
    }

    /** @return list<string> */
    public function getRoles(): array
    {
        $roles = $this->roles;
        $roles[] = 'ROLE_USER';

        return array_values(array_unique($roles));
    }

    public function eraseCredentials(): void
    {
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
