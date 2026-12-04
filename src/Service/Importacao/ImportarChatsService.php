<?php

declare(strict_types=1);

namespace App\Service\Importacao;

use App\DataObject\Chat\CriarChatDTO;
use App\DataObject\Importacao\ChatImportacaoDTO;
use App\DataObject\Importacao\FalhaImportacaoDTO;
use App\DataObject\Importacao\ImportarLoteChatsDTO;
use App\DataObject\Importacao\MensagemImportacaoDTO;
use App\DataObject\Importacao\ResultadoImportacaoDTO;
use App\DataObject\Mensagem\CriarMensagemDTO;
use App\Domain\Importacao\InterpretarDataImportacaoDomainService;
use App\Entity\Chat;
use App\Entity\Etiqueta;
use App\Entity\Mensagem;
use App\Entity\Usuario;
use App\Enum\CorChat;
use App\Exception\Chat\ChatException;
use App\Exception\Etiqueta\EtiquetaException;
use App\Exception\Importacao\ImportacaoException;
use App\Exception\Mensagem\MensagemException;
use App\Repository\ChatRepository;
use App\Repository\MensagemRepository;
use App\Service\Etiqueta\SincronizarEtiquetasMensagemService;

final readonly class ImportarChatsService
{
    private const EMOJI_PADRAO = '💬';
    private const TIPO_CHAT = 'chat';
    private const TIPO_MENSAGEM = 'mensagem';

    public function __construct(
        private ChatRepository $chatRepository,
        private MensagemRepository $mensagemRepository,
        private SincronizarEtiquetasMensagemService $sincronizarEtiquetas,
        private InterpretarDataImportacaoDomainService $interpretarData,
    ) {
    }

    public function executar(Usuario $dono, ImportarLoteChatsDTO $dto): ResultadoImportacaoDTO
    {
        $idsOrigemChats = $this->extrairIdsOrigemChats($dto->chats());
        $chatsPorOrigem = $this->chatRepository->buscarPorDonoEIdsOrigem($dono, $idsOrigemChats);

        /** @var array<string, Etiqueta> $cacheEtiquetas */
        $cacheEtiquetas = [];
        /** @var array<string, array<string, true>> $mensagensPorChatOrigem */
        $mensagensPorChatOrigem = [];

        $cores = CorChat::cases();
        $indiceCor = $dto->indiceCorInicial();
        $precisaFlush = false;

        $chatsCriados = 0;
        $chatsExistentes = 0;
        $chatsIgnorados = 0;
        $mensagensCriadas = 0;
        $mensagensExistentes = 0;
        $mensagensIgnoradas = 0;

        /** @var list<FalhaImportacaoDTO> $falhas */
        $falhas = [];

        foreach ($dto->chats() as $indiceChat => $chatDto) {
            $idOrigemChat = $this->normalizarIdOrigem($chatDto->idOrigem());
            $identificadorChat = $this->resolverIdentificadorChat($chatDto, $indiceChat);

            try {
                $chatExistente = null !== $idOrigemChat ? ($chatsPorOrigem[$idOrigemChat] ?? null) : null;
                $chatNovo = null === $chatExistente;

                $criadoEmChat = null;
                $arquivadoEmChat = null;
                $ultimaAtividadeChat = null;

                if ($chatNovo) {
                    $criadoEmChat = $this->interpretarData->executar($chatDto->criadoEm(), 'criadoEm');
                    $arquivadoEmChat = $this->interpretarData->executar($chatDto->arquivadoEm(), 'arquivadoEm');
                    $ultimaAtividadeChat = $this->interpretarData->executar($chatDto->ultimaAtividadeEm(), 'ultimaAtividadeEm');

                    $cor = $this->resolverCor($chatDto->cor(), $cores, $indiceCor);
                    $emoji = $this->resolverEmoji($chatDto->emoji());

                    $chat = Chat::fromDTO(
                        CriarChatDTO::criar($chatDto->titulo(), $cor, $emoji, $idOrigemChat),
                        $dono,
                    );
                    $chat->aplicarMetadadosImportacao(
                        $chatDto->isFixado(),
                        $arquivadoEmChat,
                        $criadoEmChat,
                        $ultimaAtividadeChat,
                    );
                    if ($chatDto->isArquivado() && !$chat->isArquivado()) {
                        $chat->arquivar();
                    }

                    $this->chatRepository->salvar($chat, flush: false);
                    $precisaFlush = true;
                    ++$chatsCriados;

                    if (null !== $idOrigemChat) {
                        $chatsPorOrigem[$idOrigemChat] = $chat;
                        $mensagensPorChatOrigem[$idOrigemChat] = [];
                    }
                } else {
                    $chat = $chatExistente;
                    ++$chatsExistentes;
                }
            } catch (ChatException|ImportacaoException $erro) {
                ++$chatsIgnorados;
                $falhas[] = FalhaImportacaoDTO::criar(
                    self::TIPO_CHAT,
                    $indiceChat,
                    $identificadorChat,
                    $erro->getMessage(),
                );
                continue;
            }

            $idsExistentesMensagens = $this->carregarIdsMensagensExistentes(
                $chat,
                $chatNovo,
                $idOrigemChat,
                $chatDto->mensagens(),
                $mensagensPorChatOrigem,
            );

            $mensagensCriadasNoChat = 0;
            $ultimaDataMensagem = null;

            foreach ($chatDto->mensagens() as $indiceMensagem => $mensagemDto) {
                $idOrigemMensagem = $this->normalizarIdOrigem($mensagemDto->idOrigem());

                if (null !== $idOrigemMensagem && isset($idsExistentesMensagens[$idOrigemMensagem])) {
                    ++$mensagensExistentes;
                    continue;
                }

                try {
                    $criadoEmMensagem = $this->interpretarData->executar($mensagemDto->criadoEm(), 'criadoEm');
                    $editadaEmMensagem = $this->interpretarData->executar($mensagemDto->editadaEm(), 'editadaEm');

                    $mensagem = Mensagem::fromDTO(
                        CriarMensagemDTO::criar($mensagemDto->conteudo(), $idOrigemMensagem),
                        $chat,
                    );
                    $mensagem->aplicarMetadadosImportacao(
                        $mensagemDto->isFixada(),
                        $editadaEmMensagem,
                        $criadoEmMensagem,
                    );

                    $this->sincronizarEtiquetas->executar($dono, $mensagem, $cacheEtiquetas);
                    $chat->adicionarMensagem($mensagem);

                    if (null !== $idOrigemMensagem) {
                        $idsExistentesMensagens[$idOrigemMensagem] = true;
                    }

                    if (null !== $criadoEmMensagem && (null === $ultimaDataMensagem || $criadoEmMensagem > $ultimaDataMensagem)) {
                        $ultimaDataMensagem = $criadoEmMensagem;
                    }

                    ++$mensagensCriadas;
                    ++$mensagensCriadasNoChat;
                    $precisaFlush = true;
                } catch (MensagemException|EtiquetaException|ImportacaoException $erro) {
                    ++$mensagensIgnoradas;
                    $falhas[] = FalhaImportacaoDTO::criar(
                        self::TIPO_MENSAGEM,
                        $indiceMensagem,
                        $this->resolverIdentificadorMensagem($identificadorChat, $mensagemDto, $indiceMensagem),
                        $erro->getMessage(),
                    );
                }
            }

            if (null !== $idOrigemChat) {
                $mensagensPorChatOrigem[$idOrigemChat] = $idsExistentesMensagens;
            }

            if ($chatNovo && $mensagensCriadasNoChat > 0) {
                $ultimaAtividadeEfetiva = $ultimaAtividadeChat ?? $ultimaDataMensagem ?? $criadoEmChat;
                $chat->aplicarMetadadosImportacao(
                    $chatDto->isFixado(),
                    $chat->arquivadoEm(),
                    $criadoEmChat,
                    $ultimaAtividadeEfetiva,
                );
            } elseif (!$chatNovo && $mensagensCriadasNoChat > 0) {
                $this->chatRepository->salvar($chat, flush: false);
            }
        }

        if ($precisaFlush) {
            $this->chatRepository->flush();
        }

        return ResultadoImportacaoDTO::criar(
            $chatsCriados,
            $chatsExistentes,
            $chatsIgnorados,
            $mensagensCriadas,
            $mensagensExistentes,
            $mensagensIgnoradas,
            $falhas,
        );
    }

    /**
     * @param list<ChatImportacaoDTO> $chats
     *
     * @return list<string>
     */
    private function extrairIdsOrigemChats(array $chats): array
    {
        $ids = [];
        foreach ($chats as $chat) {
            $id = $this->normalizarIdOrigem($chat->idOrigem());
            if (null !== $id) {
                $ids[$id] = true;
            }
        }

        return array_keys($ids);
    }

    /**
     * @param list<MensagemImportacaoDTO>        $mensagens
     * @param array<string, array<string, true>> $mensagensPorChatOrigem
     *
     * @return array<string, true>
     */
    private function carregarIdsMensagensExistentes(
        Chat $chat,
        bool $chatNovo,
        ?string $idOrigemChat,
        array $mensagens,
        array $mensagensPorChatOrigem,
    ): array {
        $existentes = null !== $idOrigemChat ? ($mensagensPorChatOrigem[$idOrigemChat] ?? []) : [];

        if ($chatNovo) {
            return $existentes;
        }

        $idsParaBuscar = [];
        foreach ($mensagens as $mensagem) {
            $id = $this->normalizarIdOrigem($mensagem->idOrigem());
            if (null !== $id && !isset($existentes[$id])) {
                $idsParaBuscar[$id] = true;
            }
        }

        if ([] === $idsParaBuscar) {
            return $existentes;
        }

        $noBanco = $this->mensagemRepository->buscarIdsOrigemExistentesPorChat($chat, array_keys($idsParaBuscar));

        return $existentes + $noBanco;
    }

    /**
     * @param list<CorChat> $cores
     */
    private function resolverCor(?string $corBruta, array $cores, int &$indiceCor): CorChat
    {
        if (null !== $corBruta) {
            $limpa = mb_strtolower(trim($corBruta));
            $cor = CorChat::tryFrom($limpa);
            if (null !== $cor) {
                return $cor;
            }
        }

        $selecionada = $cores[$indiceCor % count($cores)];
        ++$indiceCor;

        return $selecionada;
    }

    private function resolverEmoji(?string $emojiBruto): string
    {
        if (null === $emojiBruto) {
            return self::EMOJI_PADRAO;
        }

        $limpo = trim($emojiBruto);

        return '' !== $limpo ? $limpo : self::EMOJI_PADRAO;
    }

    private function normalizarIdOrigem(?string $idOrigem): ?string
    {
        if (null === $idOrigem) {
            return null;
        }

        $limpo = trim($idOrigem);

        return '' !== $limpo ? $limpo : null;
    }

    private function resolverIdentificadorChat(ChatImportacaoDTO $chatDto, int $indice): string
    {
        $titulo = trim($chatDto->titulo());
        if ('' !== $titulo) {
            return $titulo;
        }

        $idOrigem = $this->normalizarIdOrigem($chatDto->idOrigem());
        if (null !== $idOrigem) {
            return $idOrigem;
        }

        return sprintf('Chat #%d', $indice + 1);
    }

    private function resolverIdentificadorMensagem(string $identificadorChat, MensagemImportacaoDTO $mensagemDto, int $indice): string
    {
        $idOrigem = $this->normalizarIdOrigem($mensagemDto->idOrigem());
        if (null !== $idOrigem) {
            return sprintf('%s · %s', $identificadorChat, $idOrigem);
        }

        return sprintf('%s · Mensagem #%d', $identificadorChat, $indice + 1);
    }
}
