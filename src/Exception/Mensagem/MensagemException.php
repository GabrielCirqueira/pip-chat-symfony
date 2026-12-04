<?php

declare(strict_types=1);

namespace App\Exception\Mensagem;

final class MensagemException extends \DomainException
{
    public static function naoEncontrada(): self
    {
        return new self('Mensagem não encontrada.', 404);
    }

    public static function idOrigemDuplicado(string $idOrigem): self
    {
        return new self(sprintf('Já existe uma mensagem com o identificador de origem "%s".', $idOrigem), 409);
    }

    public static function conteudoVazio(): self
    {
        return new self('O conteúdo da mensagem não pode ser vazio.', 422);
    }

    public static function conteudoMuitoLongo(int $limite): self
    {
        return new self(sprintf('O conteúdo da mensagem deve ter no máximo %d caracteres.', $limite), 422);
    }

    public static function idOrigemInvalido(): self
    {
        return new self('O identificador de origem da mensagem é inválido.', 422);
    }

    public static function jaEstaNoChat(): self
    {
        return new self('A mensagem já está neste chat.', 422);
    }

    public static function itemChecklistNaoEncontrado(): self
    {
        return new self('O item de checklist informado não foi encontrado na mensagem.', 422);
    }
}
