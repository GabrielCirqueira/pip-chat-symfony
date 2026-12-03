import { useTheme } from '@/contexts'
import { useAuthStore } from '@/stores'
import { Box, Button, Center, HStack, IconButton, Text } from '@chakra-ui/react'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut, Menu, MessageCircle, Moon, Sun, User } from 'lucide-react'
import { memo } from 'react'
import { useNavigate } from 'react-router-dom'

interface HeaderAppProps {
  aoAbrirMenu: () => void
}

export const HeaderApp = memo(function HeaderApp({ aoAbrirMenu }: HeaderAppProps) {
  const usuario = useAuthStore((s) => s.usuario)
  const limpar = useAuthStore((s) => s.limpar)
  const { theme, toggleTheme } = useTheme()
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  function aoSair() {
    queryClient.clear()
    limpar()
    navigate('/login', { replace: true })
  }

  return (
    <Box
      as="header"
      position="sticky"
      top="0"
      zIndex="sticky"
      h="14"
      borderBottomWidth="1px"
      borderColor="border"
      bg="bg.panel"
      backdropFilter="blur(12px)"
    >
      <HStack h="full" px={{ base: '4', lg: '6' }} justify="space-between" gap="3">
        <HStack gap="2.5">
          <IconButton
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Abrir navegação"
            display={{ base: 'inline-flex', lg: 'none' }}
            onClick={aoAbrirMenu}
          >
            <Menu size={18} />
          </IconButton>

          <HStack gap="2" display={{ base: 'flex', lg: 'none' }}>
            <Center boxSize="7" rounded="lg" bg="brand.solid" color="brand.contrast">
              <MessageCircle size={15} color="currentColor" strokeWidth={2.5} />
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
        </HStack>

        <HStack gap="2">
          <IconButton
            type="button"
            onClick={toggleTheme}
            variant="ghost"
            size="sm"
            aria-label="Alternar tema"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </IconButton>

          <HStack
            gap="1.5"
            px="2.5"
            py="1"
            rounded="md"
            bg="bg.subtle"
            borderWidth="1px"
            borderColor="border.muted"
            maxW="48"
          >
            <User size={14} />
            <Text as="span" fontSize="sm" fontWeight="medium" truncate>
              {usuario?.nomeCompleto ?? usuario?.username}
            </Text>
          </HStack>

          <Button
            type="button"
            onClick={aoSair}
            variant="ghost"
            size="sm"
            color="fg.muted"
            aria-label="Sair da conta"
          >
            <LogOut size={15} />
            <Text as="span" display={{ base: 'none', sm: 'inline' }}>
              Sair
            </Text>
          </Button>
        </HStack>
      </HStack>
    </Box>
  )
})

