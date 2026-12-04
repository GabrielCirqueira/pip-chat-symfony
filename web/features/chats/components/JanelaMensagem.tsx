import { ConteudoMarkdown } from '@/shared/components/markdown'
import { JanelaPictureInPicture } from '@/shared/components/pip'
import type { ModoJanelaFlutuante } from '@/shared/hooks/usePictureInPicture'
import { corDoChat, formatarDataHora } from '@/shared/utils'
import { Badge, Box, Button, HStack, Heading, IconButton, Text, VStack } from '@chakra-ui/react'
import { Pin, X } from 'lucide-react'
import type { Chat, Mensagem } from '../types'

interface JanelaMensagemProps {
  janela: Window | null
  modo?: ModoJanelaFlutuante | null
  chat: Chat
  mensagem: Mensagem | null
  aoFechar: () => void
  aoAlternarChecklist?: (mensagemUuid: string, indice: number) => void
}

export function JanelaMensagem({
  janela,
  modo,
  chat,
  mensagem,
  aoFechar,
  aoAlternarChecklist,
}: JanelaMensagemProps) {
  const tokens = corDoChat(chat.cor)

  return (
    <JanelaPictureInPicture janela={janela}>
      <VStack align="stretch" gap="3" p="4" minH="100dvh" bg="bg" color="fg">
        <HStack justify="space-between" gap="2">
          <HStack gap="2" minW="0" flex="1">
            <Text as="span" fontSize="lg" aria-hidden="true">
              {chat.emoji}
            </Text>
            <Heading as="h1" size="sm" truncate fontFamily="heading">
              {chat.titulo}
            </Heading>
          </HStack>
          <HStack gap="1">
            {modo === 'popup' && (
              <Badge size="xs" variant="subtle">
                Janela auxiliar
              </Badge>
            )}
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
        </HStack>

        {mensagem ? (
          <Box p="4" rounded="xl" bg="bg.panel" borderWidth="1px" borderColor={tokens.borda}>
            <ConteudoMarkdown
              conteudo={mensagem.conteudo}
              aoAlternarChecklist={
                aoAlternarChecklist && !mensagem.uuid.startsWith('temp-')
                  ? (indice) => aoAlternarChecklist(mensagem.uuid, indice)
                  : undefined
              }
            />

            <HStack gap="3" mt="3" fontSize="xs" color="fg.subtle">
              {mensagem.fixada && (
                <HStack gap="1" color={tokens.destaque} fontWeight="medium">
                  <Pin size={11} />
                  <Text as="span">fixada</Text>
                </HStack>
              )}
              {mensagem.editada && <Text as="span">editada</Text>}
              <Text as="span">{formatarDataHora(mensagem.criadoEm)}</Text>
            </HStack>
          </Box>
        ) : (
          <VStack
            align="start"
            gap="3"
            p="4"
            rounded="xl"
            bg="bg.panel"
            borderWidth="1px"
            borderColor="border.muted"
          >
            <Text fontSize="sm" color="fg.muted">
              Esta mensagem foi removida ou movida para outro chat.
            </Text>
            <Button type="button" size="xs" variant="outline" onClick={aoFechar}>
              Fechar janela
            </Button>
          </VStack>
        )}
      </VStack>
    </JanelaPictureInPicture>
  )
}
