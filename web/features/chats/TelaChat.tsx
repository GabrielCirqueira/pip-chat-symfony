import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { EstadoErroRede } from '@/shared/components/estado'
import { usePictureInPicture, useSEO } from '@/shared/hooks'
import {
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Heading,
  Skeleton,
  SkeletonText,
  Text,
  VStack,
} from '@chakra-ui/react'
import axios from 'axios'
import { ArrowLeft, MessageSquareOff } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link as RouterLink, useParams, useSearchParams } from 'react-router-dom'
import { BlocoMensagensFixadas } from './components/BlocoMensagensFixadas'
import { CabecalhoChat } from './components/CabecalhoChat'
import { ComposerMensagem } from './components/ComposerMensagem'
import { DialogoMoverMensagem } from './components/DialogoMoverMensagem'
import { FormularioChatModal } from './components/FormularioChatModal'
import { JanelaChat } from './components/JanelaChat'
import { ListaMensagens } from './components/ListaMensagens'
import {
  useAlternarArquivamentoChat,
  useAlternarChecklistMensagem,
  useAlternarFixacaoChat,
  useAlternarFixacaoMensagem,
  useChat,
  useEditarMensagem,
  useExcluirMensagemComDesfazer,
  useMensagens,
  useMoverMensagem,
} from './hooks'
import type { Mensagem } from './types'

const ESQUELETOS_CARGA_CHAT = [1, 2, 3, 4]

