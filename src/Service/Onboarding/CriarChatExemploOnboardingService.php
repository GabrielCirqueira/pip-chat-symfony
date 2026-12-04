<?php

declare(strict_types=1);

namespace App\Service\Onboarding;

use App\DataObject\Chat\CriarChatDTO;
use App\DataObject\Mensagem\CriarMensagemDTO;
use App\Entity\Chat;
use App\Entity\Mensagem;
use App\Entity\Usuario;
use App\Enum\CorChat;
use App\Repository\ChatRepository;
use App\Service\Etiqueta\SincronizarEtiquetasMensagemService;

final readonly class CriarChatExemploOnboardingService
{
    private const ID_ORIGEM_CHAT = 'onboarding-boas-vindas';
    private const PREFIXO_ORIGEM_MENSAGEM = 'onboarding-boas-vindas-';
    private const TITULO = 'Boas-vindas ao PipChat';
    private const EMOJI = '👋';
    private const COR = CorChat::Roxo;

    private const MENSAGENS = [
        "## Que bom ter você aqui!\n\nCada **chat** guarda as notas de um assunto. Dê uma cor e um emoji para achar tudo rápido.\n\n- Escreva com *markdown*: **negrito**, _itálico_, listas e [links](https://commonmark.org/help/)\n- Fixe as notas importantes com o alfinete\n- Use `Ctrl+K` para buscar em qualquer tela",
        "Primeiros passos #pipchat\n\n- [x] Criar minha conta\n- [ ] Escrever minha primeira nota\n- [ ] Abrir este chat em janela flutuante (Picture-in-Picture)\n- [ ] Trazer meu histórico do PipChat antigo",
        'Dica: digite `#` seguido de uma palavra, como #ideias, para criar etiquetas e encontrá-las depois na busca.',
    ];

    private const INDICE_MENSAGEM_FIXADA = 0;

    public function __construct(
        private ChatRepository $chatRepository,
        private SincronizarEtiquetasMensagemService $sincronizarEtiquetas,
    ) {
    }

    public function executar(Usuario $dono): Chat
    {
        $existente = $this->chatRepository->buscarPorDonoEIdOrigem($dono, self::ID_ORIGEM_CHAT);

        if (null !== $existente) {
            return $existente;
        }

        $chat = Chat::fromDTO(
            CriarChatDTO::criar(
                titulo: self::TITULO,
                cor: self::COR,
                emoji: self::EMOJI,
                idOrigem: self::ID_ORIGEM_CHAT,
            ),
            $dono,
        );

        $cacheEtiquetas = [];

        foreach (self::MENSAGENS as $indice => $conteudo) {
            $mensagem = Mensagem::fromDTO(
                CriarMensagemDTO::criar(
                    conteudo: $conteudo,
                    idOrigem: self::PREFIXO_ORIGEM_MENSAGEM.($indice + 1),
                ),
                $chat,
            );

            if (self::INDICE_MENSAGEM_FIXADA === $indice) {
                $mensagem->alternarFixacao();
            }

            $this->sincronizarEtiquetas->executar($dono, $mensagem, $cacheEtiquetas);
            $chat->adicionarMensagem($mensagem);
        }

        $this->chatRepository->salvar($chat);

        return $chat;
    }
}
