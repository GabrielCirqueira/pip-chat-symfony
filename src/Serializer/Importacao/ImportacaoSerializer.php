<?php

declare(strict_types=1);

namespace App\Serializer\Importacao;

use App\DataObject\Importacao\FalhaImportacaoDTO;
use App\DataObject\Importacao\ResultadoImportacaoDTO;

final readonly class ImportacaoSerializer
{
    /**
     * @return array<string, mixed>
     */
    public function serializar(ResultadoImportacaoDTO $resultado): array
    {
        return [
            'chatsCriados' => $resultado->chatsCriados(),
            'chatsExistentes' => $resultado->chatsExistentes(),
            'chatsIgnorados' => $resultado->chatsIgnorados(),
            'mensagensCriadas' => $resultado->mensagensCriadas(),
            'mensagensExistentes' => $resultado->mensagensExistentes(),
            'mensagensIgnoradas' => $resultado->mensagensIgnoradas(),
            'falhas' => array_map(
                fn (FalhaImportacaoDTO $falha): array => [
                    'tipo' => $falha->tipo(),
                    'indice' => $falha->indice(),
                    'identificador' => $falha->identificador(),
                    'motivo' => $falha->motivo(),
                ],
                $resultado->falhas(),
            ),
        ];
    }
}
