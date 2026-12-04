import { BoasVindas } from '@/features/onboarding'
import { AppContainer } from '@/layouts'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { EstadoErroRede, EstadoVazio } from '@/shared/components/estado'
import { BarraEtiquetas } from '@/shared/components/etiqueta'
import { usePreferenciaLocal, useSEO } from '@/shared/hooks'
import { useAuthStore } from '@/stores'
import {
  Button,
  Container,
  Flex,
  HStack,
  Heading,
  Menu,
  Portal,
  SimpleGrid,
  Text,
  VStack,
} from '@chakra-ui/react'
import { Archive, ArrowUpDown, Clock, Pin, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AtalhoUltimoChat } from './components/AtalhoUltimoChat'
import { CartaoChat } from './components/CartaoChat'
import { EsqueletoGradeChats } from './components/EsqueletoGradeChats'
import { EstadoVazioChats } from './components/EstadoVazioChats'
import { FormularioChatModal } from './components/FormularioChatModal'
import { useAlternarArquivamentoChat, useAlternarFixacaoChat, useChats } from './hooks'
import type { Chat, OrdenacaoChat } from './types'
import { formatarContagemNotas, isDentroDosUltimosSeteDias } from './utils'

const CHAVE_ORDENACAO = 'pipchat.ordenacao-chats'

const ROTULOS_ORDENACAO: Record<OrdenacaoChat, string> = {
  atividade: 'Atividade',
  criacao: 'Data de criação',
  alfabetica: 'Nome (A–Z)',
}

const FILTROS_BASE = {
  porPagina: 100,
}

type FiltroVisaoChats = 'ativos' | 'arquivados'

export function Component() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [chatParaEditar, setChatParaEditar] = useState<Chat | null>(null)
  const [visao, setVisao] = useState<FiltroVisaoChats>('ativos')
  const [ordenacao, setOrdenacao] = usePreferenciaLocal<OrdenacaoChat>(CHAVE_ORDENACAO, 'atividade')

  const filtrosAtivos = useMemo(() => ({ ...FILTROS_BASE, ordenacao }), [ordenacao])
  const filtrosArquivados = useMemo(
    () => ({ ...FILTROS_BASE, ordenacao, somenteArquivados: true }),
    [ordenacao]
  )

  const filtrosAtuais = visao === 'arquivados' ? filtrosArquivados : filtrosAtivos
  const { data: resposta, isLoading, isError, refetch } = useChats(filtrosAtuais)
  const alternarFixacao = useAlternarFixacaoChat()
  const alternarArquivamento = useAlternarArquivamentoChat()

  const onboardingPendente = useAuthStore((s) => s.usuario?.onboardingConcluido === false)
  const mostrarBoasVindas = onboardingPendente && visao === 'ativos' && !isLoading && !isError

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
      ultimoChat: visao === 'ativos' ? (ordenadosPorAtividade[0] ?? null) : null,
      totalNotas: notas,
      notasDaSemana: daSemana,
    }
  }, [chats, visao])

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

            <Button type="button" colorPalette="brand" size="lg" onClick={abrirNovaNota}>
              <Plus size={18} />
              Nova nota
            </Button>
          </Flex>

          {mostrarBoasVindas && (
            <BoasVindas
              totalChats={chats.length}
              totalNotas={totalNotas}
              uuidChatParaAbrir={ultimoChat?.uuid ?? null}
              aoCriarChat={abrirNovaNota}
            />
          )}

          <HStack justify="space-between" gap="3">
            <HStack gap="2">
              <Button
                type="button"
                size="sm"
                variant={visao === 'ativos' ? 'subtle' : 'ghost'}
                colorPalette={visao === 'ativos' ? 'brand' : undefined}
                onClick={() => setVisao('ativos')}
              >
                Ativos
              </Button>
              <Button
                type="button"
                size="sm"
                variant={visao === 'arquivados' ? 'subtle' : 'ghost'}
                colorPalette={visao === 'arquivados' ? 'brand' : undefined}
                onClick={() => setVisao('arquivados')}
              >
                <Archive size={14} />
                Arquivados
              </Button>
            </HStack>

            <Menu.Root onSelect={(detalhes) => setOrdenacao(detalhes.value as OrdenacaoChat)}>
              <Menu.Trigger asChild>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  color="fg.muted"
                  aria-label={`Ordenar chats por ${ROTULOS_ORDENACAO[ordenacao]}`}
                >
                  <ArrowUpDown size={14} aria-hidden="true" />
                  <Text as="span" display={{ base: 'none', sm: 'inline' }}>
                    Ordenar:
                  </Text>
                  {ROTULOS_ORDENACAO[ordenacao]}
                </Button>
              </Menu.Trigger>
              <Portal>
                <Menu.Positioner>
                  <Menu.Content>
                    <Menu.Item value="atividade">Atividade</Menu.Item>
                    <Menu.Item value="criacao">Data de criação</Menu.Item>
                    <Menu.Item value="alfabetica">Nome (A–Z)</Menu.Item>
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          </HStack>

          <BarraEtiquetas />

          {ultimoChat && <AtalhoUltimoChat chat={ultimoChat} />}

          <ErrorBoundary>
            {isLoading && <EsqueletoGradeChats />}

            {isError && (
              <EstadoErroRede
                titulo="Não foi possível carregar seus chats"
                aoTentarNovamente={() => refetch()}
              />
            )}

            {!isLoading &&
              !isError &&
              chats.length === 0 &&
              visao === 'ativos' &&
              !mostrarBoasVindas && <EstadoVazioChats aoCriar={abrirNovaNota} />}

            {!isLoading && !isError && chats.length === 0 && visao === 'arquivados' && (
              <EstadoVazio
                icone={<Archive size={26} />}
                titulo="Nenhum chat arquivado"
                descricao="Chats arquivados ficam guardados aqui e podem ser restaurados a qualquer momento."
                textoBotao="Ver chats ativos"
                aoClicar={() => setVisao('ativos')}
              />
            )}

            {!isLoading && !isError && chats.length > 0 && visao === 'arquivados' && (
              <SimpleGrid columns={{ base: 1, sm: 2, xl: 3 }} gap="4">
                {chats.map((chat, indice) => (
                  <CartaoChat
                    key={chat.uuid}
                    indice={indice}
                    chat={chat}
                    aoEditar={setChatParaEditar}
                    aoAlternarArquivamento={(uuid) => alternarArquivamento.mutate(uuid)}
                  />
                ))}
              </SimpleGrid>
            )}

            {!isLoading && !isError && chats.length > 0 && visao === 'ativos' && (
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
                      {chatsFixados.map((chat, indice) => (
                        <CartaoChat
                          key={chat.uuid}
                          indice={indice}
                          chat={chat}
                          aoEditar={setChatParaEditar}
                          aoAlternarFixacao={(uuid) => alternarFixacao.mutate(uuid)}
                          aoAlternarArquivamento={(uuid) => alternarArquivamento.mutate(uuid)}
                        />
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
                      {chatsRecentes.map((chat, indice) => (
                        <CartaoChat
                          key={chat.uuid}
                          indice={indice}
                          chat={chat}
                          aoEditar={setChatParaEditar}
                          aoAlternarFixacao={(uuid) => alternarFixacao.mutate(uuid)}
                          aoAlternarArquivamento={(uuid) => alternarArquivamento.mutate(uuid)}
                        />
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
