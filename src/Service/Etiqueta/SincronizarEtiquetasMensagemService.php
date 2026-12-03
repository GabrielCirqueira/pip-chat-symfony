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

    public function executar(Usuario $dono, Mensagem $mensagem): void
    {
        $nomes = $this->extrairEtiquetas->executar($mensagem->conteudo());

        if ([] === $nomes) {
            $mensagem->sincronizarEtiquetas([]);

            return;
        }

        $existentes = $this->etiquetaRepository->buscarPorDonoENomes($dono, $nomes);
        $porNome = [];

        foreach ($existentes as $etiqueta) {
            $porNome[$etiqueta->nome()] = $etiqueta;
        }

        $finais = [];
        foreach ($nomes as $nome) {
            if (isset($porNome[$nome])) {
                $finais[] = $porNome[$nome];
                continue;
            }

            $nova = Etiqueta::fromDTO(CriarEtiquetaDTO::criar($nome), $dono);
            $this->etiquetaRepository->salvar($nova, flush: false);
            $porNome[$nome] = $nova;
            $finais[] = $nova;
        }

        $mensagem->sincronizarEtiquetas($finais);
    }
}
