<?php

declare(strict_types=1);

namespace App\Service\Conta;

use App\DataObject\Conta\AtualizarPerfilDTO;
use App\Entity\Usuario;
use App\Repository\UsuarioRepository;

final readonly class AtualizarPerfilService
{
    public function __construct(
        private UsuarioRepository $usuarioRepository,
    ) {
    }

    public function executar(Usuario $usuario, AtualizarPerfilDTO $dto): Usuario
    {
        $usuario->atualizarPerfilPorDTO($dto);
        $this->usuarioRepository->salvar($usuario);

        return $usuario;
    }
}
