import { useTheme } from '@/contexts'
import { useAuthStore } from '@/stores/useAuthStore'
import { Box, Button, Center, HStack, IconButton, Link, Text } from '@chakra-ui/react'
import { LogIn, MessageCircle, Moon, Sun, User } from 'lucide-react'
import { memo } from 'react'
import { Link as RouterLink, useLocation } from 'react-router-dom'

interface HeaderProps {
  onAbrirModal: () => void
}

export const Header = memo(function Header({ onAbrirModal }: HeaderProps) {
  const autenticado = useAuthStore((s) => s.autenticado)
  const usuario = useAuthStore((s) => s.usuario)
  const { theme, toggleTheme } = useTheme()
  const { pathname } = useLocation()
  const isAuthPage = pathname === '/login' || pathname === '/cadastro'

  return (
    <Box
      as="header"
      position="sticky"
      top="0"
      zIndex="sticky"
      borderBottomWidth="1px"
      bg="catalist.grey.0/80"
      backdropFilter="blur(12px)"
    >
      <HStack maxW="6xl" mx="auto" px="6" h="14" justify="space-between">
        <Link asChild>
          <RouterLink to="/">
            <HStack>
              <Center boxSize="7" rounded="lg" bg="catalist.brand.500" color="catalist.grey.0">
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

          {autenticado ? (
            <HStack gap="2">
              <HStack gap="1" fontSize="sm" color="catalist.grey.600">
                <User size={14} />
                <Text as="span">{usuario?.username}</Text>
              </HStack>
              <Button asChild colorPalette="brand" size="sm">
                <RouterLink to="/app">Abrir app</RouterLink>
              </Button>
            </HStack>
          ) : (
            !isAuthPage && (
              <HStack gap="2">
                <Button type="button" onClick={onAbrirModal} variant="ghost" size="sm">
                  <LogIn size={14} />
                  Entrar
                </Button>
                <Button asChild colorPalette="brand" size="sm">
                  <RouterLink to="/cadastro">Criar conta</RouterLink>
                </Button>
              </HStack>
            )
          )}
        </HStack>
      </HStack>
    </Box>
  )
})
