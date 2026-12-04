<?php

declare(strict_types=1);

namespace App\Domain\Busca;

final readonly class ExtrairTrechoDomainService
{
    private const TAMANHO_TRECHO = 160;
    private const MARGEM_ANTES_DO_ALVO = 40;
    private const RETICULAS = '…';
    private const QUEBRA_DE_LINHA = '/\s+/u';
    private const ESPACO = ' ';
    private const SEPARADOR_CONSULTA = '/\s+/u';

    public function executar(string $texto, string $consulta): string
    {
        $textoLimpo = (string) preg_replace(self::QUEBRA_DE_LINHA, self::ESPACO, trim($texto));
        $posicao = $this->localizar($textoLimpo, $consulta);

        if (null === $posicao) {
            return $this->cortar($textoLimpo, 0);
        }

        return $this->cortar($textoLimpo, max(0, $posicao - self::MARGEM_ANTES_DO_ALVO));
    }

    private function localizar(string $texto, string $consulta): ?int
    {
        $termos = preg_split(self::SEPARADOR_CONSULTA, trim($consulta)) ?: [];

        foreach ($termos as $termo) {
            if ('' === $termo) {
                continue;
            }

            $posicao = mb_stripos($texto, $termo, 0, 'UTF-8');

            if (false !== $posicao) {
                return $posicao;
            }
        }

        return null;
    }

    private function cortar(string $texto, int $inicio): string
    {
        $tamanho = mb_strlen($texto, 'UTF-8');
        $trecho = mb_substr($texto, $inicio, self::TAMANHO_TRECHO, 'UTF-8');
        $prefixo = $inicio > 0 ? self::RETICULAS : '';
        $sufixo = $inicio + self::TAMANHO_TRECHO < $tamanho ? self::RETICULAS : '';

        return $prefixo.$trecho.$sufixo;
    }
}
