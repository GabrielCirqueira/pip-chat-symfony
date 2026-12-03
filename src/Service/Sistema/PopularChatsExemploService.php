<?php

declare(strict_types=1);

namespace App\Service\Sistema;

use App\DataObject\Chat\CriarChatDTO;
use App\DataObject\Mensagem\CriarMensagemDTO;
use App\Entity\Chat;
use App\Entity\Mensagem;
use App\Entity\Usuario;
use App\Enum\CorChat;
use App\Repository\ChatRepository;

final readonly class PopularChatsExemploService
{
    private const PREFIXO_ORIGEM_CHAT = 'seed-chat-';
    private const PREFIXO_ORIGEM_MENSAGEM = 'seed-msg-';

    public function __construct(
        private ChatRepository $chatRepository,
    ) {
    }

    public function executar(Usuario $dono): int
    {
        $criados = 0;

        foreach ($this->definicoesExemplo() as $definicao) {
            $idOrigemChat = self::PREFIXO_ORIGEM_CHAT.$definicao['cor']->value;

            if ($this->chatRepository->existePorDonoEIdOrigem($dono, $idOrigemChat)) {
                continue;
            }

            $chat = Chat::fromDTO(
                CriarChatDTO::criar(
                    titulo: $definicao['titulo'],
                    cor: $definicao['cor'],
                    emoji: $definicao['emoji'],
                    idOrigem: $idOrigemChat,
                ),
                $dono,
            );

            if ($definicao['fixado']) {
                $chat->alternarFixacao();
            }

            foreach ($definicao['mensagens'] as $indice => $texto) {
                $mensagem = Mensagem::fromDTO(
                    CriarMensagemDTO::criar(
                        conteudo: $texto,
                        idOrigem: self::PREFIXO_ORIGEM_MENSAGEM.$definicao['cor']->value.'-'.($indice + 1),
                    ),
                    $chat,
                );

                if (0 === $indice && $definicao['fixarPrimeiraMensagem']) {
                    $mensagem->alternarFixacao();
                }

                $chat->adicionarMensagem($mensagem);
            }

            if ($definicao['arquivado']) {
                $chat->arquivar();
            }

            $this->chatRepository->salvar($chat, flush: false);
            ++$criados;
        }

        if ($criados > 0) {
            $this->chatRepository->flush();
        }

        return $criados;
    }

    /**
     * @return list<array{
     *     cor: CorChat,
     *     titulo: string,
     *     emoji: string,
     *     fixado: bool,
     *     arquivado: bool,
     *     fixarPrimeiraMensagem: bool,
     *     mensagens: list<string>
     * }>
     */
    private function definicoesExemplo(): array
    {
        return [
            [
                'cor' => CorChat::Roxo,
                'titulo' => 'Ideias do PipChat',
                'emoji' => '💡',
                'fixado' => true,
                'arquivado' => false,
                'fixarPrimeiraMensagem' => true,
                'mensagens' => [
                    'Manter cada assunto em um chat colorido com emoji facilita encontrar tudo de relance.',
                    'Testar busca por texto completo e exportação de notas no lote 2.',
                ],
            ],
            [
                'cor' => CorChat::Azul,
                'titulo' => 'Trabalho da semana',
                'emoji' => '💼',
                'fixado' => true,
                'arquivado' => false,
                'fixarPrimeiraMensagem' => false,
                'mensagens' => [
                    'Revisar entregas do sprint até quinta-feira.',
                    'Preparar apresentação de status para a equipe.',
                ],
            ],
            [
                'cor' => CorChat::Verde,
                'titulo' => 'Mercado e compras',
                'emoji' => '🛒',
                'fixado' => false,
                'arquivado' => false,
                'fixarPrimeiraMensagem' => false,
                'mensagens' => [
                    'Café em grãos, aveia, frutas da estação e azeite.',
                ],
            ],
            [
                'cor' => CorChat::Amarelo,
                'titulo' => 'Leituras e estudos',
                'emoji' => '📚',
                'fixado' => false,
                'arquivado' => false,
                'fixarPrimeiraMensagem' => false,
                'mensagens' => [
                    'Terminar capítulo sobre arquitetura hexagonal e Aggregate Roots.',
                    'Anotar exemplos de paginação por cursor.',
                ],
            ],
            [
                'cor' => CorChat::Laranja,
                'titulo' => 'Receitas rápidas',
                'emoji' => '🍳',
                'fixado' => false,
                'arquivado' => false,
                'fixarPrimeiraMensagem' => false,
                'mensagens' => [
                    'Panqueca de banana com aveia: 1 banana, 1 ovo e 2 colheres de aveia.',
                ],
            ],
            [
                'cor' => CorChat::Vermelho,
                'titulo' => 'Urgências e contas',
                'emoji' => '📌',
                'fixado' => false,
                'arquivado' => false,
                'fixarPrimeiraMensagem' => true,
                'mensagens' => [
                    'Renovar certificado e conferir faturas recorrentes no dia 10.',
                ],
            ],
            [
                'cor' => CorChat::Rosa,
                'titulo' => 'Viagem de férias',
                'emoji' => '✈️',
                'fixado' => false,
                'arquivado' => false,
                'fixarPrimeiraMensagem' => false,
                'mensagens' => [
                    'Roteiro de 5 dias: separar hospedagem, passeios e checklist de mala.',
                ],
            ],
            [
                'cor' => CorChat::Ardosia,
                'titulo' => 'Arquivo de projetos antigos',
                'emoji' => '🔒',
                'fixado' => false,
                'arquivado' => true,
                'fixarPrimeiraMensagem' => false,
                'mensagens' => [
                    'Referências de projetos finalizados no ano passado.',
                ],
            ],
        ];
    }
}

