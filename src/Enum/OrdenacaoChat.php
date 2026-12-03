<?php

declare(strict_types=1);

namespace App\Enum;

enum OrdenacaoChat: string
{
    case Atividade = 'atividade';
    case Criacao = 'criacao';
    case Alfabetica = 'alfabetica';
}
