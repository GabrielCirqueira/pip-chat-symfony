import { AppContainer } from '@/layouts'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { useSEO } from '@/shared/hooks'
import {
  Box,
  Button,
  Container,
  Flex,
  HStack,
  Heading,
  SimpleGrid,
  Text,
  VStack,
} from '@chakra-ui/react'
import { AlertCircle, Clock, Pin, Plus, RotateCw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AtalhoUltimoChat } from './components/AtalhoUltimoChat'
import { CartaoChat } from './components/CartaoChat'
import { EsqueletoGradeChats } from './components/EsqueletoGradeChats'
import { EstadoVazioChats } from './components/EstadoVazioChats'
import { FormularioChatModal } from './components/FormularioChatModal'
import { useChats } from './hooks'
import type { Chat } from './types'
import { formatarContagemNotas, isDentroDosUltimosSeteDias } from './utils'

const FILTROS_INICIO = {
  ordenacao: 'atividade' as const,
  porPagina: 100,
}

export function Component() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [chatParaEditar, setChatParaEditar] = useState<Chat | null>(null)
  const { data: resposta, isLoading, isError, refetch } = useChats(FILTROS_INICIO)

  const modalCriacaoAberto = searchParams.get('nova') === '1'
  const modalAberto = modalCriacaoAberto || Boolean(chatParaEditar)

  useSEO({
    title: 'Início — PipChat',
    description: 'Seus chats e anotações rápidas no PipChat.',
    keywords: 'pipchat, notas, chats',
    noindex: true,
  })

  const chats = resposta?.data ?? []

  const { chatsFixados, chatsRecentes, ultimoChat, totalNotas, notasDaSemana } = useMemo(() => {
    const fixados = chats.filter((chat) => chat.fixado)
    const recentes = chats.filter((chat) => !chat.fixado)
    const ordenadosPorAtividade = [...chats].sort(
      (a, b) => new Date(b.ultimaAtividadeEm).getTime() - new Date(a.ultimaAtividadeEm).getTime()
    )
    const notas = chats.reduce((soma, chat) => soma + chat.totalMensagens, 0)
    const daSemana = chats.reduce(
      (soma, chat) =>
        isDentroDosUltimosSeteDias(chat.ultimaAtividadeEm) ? soma + chat.totalMensagens : soma,
      0
    )

    return {
      chatsFixados: fixados,
      chatsRecentes: recentes,
      ultimoChat: ordenadosPorAtividade[0] ?? null,
      totalNotas: notas,
      notasDaSemana: daSemana,
    }
  }, [chats])

  function abrirNovaNota() {
    setChatParaEditar(null)
    setSearchParams({ nova: '1' })
  }

  function fecharModal() {
    setChatParaEditar(null)
    if (modalCriacaoAberto) {
      const proximos = new URLSearchParams(searchParams)
      proximos.delete('nova')
      setSearchParams(proximos, { replace: true })
    }
  }

  return (
    <AppContainer>
      <Container maxW="5xl">
        <VStack align="stretch" gap="6">
          <Flex
            direction={{ base: 'column', sm: 'row' }}
            justify="space-between"
            align={{ base: 'stretch', sm: 'center' }}
            gap="4"
          >
            <VStack align="start" gap="1.5">
              <Heading as="h1" size="2xl" fontFamily="heading">
                Início
              </Heading>
              <HStack gap="3" fontSize="xs" color="fg.muted">
                <Text as="span">{formatarContagemNotas(totalNotas)} no total</Text>
                <Text as="span" color="fg.subtle">
                  ·
                </Text>
                <Text as="span">{formatarContagemNotas(notasDaSemana)} na semana</Text>
              </HStack>
            </VStack>

            <Button
              type="button"
              colorPalette="brand"
              size="lg"
              onClick={abrirNovaNota}
              transition="all 0.15s ease"
            >
              <Plus size={18} />
              Nova nota
            </Button>
          </Flex>

          {ultimoChat && <AtalhoUltimoChat chat={ultimoChat} />}

          <ErrorBoundary>
            {isLoading && <EsqueletoGradeChats />}

            {isError && (
              <Box
                p="8"
                rounded="2xl"
                borderWidth="1px"
                borderColor="border"
                bg="bg.panel"
                textAlign="center"
              >
                <VStack gap="3" maxW="sm" mx="auto">
                  <Box color="red.fg">
                    <AlertCircle size={24} />
                  </Box>
                  <VStack gap="1">
                    <Heading as="h2" size="md">
                      Não foi possível carregar seus chats
                    </Heading>
                    <Text fontSize="sm" color="fg.muted">
                      Verifique sua conexão e tente novamente.
                    </Text>
                  </VStack>
                  <Button type="button" size="sm" variant="outline" onClick={() => refetch()}>
                    <RotateCw size={14} />
                    Tentar novamente
                  </Button>
                </VStack>
              </Box>
            )}

            {!isLoading && !isError && chats.length === 0 && (
              <EstadoVazioChats aoCriar={abrirNovaNota} />
            )}

            {!isLoading && !isError && chats.length > 0 && (
              <VStack align="stretch" gap="8">
                {chatsFixados.length > 0 && (
                  <VStack align="stretch" gap="3">
                    <HStack gap="2" color="fg.subtle">
                      <Pin size={15} />
                      <Heading
                        as="h2"
                        size="xs"
                        textTransform="uppercase"
                        letterSpacing="wider"
                        fontWeight="semibold"
                      >
                        Fixados
                      </Heading>
                    </HStack>

                    <SimpleGrid columns={{ base: 1, sm: 2, xl: 3 }} gap="4">
                      {chatsFixados.map((chat) => (
                        <CartaoChat key={chat.uuid} chat={chat} aoEditar={setChatParaEditar} />
                      ))}
                    </SimpleGrid>
                  </VStack>
                )}

                {chatsRecentes.length > 0 && (
                  <VStack align="stretch" gap="3">
                    <HStack gap="2" color="fg.subtle">
                      <Clock size={15} />
                      <Heading
                        as="h2"
                        size="xs"
                        textTransform="uppercase"
                        letterSpacing="wider"
                        fontWeight="semibold"
                      >
                        Recentes
                      </Heading>
                    </HStack>

                    <SimpleGrid columns={{ base: 1, sm: 2, xl: 3 }} gap="4">
                      {chatsRecentes.map((chat) => (
                        <CartaoChat key={chat.uuid} chat={chat} aoEditar={setChatParaEditar} />
                      ))}
                    </SimpleGrid>
                  </VStack>
                )}
              </VStack>
            )}
          </ErrorBoundary>
        </VStack>
      </Container>

      <FormularioChatModal
        aberto={modalAberto}
        aoFechar={fecharModal}
        chatParaEditar={chatParaEditar}
      />
    </AppContainer>
  )
}
