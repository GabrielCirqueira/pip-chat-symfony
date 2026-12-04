import { JanelaPictureInPicture } from '@/shared/components/pip'
import { corDoChat } from '@/shared/utils'
import { Box, HStack, Heading, IconButton, Text, VStack } from '@chakra-ui/react'
import { X } from 'lucide-react'
import type { Chat, Mensagem } from '../types'

interface JanelaChatProps {
  janela: Window | null
  chat: Chat
  mensagens: Mensagem[]
  aoFechar: () => void
}

const LIMITE_MENSAGENS_JANELA = 30

export function JanelaChat({ janela, chat, mensagens, aoFechar }: JanelaChatProps) {
  const tokens = corDoChat(chat.cor)
  const visiveis = mensagens.slice(0, LIMITE_MENSAGENS_JANELA)

  return (
    <JanelaPictureInPicture janela={janela}>
      <VStack align="stretch" gap="3" p="4" minH="100vh" bg="bg" color="fg">
        <HStack justify="space-between" gap="2">
          <HStack gap="2" minW="0" flex="1">
            <Text as="span" fontSize="xl" aria-hidden="true">
              {chat.emoji}
            </Text>
            <Heading as="h1" size="sm" truncate fontFamily="heading">
              {chat.titulo}
            </Heading>
          </HStack>
          <IconButton
            type="button"
            size="xs"
            variant="ghost"
            aria-label="Fechar janela flutuante"
            onClick={aoFechar}
          >
            <X size={15} />
          </IconButton>
        </HStack>

        <Text fontSize="xs" color={tokens.destaque} fontWeight="medium">
          {chat.totalMensagens} notas
        </Text>

        {visiveis.length === 0 && (
          <Text fontSize="sm" color="fg.muted">
            Nenhuma nota neste chat ainda.
          </Text>
        )}

        {visiveis.map((mensagem) => (
          <Box
            key={mensagem.uuid}
            px="3"
            py="2.5"
            rounded="xl"
            bg="bg.panel"
            borderWidth="1px"
            borderColor="border.muted"
          >
            <Text fontSize="sm" whiteSpace="pre-wrap" overflowWrap="anywhere">
              {mensagem.conteudo}
            </Text>
            {mensagem.fixada && (
              <Text fontSize="xs" color={tokens.destaque} fontWeight="medium" mt="1.5">
                fixada
              </Text>
            )}
          </Box>
        ))}
      </VStack>
    </JanelaPictureInPicture>
  )
}
