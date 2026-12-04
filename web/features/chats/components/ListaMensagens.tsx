import { useRolagemHistorico } from '@/shared/hooks'
import {
  Box,
  Button,
  Center,
  HStack,
  Skeleton,
  SkeletonText,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import { ArrowDown, MessageSquareDashed } from 'lucide-react'
import { Fragment } from 'react'
import type { CorChat, Mensagem } from '../types'
import { chaveDiaMensagem, formatarRotuloDia } from '../utils'
import { ItemMensagem } from './ItemMensagem'

interface ListaMensagensProps {
  chatUuid: string
  corChat: CorChat
  mensagens: Mensagem[]
  carregandoInicial: boolean
  carregandoMais: boolean
  temMais: boolean
  aoCarregarMais: () => void
  mensagemAlvoUuid: string | null
  aoEditarMensagem?: (mensagemUuid: string, conteudo: string) => void
  aoExcluirMensagem?: (mensagem: Mensagem) => void
  aoAlternarFixacaoMensagem?: (mensagemUuid: string) => void
  aoAlternarChecklistMensagem?: (mensagemUuid: string, indice: number) => void
  aoMoverMensagem?: (mensagem: Mensagem) => void
  aoAbrirPictureInPicture?: (mensagem: Mensagem) => void
}

const ESQUELETOS_MENSAGENS = [1, 2, 3, 4, 5]

export function ListaMensagens({
  chatUuid,
  corChat,
  mensagens,
  carregandoInicial,
  carregandoMais,
  temMais,
  aoCarregarMais,
  mensagemAlvoUuid,
  aoEditarMensagem,
  aoExcluirMensagem,
  aoAlternarFixacaoMensagem,
  aoAlternarChecklistMensagem,
  aoMoverMensagem,
  aoAbrirPictureInPicture,
}: ListaMensagensProps) {
  const primeiroItemUuid = mensagens[0]?.uuid
  const ultimoItemUuid = mensagens[mensagens.length - 1]?.uuid

  const { containerRef, aoRolar, rolarParaFim, carregarAntigasComAncora, mensagemDestacada } =
    useRolagemHistorico({
      chaveConversa: chatUuid,
      quantidadeItens: mensagens.length,
      primeiroItemUuid,
      ultimoItemUuid,
      mensagemAlvoUuid,
      temMais,
      carregandoMais,
      aoCarregarMais,
    })

  if (carregandoInicial) {
    return (
      <Box flex="1" overflowY="auto" px={{ base: '4', md: '6' }} py="6">
        <VStack align="stretch" gap="3" maxW="4xl" mx="auto">
          {ESQUELETOS_MENSAGENS.map((item) => (
            <Box
              key={item}
              p="4"
              rounded="2xl"
              borderWidth="1px"
              borderColor="border.muted"
              bg="bg.panel"
            >
              <SkeletonText noOfLines={item % 2 === 0 ? 3 : 2} gap="2" />
              <HStack justify="flex-end" mt="3">
                <Skeleton h="3" w="12" rounded="md" />
              </HStack>
            </Box>
          ))}
        </VStack>
      </Box>
    )
  }

  if (mensagens.length === 0) {
    return (
      <Center flex="1" px="6" py="12">
        <VStack gap="3" textAlign="center" maxW="sm">
          <Center boxSize="12" rounded="2xl" bg="bg.subtle" color="fg.muted">
            <MessageSquareDashed size={24} />
          </Center>
          <VStack gap="1">
            <Text fontWeight="semibold" fontSize="md">
              Nenhuma nota por aqui ainda
            </Text>
            <Text fontSize="sm" color="fg.muted">
              Suas anotações aparecerão em ordem cronológica neste chat.
            </Text>
          </VStack>
        </VStack>
      </Center>
    )
  }

  return (
    <Box position="relative" flex="1" minH="0">
      <Box
        ref={containerRef}
        onScroll={aoRolar}
        h="full"
        overflowY="auto"
        px={{ base: '4', md: '6' }}
        py="5"
      >
        <VStack align="stretch" gap="3" maxW="4xl" mx="auto">
          {carregandoMais && (
            <Center py="2">
              <HStack gap="2" color="fg.muted" fontSize="xs">
                <Spinner size="xs" />
                <Text as="span">Carregando mensagens anteriores...</Text>
              </HStack>
            </Center>
          )}

          {!carregandoMais && temMais && (
            <Center py="1">
              <Button
                type="button"
                size="xs"
                variant="ghost"
                color="fg.muted"
                onClick={carregarAntigasComAncora}
              >
                Carregar mensagens anteriores
              </Button>
            </Center>
          )}

          {!temMais && (
            <Center py="2">
              <Text fontSize="xs" color="fg.subtle">
                Início do chat
              </Text>
            </Center>
          )}

          {mensagens.map((mensagem, indice) => {
            const anterior = indice > 0 ? mensagens[indice - 1] : null
            const mudouDia =
              !anterior ||
              chaveDiaMensagem(anterior.criadoEm) !== chaveDiaMensagem(mensagem.criadoEm)

            return (
              <Fragment key={mensagem.uuid}>
                {mudouDia && (
                  <Center py="2">
                    <Box
                      px="3"
                      py="1"
                      rounded="full"
                      bg="bg.subtle"
                      borderWidth="1px"
                      borderColor="border.muted"
                    >
                      <Text fontSize="xs" fontWeight="medium" color="fg.muted">
                        {formatarRotuloDia(mensagem.criadoEm)}
                      </Text>
                    </Box>
                  </Center>
                )}

                <ItemMensagem
                  mensagem={mensagem}
                  corChat={corChat}
                  destacada={mensagemDestacada === mensagem.uuid}
                  aoEditar={aoEditarMensagem}
                  aoExcluir={aoExcluirMensagem}
                  aoAlternarFixacao={aoAlternarFixacaoMensagem}
                  aoAlternarChecklist={aoAlternarChecklistMensagem}
                  aoMover={aoMoverMensagem}
                  aoAbrirPictureInPicture={aoAbrirPictureInPicture}
                />
              </Fragment>
            )
          })}
        </VStack>
      </Box>

      {mensagemDestacada && (
        <Button
          type="button"
          size="xs"
          variant="subtle"
          colorPalette="brand"
          position="absolute"
          bottom="4"
          right={{ base: '4', md: '8' }}
          shadow="sm"
          onClick={() => rolarParaFim(true)}
        >
          <ArrowDown size={13} />
          Ir para o fim
        </Button>
      )}
    </Box>
  )
}
