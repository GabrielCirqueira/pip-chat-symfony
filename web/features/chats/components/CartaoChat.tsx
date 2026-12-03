import { corDoChat } from '@/shared/utils'
import { Box, Center, HStack, Heading, IconButton, Link, Text, VStack } from '@chakra-ui/react'
import { MessageSquareText, Pencil, Pin } from 'lucide-react'
import { memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { Chat } from '../types'
import { formatarAtividadeRelativa, formatarContagemNotas } from '../utils'

interface CartaoChatProps {
  chat: Chat
  aoEditar?: (chat: Chat) => void
}

export const CartaoChat = memo(function CartaoChat({ chat, aoEditar }: CartaoChatProps) {
  const tokens = corDoChat(chat.cor)

  return (
    <Box
      position="relative"
      h="full"
      rounded="2xl"
      bg={tokens.suave}
      borderWidth="1px"
      borderColor={tokens.borda}
      transition="all 0.18s ease"
      _hover={{
        transform: 'translateY(-2px)',
        borderColor: tokens.destaque,
        shadow: 'sm',
      }}
    >
      <Link
        asChild
        display="block"
        h="full"
        p="5"
        rounded="2xl"
        _hover={{ textDecoration: 'none' }}
        _focusVisible={{ outlineWidth: '2px', outlineColor: 'brand.focusRing' }}
      >
        <RouterLink to={`/app/chats/${chat.uuid}`}>
          <VStack align="stretch" gap="3.5" h="full">
            <HStack justify="space-between" align="start" gap="3" pr={aoEditar ? '8' : '0'}>
              <HStack gap="3" minW="0" flex="1">
                <Center
                  boxSize="10"
                  rounded="xl"
                  bg={tokens.escuro}
                  borderWidth="1px"
                  borderColor={tokens.borda}
                  fontSize="xl"
                  flexShrink={0}
                >
                  <Text as="span" aria-hidden="true">
                    {chat.emoji}
                  </Text>
                </Center>

                <Heading as="h3" size="md" color="fg" lineClamp={1} fontFamily="heading">
                  {chat.titulo}
                </Heading>
              </HStack>

              {chat.fixado && (
                <Center
                  boxSize="7"
                  rounded="lg"
                  bg={tokens.escuro}
                  color={tokens.destaque}
                  flexShrink={0}
                  aria-label="Chat fixado"
                >
                  <Pin size={14} />
                </Center>
              )}
            </HStack>

            <Text fontSize="sm" color="fg.muted" lineClamp={2} minH="10" flex="1">
              {chat.ultimaMensagem
                ? chat.ultimaMensagem.conteudo
                : 'Nenhuma mensagem ainda — toque para escrever.'}
            </Text>

            <HStack justify="space-between" align="center" pt="1" gap="2">
              <HStack gap="1.5" color={tokens.destaque} fontSize="xs" fontWeight="medium">
                <MessageSquareText size={13} />
                <Text as="span">{formatarContagemNotas(chat.totalMensagens)}</Text>
              </HStack>

              <Text fontSize="xs" color="fg.subtle">
                {formatarAtividadeRelativa(chat.ultimaAtividadeEm)}
              </Text>
            </HStack>
          </VStack>
        </RouterLink>
      </Link>

      {aoEditar && (
        <IconButton
          type="button"
          size="xs"
          variant="ghost"
          position="absolute"
          top="4"
          right="4"
          color={tokens.destaque}
          aria-label={`Editar chat ${chat.titulo}`}
          onClick={() => aoEditar(chat)}
        >
          <Pencil size={14} />
        </IconButton>
      )}
    </Box>
  )
})
