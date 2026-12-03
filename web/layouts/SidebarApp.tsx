import { Box, Button, Center, Flex, HStack, Link, Separator, Text, VStack } from '@chakra-ui/react'
import { Clock, Home, MessageCircle, Pin, Plus, Search, Settings } from 'lucide-react'
import { memo } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'

interface SidebarAppProps {
  aoNavegar?: () => void
}

export const SidebarApp = memo(function SidebarApp({ aoNavegar }: SidebarAppProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const isInicio = pathname === '/app'
  const isBusca = pathname === '/app/busca'
  const isConfiguracoes = pathname === '/app/configuracoes'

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

        <VStack align="stretch" gap="2">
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
          <Box px="2" py="1.5">
            <Text fontSize="xs" color="fg.muted">
              Nenhum chat fixado ainda.
            </Text>
          </Box>
        </VStack>

        <VStack align="stretch" gap="2">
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
          <Box px="2" py="1.5">
            <Text fontSize="xs" color="fg.muted">
              Seus chats recentes aparecerão aqui.
            </Text>
          </Box>
        </VStack>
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
