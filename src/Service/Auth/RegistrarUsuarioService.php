<?php

declare(strict_types=1);

namespace App\Service\Auth;

use App\DataObject\Auth\RegistrarUsuarioDTO;
use App\Entity\Usuario;
use App\Exception\Auth\AuthException;
use App\Repository\UsuarioRepository;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final readonly class RegistrarUsuarioService
{
    private const USERNAMES_RESERVADOS = ['master-cli'];

    public function __construct(
        private UsuarioRepository $usuarioRepository,
        private UserPasswordHasherInterface $hasher,
    ) {
    }

    public function executar(RegistrarUsuarioDTO $dto): Usuario
    {
        $username = $dto->username();

        if (in_array($username, self::USERNAMES_RESERVADOS, true) || $this->usuarioRepository->usernameJaExiste($username)) {
            throw AuthException::usernameIndisponivel();
        }

        $usuario = new Usuario($dto->nomeCompleto(), $username);
        $usuario->definirSenhaCriptografada($this->hasher->hashPassword($usuario, $dto->senha));

        $this->usuarioRepository->salvar($usuario);

        return $usuario;
    }
}
