<?php

declare(strict_types=1);

namespace App\DataObject\Auth;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class RegistrarUsuarioDTO
{
    public const PADRAO_USERNAME = '/^[a-zA-Z0-9._%+@-]+$/';

    public function __construct(
        #[Assert\NotBlank(message: 'O nome completo é obrigatório.', normalizer: 'trim')]
        #[Assert\Length(
            min: 3,
            max: 255,
            minMessage: 'O nome deve ter ao menos 3 caracteres.',
            maxMessage: 'O nome deve ter no máximo 255 caracteres.',
            normalizer: 'trim',
        )]
        public string $nomeCompleto = '',
        #[Assert\NotBlank(message: 'O nome de usuário é obrigatório.', normalizer: 'trim')]
        #[Assert\Length(
            min: 3,
            max: 100,
            minMessage: 'O usuário deve ter ao menos 3 caracteres.',
            maxMessage: 'O usuário deve ter no máximo 100 caracteres.',
            normalizer: 'trim',
        )]
        #[Assert\Regex(
            pattern: self::PADRAO_USERNAME,
            message: 'O usuário só pode conter letras, números, pontos, hífens, underscores e os símbolos @, % e +.',
            normalizer: 'trim',
        )]
        public string $username = '',
        #[Assert\NotBlank(message: 'A senha é obrigatória.')]
        #[Assert\Length(
            min: 8,
            max: 4096,
            minMessage: 'A senha deve ter ao menos 8 caracteres.',
            maxMessage: 'A senha deve ter no máximo 4096 caracteres.',
        )]
        public string $senha = '',
    ) {
    }

    public static function criar(string $nomeCompleto, string $username, string $senha): self
    {
        return new self($nomeCompleto, $username, $senha);
    }

    public function nomeCompleto(): string
    {
        return trim($this->nomeCompleto);
    }

    public function username(): string
    {
        return mb_strtolower(trim($this->username));
    }
}
