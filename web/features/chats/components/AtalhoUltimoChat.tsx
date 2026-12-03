import { corDoChat } from '@/shared/utils'
import { Box, Center, HStack, Link, Text, VStack } from '@chakra-ui/react'
import { ArrowRight } from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'
import type { Chat } from '../types'
import { formatarAtividadeRelativa } from '../utils'

interface AtalhoUltimoChatProps {
  chat: Chat
}

export function AtalhoUltimoChat({ chat }: AtalhoUltimoChatProps) {
  const tokens = corDoChat(chat.cor)

  return (
    <Link
      asChild
      display="block"
      rounded="xl"
      _hover={{ textDecoration: 'none' }}
      _focusVisible={{ outlineWidth: '2px', outlineColor: 'brand.focusRing' }}
    >
      <RouterLink to={`/app/chats/${chat.uuid}`}>
        <Box
          px="4"
          py="3.5"
          rounded="xl"
          bg="bg.panel"
          borderWidth="1px"
          borderColor={tokens.borda}
          transition="all 0.15s ease"
          _hover={{ borderColor: tokens.destaque, bg: tokens.suave }}
        >
          <HStack justify="space-between" gap="4">
            <HStack gap="3" minW="0" flex="1">
              <Center boxSize="9" rounded="lg" bg={tokens.suave} fontSize="lg" flexShrink={0}>
                <Text as="span" aria-hidden="true">
                  {chat.emoji}
                </Text>
              </Center>

              <VStack align="start" gap="0" minW="0">
                <Text
                  fontSize="xs"
                  fontWeight="semibold"
                  color={tokens.destaque}
                  textTransform="uppercase"
                  letterSpacing="wider"
                >
                  Retomar o último chat
                </Text>
                <HStack gap="2" maxW="full">
                  <Text fontSize="sm" fontWeight="semibold" color="fg" truncate>
                    {chat.titulo}
                  </Text>
                  <Text fontSize="xs" color="fg.subtle" flexShrink={0}>
                    · {formatarAtividadeRelativa(chat.ultimaAtividadeEm)}
                  </Text>
                </HStack>
              </VStack>
            </HStack>

            <Box color={tokens.destaque} flexShrink={0}>
              <ArrowRight size={18} />
            </Box>
          </HStack>
        </Box>
      </RouterLink>
    </Link>
  )
}

