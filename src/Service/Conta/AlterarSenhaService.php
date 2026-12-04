<?php

declare(strict_types=1);

namespace App\Service\Conta;

use App\DataObject\Conta\AlterarSenhaDTO;
use App\Entity\Usuario;
use App\Exception\Conta\ContaException;
use App\Repository\RefreshTokenRepository;
use App\Repository\UsuarioRepository;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final readonly class AlterarSenhaService
{
    public function __construct(
        private UsuarioRepository $usuarioRepository,
        private RefreshTokenRepository $refreshTokenRepository,
        private UserPasswordHasherInterface $hasher,
    ) {
    }

    public function executar(Usuario $usuario, AlterarSenhaDTO $dto): void
    {
        if ($dto->senhaAtual() === $dto->novaSenha()) {
            throw ContaException::novaSenhaIgualAAtual();
        }

        if (!$this->hasher->isPasswordValid($usuario, $dto->senhaAtual())) {
            throw ContaException::senhaAtualIncorreta();
        }

        $usuario->definirSenhaCriptografada($this->hasher->hashPassword($usuario, $dto->novaSenha()));
        $this->usuarioRepository->salvar($usuario);
        $this->refreshTokenRepository->removerPorUsername($usuario->getUserIdentifier());
    }
}
