import { corDoChat } from '@/shared/utils'
import { Badge, Box, Center, HStack, Heading, IconButton, Text, VStack } from '@chakra-ui/react'
import { Archive, ArrowLeft, Pencil, Pin } from 'lucide-react'
import { memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { Chat } from '../types'
import { formatarContagemNotas } from '../utils'

interface CabecalhoChatProps {
  chat: Chat
  aoEditar: () => void
}

export const CabecalhoChat = memo(function CabecalhoChat({ chat, aoEditar }: CabecalhoChatProps) {
  const tokens = corDoChat(chat.cor)

  return (
    <Box
      px={{ base: '4', md: '6' }}
      py="3.5"
      bg={tokens.suave}
      borderBottomWidth="1px"
      borderColor={tokens.borda}
      flexShrink={0}
    >
      <HStack justify="space-between" gap="3" maxW="4xl" mx="auto">
        <HStack gap="3" minW="0" flex="1">
          <IconButton
            asChild
            variant="ghost"
            size="sm"
            color={tokens.destaque}
            aria-label="Voltar para o início"
          >
            <RouterLink to="/app">
              <ArrowLeft size={18} />
            </RouterLink>
          </IconButton>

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

          <VStack align="start" gap="0.5" minW="0" flex="1">
            <HStack gap="2" maxW="full">
              <Heading as="h1" size="md" color="fg" lineClamp={1} fontFamily="heading">
                {chat.titulo}
              </Heading>
              {chat.fixado && (
                <Box color={tokens.destaque} flexShrink={0} aria-label="Chat fixado">
                  <Pin size={14} />
                </Box>
              )}
              {chat.arquivado && (
                <Badge size="sm" variant="subtle" colorPalette="brand" flexShrink={0}>
                  <Archive size={11} />
                  Arquivado
                </Badge>
              )}
            </HStack>

            <Text fontSize="xs" color={tokens.destaque} fontWeight="medium">
              {formatarContagemNotas(chat.totalMensagens)}
            </Text>
          </VStack>
        </HStack>

        <IconButton
          type="button"
          variant="ghost"
          size="sm"
          color={tokens.destaque}
          aria-label="Editar chat"
          onClick={aoEditar}
        >
          <Pencil size={16} />
        </IconButton>
      </HStack>
    </Box>
  )
})
