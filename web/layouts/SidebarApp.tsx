import { useChats } from '@/features/chats/hooks'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { corDoChat } from '@/shared/utils'
import {
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Link,
  Separator,
  Skeleton,
  Text,
  VStack,
} from '@chakra-ui/react'
import { Clock, Home, MessageCircle, Pin, Plus, RotateCw, Search, Settings } from 'lucide-react'
import { memo, useMemo } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'

interface SidebarAppProps {
  aoNavegar?: () => void
}

const FILTROS_SIDEBAR = {
  ordenacao: 'atividade' as const,
  porPagina: 100,
}

const LIMITE_RECENTES_SIDEBAR = 6
const ESQUELETOS_SIDEBAR = [1, 2, 3]

export const SidebarApp = memo(function SidebarApp({ aoNavegar }: SidebarAppProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { data: resposta, isLoading, isError, refetch } = useChats(FILTROS_SIDEBAR)

  const isInicio = pathname === '/app'
  const isBusca = pathname === '/app/busca'
  const isConfiguracoes = pathname === '/app/configuracoes'

  const { fixados, recentes } = useMemo(() => {
    const lista = resposta?.data ?? []
    return {
      fixados: lista.filter((chat) => chat.fixado),
      recentes: lista.filter((chat) => !chat.fixado).slice(0, LIMITE_RECENTES_SIDEBAR),
    }
  }, [resposta])

  function irParaNovaNota() {
    navigate('/app?nova=1')
    aoNavegar?.()
  }

  return (
    <Flex direction="column" h="full" w="full" bg="bg.subtle" color="fg">
      <HStack px="4" h="14" borderBottomWidth="1px" borderColor="border" justify="space-between">
        <Link asChild onClick={aoNavegar} _hover={{ textDecoration: 'none' }}>
          <RouterLink to="/app">
            <HStack gap="2.5">
              <Center boxSize="7" rounded="lg" bg="brand.solid" color="brand.contrast">
                <MessageCircle size={16} color="currentColor" strokeWidth={2.5} />
              </Center>
              <Text
                as="span"
                fontWeight="black"
                fontSize="sm"
                letterSpacing="tight"
                fontFamily="heading"
              >
                PipChat
              </Text>
            </HStack>
          </RouterLink>
        </Link>
      </HStack>

      <VStack align="stretch" gap="5" p="3" flex="1" overflowY="auto">
        <Button
          type="button"
          colorPalette="brand"
          size="sm"
          width="full"
          onClick={irParaNovaNota}
          transition="all 0.15s ease"
        >
          <Plus size={16} />
          Nova nota
        </Button>

        <VStack as="nav" aria-label="Navegação principal" align="stretch" gap="1">
          <Button
            asChild
            variant={isInicio ? 'subtle' : 'ghost'}
            colorPalette={isInicio ? 'brand' : undefined}
            justifyContent="flex-start"
            size="sm"
            onClick={aoNavegar}
          >
            <RouterLink to="/app">
              <Home size={16} />
              Início
            </RouterLink>
          </Button>

          <Button
            asChild
            variant={isBusca ? 'subtle' : 'ghost'}
            colorPalette={isBusca ? 'brand' : undefined}
            justifyContent="flex-start"
            size="sm"
            onClick={aoNavegar}
          >
            <RouterLink to="/app/busca">
              <Search size={16} />
              Busca
            </RouterLink>
          </Button>
        </VStack>

        <Separator borderColor="border.muted" />

        <ErrorBoundary>
          {isLoading ? (
            <VStack align="stretch" gap="2" px="2">
              {ESQUELETOS_SIDEBAR.map((item) => (
                <HStack key={item} gap="2">
                  <Skeleton boxSize="4" rounded="full" />
                  <Skeleton h="4" flex="1" rounded="md" />
                </HStack>
              ))}
            </VStack>
          ) : isError ? (
            <VStack align="start" gap="2" px="2">
              <Text fontSize="xs" color="fg.muted">
                Erro ao carregar chats.
              </Text>
              <Button type="button" size="2xs" variant="outline" onClick={() => refetch()}>
                <RotateCw size={12} />
                Tentar novamente
              </Button>
            </VStack>
          ) : (
            <>
              <VStack align="stretch" gap="1.5">
                <HStack gap="1.5" px="2" color="fg.subtle">
                  <Pin size={13} />
                  <Text
                    fontSize="xs"
                    fontWeight="semibold"
                    textTransform="uppercase"
                    letterSpacing="wider"
                  >
                    Fixados
                  </Text>
                </HStack>

                {fixados.length === 0 ? (
                  <Box px="2" py="1">
                    <Text fontSize="xs" color="fg.muted">
                      Nenhum chat fixado ainda.
                    </Text>
                  </Box>
                ) : (
                  <VStack align="stretch" gap="0.5">
                    {fixados.map((chat) => {
                      const ativo = pathname === `/app/chats/${chat.uuid}`
                      const tokens = corDoChat(chat.cor)
                      return (
                        <Button
                          key={chat.uuid}
                          asChild
                          variant={ativo ? 'subtle' : 'ghost'}
                          colorPalette={ativo ? 'brand' : undefined}
                          justifyContent="flex-start"
                          size="sm"
                          px="2"
                          onClick={aoNavegar}
                        >
                          <RouterLink to={`/app/chats/${chat.uuid}`}>
                            <HStack gap="2" minW="0" flex="1">
                              <Box boxSize="2" rounded="full" bg={tokens.destaque} flexShrink={0} />
                              <Text as="span" aria-hidden="true">
                                {chat.emoji}
                              </Text>
                              <Text as="span" truncate fontSize="sm">
                                {chat.titulo}
                              </Text>
                            </HStack>
                          </RouterLink>
                        </Button>
                      )
                    })}
                  </VStack>
                )}
              </VStack>

              <VStack align="stretch" gap="1.5">
                <HStack gap="1.5" px="2" color="fg.subtle">
                  <Clock size={13} />
                  <Text
                    fontSize="xs"
                    fontWeight="semibold"
                    textTransform="uppercase"
                    letterSpacing="wider"
                  >
                    Recentes
                  </Text>
                </HStack>

                {recentes.length === 0 ? (
                  <Box px="2" py="1">
                    <Text fontSize="xs" color="fg.muted">
                      Seus chats recentes aparecerão aqui.
                    </Text>
                  </Box>
                ) : (
                  <VStack align="stretch" gap="0.5">
                    {recentes.map((chat) => {
                      const ativo = pathname === `/app/chats/${chat.uuid}`
                      const tokens = corDoChat(chat.cor)
                      return (
                        <Button
                          key={chat.uuid}
                          asChild
                          variant={ativo ? 'subtle' : 'ghost'}
                          colorPalette={ativo ? 'brand' : undefined}
                          justifyContent="flex-start"
                          size="sm"
                          px="2"
                          onClick={aoNavegar}
                        >
                          <RouterLink to={`/app/chats/${chat.uuid}`}>
                            <HStack gap="2" minW="0" flex="1">
                              <Box boxSize="2" rounded="full" bg={tokens.destaque} flexShrink={0} />
                              <Text as="span" aria-hidden="true">
                                {chat.emoji}
                              </Text>
                              <Text as="span" truncate fontSize="sm">
                                {chat.titulo}
                              </Text>
                            </HStack>
                          </RouterLink>
                        </Button>
                      )
                    })}
                  </VStack>
                )}
              </VStack>
            </>
          )}
        </ErrorBoundary>
      </VStack>

      <Box p="3" borderTopWidth="1px" borderColor="border">
        <Button
          asChild
          variant={isConfiguracoes ? 'subtle' : 'ghost'}
          colorPalette={isConfiguracoes ? 'brand' : undefined}
          justifyContent="flex-start"
          size="sm"
          width="full"
          onClick={aoNavegar}
        >
          <RouterLink to="/app/configuracoes">
            <Settings size={16} />
            Configurações
          </RouterLink>
        </Button>
      </Box>
    </Flex>
  )
})
