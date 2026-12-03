<?php

declare(strict_types=1);

namespace App\Domain\Etiqueta;

final readonly class ExtrairEtiquetasDomainService
{
    private const PADRAO_BLOCO_CODIGO = '/(```|~~~)[\s\S]*?\1/';
    private const PADRAO_CODIGO_INLINE = '/`[^`\n]+`/';
    private const PADRAO_URL = '/https?:\/\/\S+/i';
    private const PADRAO_ETIQUETA = '/(?:^|\s)#([\p{L}][\p{L}\p{N}_-]{0,49})/u';

    /**
     * @return list<string>
     */
    public function executar(string $conteudo): array
    {
        $textoLimpo = (string) preg_replace(self::PADRAO_BLOCO_CODIGO, ' ', $conteudo);
        $textoLimpo = (string) preg_replace(self::PADRAO_CODIGO_INLINE, ' ', $textoLimpo);
        $textoLimpo = (string) preg_replace(self::PADRAO_URL, ' ', $textoLimpo);

        if (0 === preg_match_all(self::PADRAO_ETIQUETA, $textoLimpo, $capturas)) {
            return [];
        }

        $unicas = [];
        foreach ($capturas[1] as $bruto) {
            $normalizado = mb_strtolower(trim($bruto), 'UTF-8');

            if ('' !== $normalizado && !isset($unicas[$normalizado])) {
                $unicas[$normalizado] = true;
            }
        }

        return array_keys($unicas);
    }
}
