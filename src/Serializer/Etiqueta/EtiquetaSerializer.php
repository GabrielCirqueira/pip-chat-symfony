<?php

declare(strict_types=1);

namespace App\Serializer\Etiqueta;

use App\DataObject\Etiqueta\ResumoEtiquetaDTO;

final class EtiquetaSerializer
{
    /**
     * @return array<string, mixed>
     */
    public function serializarResumo(ResumoEtiquetaDTO $resumo): array
    {
        $etiqueta = $resumo->etiqueta();

        return [
            'uuid' => (string) $etiqueta->uuid(),
            'nome' => $etiqueta->nome(),
            'totalMensagens' => $resumo->totalMensagens(),
            'criadoEm' => $etiqueta->criadoEm()->format(\DateTimeInterface::ATOM),
        ];
    }

    /**
     * @param list<ResumoEtiquetaDTO> $resumos
     *
     * @return list<array<string, mixed>>
     */
    public function serializarLista(array $resumos): array
    {
        return array_map($this->serializarResumo(...), $resumos);
    }
}