export function Component() {
  const { uuid } = useParams<{ uuid: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const [editandoChat, setEditandoChat] = useState(false)
  const [mensagemParaMover, setMensagemParaMover] = useState<Mensagem | null>(null)

  const mensagemAlvoUuid = searchParams.get('mensagem')

  const {
    data: chat,
    isLoading: carregandoChat,
    isError: erroChat,
    error: detalheErroChat,
    refetch: recarregarChat,
  } = useChat(uuid)

  const {
    data: paginasMensagens,
    isLoading: carregandoMensagens,
    isError: erroMensagens,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch: recarregarMensagens,
  } = useMensagens(chat?.uuid)

  const alternarFixacaoChat = useAlternarFixacaoChat()
  const alternarArquivamentoChat = useAlternarArquivamentoChat()
  const editarMensagem = useEditarMensagem(chat?.uuid ?? '')
  const alternarFixacaoMensagem = useAlternarFixacaoMensagem(chat?.uuid ?? '')
  const alternarChecklistMensagem = useAlternarChecklistMensagem(chat?.uuid ?? '')
  const { excluir: excluirMensagemComDesfazer } = useExcluirMensagemComDesfazer(chat?.uuid ?? '')
  const moverMensagem = useMoverMensagem(chat?.uuid ?? '')
  const pictureInPicture = usePictureInPicture()

  useSEO({
    title: chat ? `${chat.titulo} — PipChat` : 'Chat — PipChat',
    description: 'Conversa e anotações no PipChat.',
    keywords: 'pipchat, chat, mensagens',
    noindex: true,
  })

  const mensagensOrdenadas = useMemo(() => {
    const paginas = paginasMensagens?.pages ?? []
    const achatadas = paginas.flatMap((pagina) => pagina.itens)
    const vistos = new Set<string>()
    const unicas: Mensagem[] = []

    for (let i = achatadas.length - 1; i >= 0; i -= 1) {
      const item = achatadas[i]
      if (item && !vistos.has(item.uuid)) {
        vistos.add(item.uuid)
        unicas.push(item)
      }
    }

    return unicas
  }, [paginasMensagens])

  const mensagensFixadas = useMemo(
    () => mensagensOrdenadas.filter((mensagem) => mensagem.fixada),
    [mensagensOrdenadas]
  )

  const carregarMaisMensagens = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  const aoEditarMensagem = useCallback(
    (mensagemUuid: string, conteudo: string) => {
      editarMensagem.mutate({ mensagemUuid, conteudo })
    },
    [editarMensagem]
  )

  const aoAlternarFixacaoMensagem = useCallback(
    (mensagemUuid: string) => {
      alternarFixacaoMensagem.mutate(mensagemUuid)
    },
    [alternarFixacaoMensagem]
  )

  const aoAlternarChecklistMensagem = useCallback(
    (mensagemUuid: string, indice: number) => {
      alternarChecklistMensagem.mutate({ mensagemUuid, indice })
    },
    [alternarChecklistMensagem]
  )

  const aoIrParaMensagemFixada = useCallback(
    (mensagemUuid: string) => {
      setSearchParams({ mensagem: mensagemUuid }, { replace: true })
    },
    [setSearchParams]
  )

  const aoMoverMensagem = useCallback((mensagem: Mensagem) => {
    setMensagemParaMover(mensagem)
  }, [])

  const aoSelecionarChatDestino = useCallback(
    (chatUuidDestino: string) => {
      if (!mensagemParaMover) return

      moverMensagem.mutate(
        { mensagemUuid: mensagemParaMover.uuid, chatUuidDestino },
        { onSuccess: () => setMensagemParaMover(null) }
      )
    },
    [mensagemParaMover, moverMensagem]
  )

  const naoEncontrado =
    erroChat && axios.isAxiosError(detalheErroChat) && detalheErroChat.response?.status === 404

  if (carregandoChat) {
    return (
      <Flex direction="column" h="calc(100vh - 3.5rem)">
        <Box px={{ base: '4', md: '6' }} py="3.5" borderBottomWidth="1px" borderColor="border">
          <HStack gap="3" maxW="4xl" mx="auto">
            <Skeleton boxSize="10" rounded="xl" />
            <VStack align="start" gap="1.5" flex="1">
              <Skeleton h="5" w="48" rounded="md" />
              <Skeleton h="3" w="20" rounded="md" />
            </VStack>
          </HStack>
        </Box>
        <Box flex="1" px={{ base: '4', md: '6' }} py="6">
          <VStack align="stretch" gap="3" maxW="4xl" mx="auto">
            {ESQUELETOS_CARGA_CHAT.map((item) => (
              <Box
                key={item}
                p="4"
                rounded="2xl"
                borderWidth="1px"
                borderColor="border.muted"
                bg="bg.panel"
              >
                <SkeletonText noOfLines={2} gap="2" />
              </Box>
            ))}
          </VStack>
        </Box>
      </Flex>
    )
  }

  if (naoEncontrado || !uuid) {
    return (
      <Center flex="1" px="6" py="16">
        <VStack gap="4" textAlign="center" maxW="sm">
          <Center boxSize="14" rounded="2xl" bg="bg.subtle" color="fg.muted">
            <MessageSquareOff size={28} />
          </Center>
          <VStack gap="1">
            <Heading as="h1" size="lg" fontFamily="heading">
              Chat não encontrado
            </Heading>
            <Text fontSize="sm" color="fg.muted">
              Este chat não existe ou pertence a outra conta.
            </Text>
          </VStack>
          <Button asChild colorPalette="brand" size="sm">
            <RouterLink to="/app">
              <ArrowLeft size={15} />
              Voltar para o início
            </RouterLink>
          </Button>
        </VStack>
      </Center>
    )
  }

  if (erroChat || !chat) {
    return (
      <Center flex="1" px="6" py="16">
        <EstadoErroRede
          titulo="Não foi possível abrir o chat"
          aoTentarNovamente={() => recarregarChat()}
        />
      </Center>
    )
  }

  return (
    <Flex direction="column" h="calc(100vh - 3.5rem)" bg="bg">
      <CabecalhoChat
        chat={chat}
        aoEditar={() => setEditandoChat(true)}
        aoAlternarFixacao={() => alternarFixacaoChat.mutate(chat.uuid)}
        aoAlternarArquivamento={() => alternarArquivamentoChat.mutate(chat.uuid)}
        aoAbrirPictureInPicture={
          pictureInPicture.suportado ? () => void pictureInPicture.abrir() : undefined
        }
      />

      <BlocoMensagensFixadas
        corChat={chat.cor}
        mensagens={mensagensFixadas}
        aoIrParaMensagem={aoIrParaMensagemFixada}
        aoDesafixar={aoAlternarFixacaoMensagem}
      />

      <ErrorBoundary>
        {erroMensagens ? (
          <Center flex="1" px="6" py="12">
            <EstadoErroRede
              titulo="Não foi possível carregar as mensagens"
              aoTentarNovamente={() => recarregarMensagens()}
            />
          </Center>
        ) : (
          <ListaMensagens
            chatUuid={chat.uuid}
            corChat={chat.cor}
            mensagens={mensagensOrdenadas}
            carregandoInicial={carregandoMensagens}
            carregandoMais={isFetchingNextPage}
            temMais={Boolean(hasNextPage)}
            aoCarregarMais={carregarMaisMensagens}
            mensagemAlvoUuid={mensagemAlvoUuid}
            aoEditarMensagem={aoEditarMensagem}
            aoExcluirMensagem={excluirMensagemComDesfazer}
            aoAlternarFixacaoMensagem={aoAlternarFixacaoMensagem}
            aoAlternarChecklistMensagem={aoAlternarChecklistMensagem}
            aoMoverMensagem={aoMoverMensagem}
          />
        )}
      </ErrorBoundary>

      <ComposerMensagem
        key={chat.uuid}
        chatUuid={chat.uuid}
        corChat={chat.cor}
        arquivado={chat.arquivado}
        aoRestaurar={() => alternarArquivamentoChat.mutate(chat.uuid)}
      />

      <FormularioChatModal
        aberto={editandoChat}
        aoFechar={() => setEditandoChat(false)}
        chatParaEditar={chat}
      />

      {mensagemParaMover && (
        <DialogoMoverMensagem
          chatAtualUuid={chat.uuid}
          movendo={moverMensagem.isPending}
          aoFechar={() => setMensagemParaMover(null)}
          aoSelecionarDestino={aoSelecionarChatDestino}
        />
      )}

      <JanelaChat
        janela={pictureInPicture.janela}
        chat={chat}
        mensagens={mensagensOrdenadas}
        aoFechar={pictureInPicture.fechar}
      />
    </Flex>
  )
}
