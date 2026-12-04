import { useBuscaMensagens } from '@/features/busca/hooks'
import { useChats } from '@/features/chats/hooks'
import { useAtalhoTeclado, useDebounce } from '@/shared/hooks'
import { corDoChat } from '@/shared/utils'
import {
  Box,
  Center,
  CloseButton,
  Dialog,
  HStack,
  Input,
  Portal,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import { FileText, Hash, type LucideIcon, MessageSquare, Search, Settings } from 'lucide-react'
import { type KeyboardEvent, useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

interface ItemPaleta {
  id: string
  rotulo: string
  subtitulo?: string
  icone: LucideIcon
  cor?: string
  aoExecutar: () => void
}

const ACOES_RAPIDAS: ReadonlyArray<{
  id: string
  rotulo: string
  icone: LucideIcon
  caminho: string
}> = [
  { id: 'nova-nota', rotulo: 'Nova nota', icone: FileText, caminho: '/app?nova=1' },
  { id: 'busca', rotulo: 'Ir para busca', icone: Search, caminho: '/app/busca' },
  {
    id: 'configuracoes',
    rotulo: 'Abrir configurações',
    icone: Settings,
    caminho: '/app/configuracoes',
  },
]

const LIMITE_CHATS = 5
const LIMITE_MENSAGENS = 5
const TEMPO_DEBOUNCE_PALETA = 300

export function PaletaComandos() {
  const navigate = useNavigate()
  const [aberto, setAberto] = useState(false)
  const [consulta, setConsulta] = useState('')
  const [indiceSelecionado, setIndiceSelecionado] = useState(0)

  const consultaDebounced = useDebounce(consulta, TEMPO_DEBOUNCE_PALETA)

  const { data: respostaChats } = useChats({ porPagina: 100, ordenacao: 'atividade' })
  const { data: resultadoBusca, isLoading: carregandoMensagens } = useBuscaMensagens({
    q: consultaDebounced || undefined,
  })

  const abrir = useCallback(() => {
    setAberto(true)
    setConsulta('')
    setIndiceSelecionado(0)
  }, [])

  const fechar = useCallback(() => {
    setAberto(false)
    setConsulta('')
    setIndiceSelecionado(0)
  }, [])

  useAtalhoTeclado('k', () => (aberto ? fechar() : abrir()), { ctrl: true })

  const chatsFiltrados = useMemo(() => {
    const todos = respostaChats?.data ?? []
    if (!consultaDebounced.trim()) return todos.slice(0, LIMITE_CHATS)

    const termo = consultaDebounced.toLowerCase()
    return todos.filter((chat) => chat.titulo.toLowerCase().includes(termo)).slice(0, LIMITE_CHATS)
  }, [respostaChats, consultaDebounced])

  const mensagensEncontradas = useMemo(
    () => (resultadoBusca?.data ?? []).slice(0, LIMITE_MENSAGENS),
    [resultadoBusca]
  )

  const itens = useMemo(() => {
    const lista: ItemPaleta[] = []

    for (const acao of ACOES_RAPIDAS) {
      lista.push({
        id: acao.id,
        rotulo: acao.rotulo,
        icone: acao.icone,
        aoExecutar: () => {
          fechar()
          navigate(acao.caminho)
        },
      })
    }

    for (const chat of chatsFiltrados) {
      lista.push({
        id: `chat-${chat.uuid}`,
        rotulo: chat.titulo,
        subtitulo: `${chat.totalMensagens} mensagens`,
        icone: MessageSquare,
        cor: corDoChat(chat.cor).destaque,
        aoExecutar: () => {
          fechar()
          navigate(`/app/chats/${chat.uuid}`)
        },
      })
    }

    for (const mensagem of mensagensEncontradas) {
      lista.push({
        id: `msg-${mensagem.uuid}`,
        rotulo: mensagem.trecho.slice(0, 80),
        subtitulo: mensagem.chat.titulo,
        icone: Hash,
        aoExecutar: () => {
          fechar()
          navigate(`/app/chats/${mensagem.chatUuid}?mensagem=${mensagem.uuid}`)
        },
      })
    }

    return lista
  }, [chatsFiltrados, mensagensEncontradas, fechar, navigate])

  function aoPressionarTecla(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === 'ArrowDown') {
      evento.preventDefault()
      setIndiceSelecionado((atual) => (atual + 1) % itens.length)
      return
    }
    if (evento.key === 'ArrowUp') {
      evento.preventDefault()
      setIndiceSelecionado((atual) => (atual - 1 + itens.length) % itens.length)
      return
    }
    if (evento.key === 'Enter') {
      evento.preventDefault()
      const item = itens[indiceSelecionado]
      if (item) item.aoExecutar()
      return
    }
    if (evento.key === 'Escape') {
      evento.preventDefault()
      fechar()
    }
  }

  return (
    <Dialog.Root
      open={aberto}
      onOpenChange={(detalhes) => !detalhes.open && fechar()}
      placement="center"
    >
      <Portal>
        <Dialog.Backdrop bg="blackAlpha.600" />
        <Dialog.Positioner>
          <Dialog.Content maxW="lg" p="0" overflow="hidden">
            <Dialog.Header p="0" pb="0">
              <Dialog.Title srOnly>Paleta de comandos</Dialog.Title>
            </Dialog.Header>

            <Box position="relative" borderBottomWidth="1px" borderColor="border.muted">
              <Text
                as="span"
                position="absolute"
                left="4"
                top="50%"
                transform="translateY(-50%)"
                color="fg.subtle"
                aria-hidden="true"
              >
                <Search size={18} />
              </Text>
              <Input
                value={consulta}
                onChange={(evento) => {
                  setConsulta(evento.target.value)
                  setIndiceSelecionado(0)
                }}
                onKeyDown={aoPressionarTecla}
                placeholder="Buscar chats e mensagens..."
                pl="11"
                pr="4"
                h="14"
                border="0"
                bg="transparent"
                fontSize="md"
                _focusVisible={{ outline: 'none', boxShadow: 'none' }}
                autoFocus
                aria-label="Buscar chats e mensagens"
              />
            </Box>

            <Box maxH="72" overflowY="auto" p="2">
              {itens.length === 0 && (
                <Center py="6">
                  <Text fontSize="sm" color="fg.muted">
                    Nenhum resultado encontrado
                  </Text>
                </Center>
              )}

              {itens.length > 0 && (
                <VStack align="stretch" gap="0.5">
                  {itens.map((item, indice) => {
                    const selecionado = indice === indiceSelecionado
                    const Icone = item.icone

                    return (
                      <HStack
                        key={item.id}
                        gap="3"
                        px="3"
                        py="2.5"
                        rounded="lg"
                        bg={selecionado ? 'bg.subtle' : 'transparent'}
                        cursor="pointer"
                        transition="background 0.1s ease"
                        onMouseEnter={() => setIndiceSelecionado(indice)}
                        onClick={item.aoExecutar}
                      >
                        <Center
                          boxSize="8"
                          rounded="md"
                          bg={selecionado ? 'bg.emphasized' : 'bg.subtle'}
                          color={item.cor ?? 'fg.muted'}
                          flexShrink={0}
                        >
                          <Icone size={15} />
                        </Center>
                        <VStack align="start" gap="0" minW="0" flex="1">
                          <Text fontSize="sm" fontWeight="medium" truncate w="full">
                            {item.rotulo}
                          </Text>
                          {item.subtitulo && (
                            <Text fontSize="xs" color="fg.subtle" truncate w="full">
                              {item.subtitulo}
                            </Text>
                          )}
                        </VStack>
                      </HStack>
                    )
                  })}
                </VStack>
              )}

              {carregandoMensagens && consultaDebounced && (
                <Center py="3">
                  <HStack gap="2" color="fg.muted" fontSize="xs">
                    <Spinner size="xs" />
                    <Text as="span">Buscando mensagens...</Text>
                  </HStack>
                </Center>
              )}
            </Box>

            <Box borderTopWidth="1px" borderColor="border.muted" px="4" py="2">
              <HStack justify="space-between">
                <Text fontSize="xs" color="fg.subtle">
                  ↑↓ navegar · Enter abrir · Esc fechar
                </Text>
                <Text fontSize="xs" color="fg.subtle">
                  Ctrl+K
                </Text>
              </HStack>
            </Box>

            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" aria-label="Fechar busca" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
