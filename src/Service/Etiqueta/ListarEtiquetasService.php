<?php

declare(strict_types=1);

namespace App\Service\Etiqueta;

use App\DataObject\Etiqueta\ResumoEtiquetaDTO;
use App\Entity\Usuario;
use App\Repository\EtiquetaRepository;

final readonly class ListarEtiquetasService
{
    public function __construct(
        private EtiquetaRepository $etiquetaRepository,
    ) {
    }

    /**
     * @return list<ResumoEtiquetaDTO>
     */
    public function executar(Usuario $dono): array
    {
        $linhas = $this->etiquetaRepository->listarComContagemPorDono($dono);
        $resumos = [];

        foreach ($linhas as $linha) {
            $resumos[] = ResumoEtiquetaDTO::criar(
                etiqueta: $linha['etiqueta'],
                totalMensagens: $linha['totalMensagens'],
            );
        }

        return $resumos;
    }
}
