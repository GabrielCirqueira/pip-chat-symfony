<?php

declare(strict_types=1);

namespace App\Service\Conta;

use App\DataObject\Conta\ExcluirContaDTO;
use App\Entity\Usuario;
use App\Exception\Conta\ContaException;
use App\Repository\RefreshTokenRepository;
use App\Repository\UsuarioRepository;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final readonly class ExcluirContaService
{
    public function __construct(
        private UsuarioRepository $usuarioRepository,
        private RefreshTokenRepository $refreshTokenRepository,
        private UserPasswordHasherInterface $hasher,
    ) {
    }

    public function executar(Usuario $usuario, ExcluirContaDTO $dto): void
    {
        if (!$this->hasher->isPasswordValid($usuario, $dto->senha())) {
            throw ContaException::senhaDeConfirmacaoIncorreta();
        }

        $this->refreshTokenRepository->removerPorUsername($usuario->getUserIdentifier());
        $this->usuarioRepository->remover($usuario);
    }
}
