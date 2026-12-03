<?php

declare(strict_types=1);

namespace App\Domain\Mensagem;

use App\Exception\Mensagem\MensagemException;

final readonly class AlternarItemChecklistDomainService
{
    private const PADRAO_CERCA_CODIGO = '/^\s*(```|~~~)/';
    private const PADRAO_ITEM_CHECKLIST = '/^(\s*(?:[-*+]|\d+[.)])\s+\[)([ xX])(\](?:\s|$))/';

    public function executar(string $conteudo, int $indice): string
    {
        if ($indice < 0) {
            throw MensagemException::itemChecklistNaoEncontrado();
        }

        $linhas = explode("\n", $conteudo);
        $dentroBlocoCodigo = false;
        $marcadorBloco = '';
        $indiceAtual = 0;
        $encontrado = false;

        foreach ($linhas as $numeroLinha => $linha) {
            if (1 === preg_match(self::PADRAO_CERCA_CODIGO, $linha, $capturaCerca)) {
                if (!$dentroBlocoCodigo) {
                    $dentroBlocoCodigo = true;
                    $marcadorBloco = $capturaCerca[1];
                } elseif (str_starts_with(ltrim($linha), $marcadorBloco)) {
                    $dentroBlocoCodigo = false;
                    $marcadorBloco = '';
                }

                continue;
            }

            if ($dentroBlocoCodigo) {
                continue;
            }

            if (1 !== preg_match(self::PADRAO_ITEM_CHECKLIST, $linha, $captura)) {
                continue;
            }

            if ($indiceAtual === $indice) {
                $novoEstado = ' ' === $captura[2] ? 'x' : ' ';
                $linhas[$numeroLinha] = (string) preg_replace(
                    self::PADRAO_ITEM_CHECKLIST,
                    '${1}'.$novoEstado.'${3}',
                    $linha,
                    1,
                );
                $encontrado = true;

                break;
            }

            ++$indiceAtual;
        }

        if (!$encontrado) {
            throw MensagemException::itemChecklistNaoEncontrado();
        }

        return implode("\n", $linhas);
    }
}
