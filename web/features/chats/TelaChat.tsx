import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { useSEO } from '@/shared/hooks'
import {
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Heading,
  Skeleton,
  Text,
  VStack,
} from '@chakra-ui/react'
import axios from 'axios'
import { AlertCircle, ArrowLeft, MessageSquareOff, RotateCw } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link as RouterLink, useParams, useSearchParams } from 'react-router-dom'
import { CabecalhoChat } from './components/CabecalhoChat'
import { ComposerMensagem } from './components/ComposerMensagem'
import { FormularioChatModal } from './components/FormularioChatModal'
import { ListaMensagens } from './components/ListaMensagens'
import { useChat, useEditarMensagem, useExcluirMensagemComDesfazer, useMensagens } from './hooks'
import type { Mensagem } from './types'

export function Component() {
  const { uuid } = useParams<{ uuid: string }>()
  const [searchParams] = useSearchParams()
  const [editandoChat, setEditandoChat] = useState(false)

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

  const editarMensagem = useEditarMensagem(chat?.uuid ?? '')
  const { excluir: excluirMensagemComDesfazer } = useExcluirMensagemComDesfazer(chat?.uuid ?? '')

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
        <VStack gap="4" textAlign="center" maxW="sm">
          <Center boxSize="12" rounded="xl" bg="red.subtle" color="red.fg">
            <AlertCircle size={24} />
          </Center>
          <VStack gap="1">
            <Heading as="h1" size="md">
              Não foi possível abrir o chat
            </Heading>
            <Text fontSize="sm" color="fg.muted">
              Verifique sua conexão e tente novamente.
            </Text>
          </VStack>
          <Button type="button" size="sm" variant="outline" onClick={() => recarregarChat()}>
            <RotateCw size={14} />
            Tentar novamente
          </Button>
        </VStack>
      </Center>
    )
  }

  return (
    <Flex direction="column" h="calc(100vh - 3.5rem)" bg="bg">
      <CabecalhoChat chat={chat} aoEditar={() => setEditandoChat(true)} />

      <ErrorBoundary>
        {erroMensagens ? (
          <Center flex="1" px="6" py="12">
            <VStack gap="3" textAlign="center" maxW="sm">
              <Box color="red.fg">
                <AlertCircle size={24} />
              </Box>
              <Text fontWeight="semibold">Não foi possível carregar as mensagens</Text>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => recarregarMensagens()}
              >
                <RotateCw size={14} />
                Tentar novamente
              </Button>
            </VStack>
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
          />
        )}
      </ErrorBoundary>

      <ComposerMensagem
        key={chat.uuid}
        chatUuid={chat.uuid}
        corChat={chat.cor}
        arquivado={chat.arquivado}
      />

      <FormularioChatModal
        aberto={editandoChat}
        aoFechar={() => setEditandoChat(false)}
        chatParaEditar={chat}
      />
    </Flex>
  )
}
