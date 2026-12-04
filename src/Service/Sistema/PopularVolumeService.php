<?php

declare(strict_types=1);

namespace App\Service\Sistema;

use App\DataObject\Chat\CriarChatDTO;
use App\DataObject\Mensagem\CriarMensagemDTO;
use App\Entity\Chat;
use App\Entity\Mensagem;
use App\Enum\CorChat;
use App\Repository\ChatRepository;
use App\Repository\UsuarioRepository;

final readonly class PopularVolumeService
{
    private const PREFIXO_ORIGEM_CHAT = 'volume-chat-';
    private const PREFIXO_ORIGEM_MENSAGEM = 'volume-msg-';
    private const CHATS_POR_BLOCO = 10;
    private const EMOJIS = ['📌', '💡', '📚', '🛒', '✈️', '🏋️', '🎵', '🧪'];
    private const FRASES = [
        'Revisar a proposta antes da reunião de #planejamento.',
        "- [ ] Comprar café\n- [x] Pagar a conta de luz\n- [ ] Ligar para o banco",
        'Ideia: **atalho** para abrir o último chat em janela flutuante. #ideias',
        'Link útil: [documentação](https://symfony.com/doc) sobre rate limiting.',
        'Lembrete de estudo: revisar índices compostos e paginação por cursor. #estudos',
    ];

    public function __construct(
        private UsuarioRepository $usuarioRepository,
        private ChatRepository $chatRepository,
    ) {
    }

    /**
     * @param callable(int): void $aoAvancar recebe quantos chats já foram criados
     */
    public function executar(string $username, int $totalChats, int $mensagensPorChat, callable $aoAvancar): int
    {
        $cores = CorChat::cases();
        $criados = 0;

        for ($inicio = 0; $inicio < $totalChats; $inicio += self::CHATS_POR_BLOCO) {
            $dono = $this->usuarioRepository->buscarPorUsername($username)
                ?? throw new \RuntimeException(sprintf('Usuário "%s" não encontrado.', $username));

            $fim = min($inicio + self::CHATS_POR_BLOCO, $totalChats);

            for ($indiceChat = $inicio; $indiceChat < $fim; ++$indiceChat) {
                $idOrigemChat = self::PREFIXO_ORIGEM_CHAT.$indiceChat;

                if ($this->chatRepository->existePorDonoEIdOrigem($dono, $idOrigemChat)) {
                    continue;
                }

                $chat = Chat::fromDTO(
                    CriarChatDTO::criar(
                        titulo: sprintf('Chat de volume %04d', $indiceChat + 1),
                        cor: $cores[$indiceChat % count($cores)],
                        emoji: self::EMOJIS[$indiceChat % count(self::EMOJIS)],
                        idOrigem: $idOrigemChat,
                    ),
                    $dono,
                );

                for ($indiceMensagem = 0; $indiceMensagem < $mensagensPorChat; ++$indiceMensagem) {
                    $chat->adicionarMensagem(Mensagem::fromDTO(
                        CriarMensagemDTO::criar(
                            conteudo: self::FRASES[($indiceChat + $indiceMensagem) % count(self::FRASES)],
                            idOrigem: self::PREFIXO_ORIGEM_MENSAGEM.$indiceChat.'-'.$indiceMensagem,
                        ),
                        $chat,
                    ));
                }

                $this->chatRepository->salvar($chat, flush: false);
                ++$criados;
            }

            $this->chatRepository->flush();
            $this->chatRepository->liberarMemoria();
            $aoAvancar($fim);
        }

        return $criados;
    }
}
