<?php

declare(strict_types=1);

namespace App\Service\Etiqueta;

use App\DataObject\Etiqueta\CriarEtiquetaDTO;
use App\Domain\Etiqueta\ExtrairEtiquetasDomainService;
use App\Entity\Etiqueta;
use App\Entity\Mensagem;
use App\Entity\Usuario;
use App\Repository\EtiquetaRepository;

final readonly class SincronizarEtiquetasMensagemService
{
    public function __construct(
        private ExtrairEtiquetasDomainService $extrairEtiquetas,
        private EtiquetaRepository $etiquetaRepository,
    ) {
    }

    /**
     * @param array<string, Etiqueta> $cachePorNome
     */
    public function executar(Usuario $dono, Mensagem $mensagem, array &$cachePorNome = []): void
    {
        $nomes = $this->extrairEtiquetas->executar($mensagem->conteudo());

        if ([] === $nomes) {
            $mensagem->sincronizarEtiquetas([]);

            return;
        }

        $faltantes = [];
        foreach ($nomes as $nome) {
            if (!isset($cachePorNome[$nome])) {
                $faltantes[] = $nome;
            }
        }

        if ([] !== $faltantes) {
            $existentes = $this->etiquetaRepository->buscarPorDonoENomes($dono, $faltantes);
            foreach ($existentes as $etiqueta) {
                $cachePorNome[$etiqueta->nome()] = $etiqueta;
            }
        }

        $finais = [];
        foreach ($nomes as $nome) {
            if (isset($cachePorNome[$nome])) {
                $finais[] = $cachePorNome[$nome];
                continue;
            }

            $nova = Etiqueta::fromDTO(CriarEtiquetaDTO::criar($nome), $dono);
            $this->etiquetaRepository->salvar($nova, flush: false);
            $cachePorNome[$nome] = $nova;
            $finais[] = $nova;
        }

        $mensagem->sincronizarEtiquetas($finais);
    }
}
