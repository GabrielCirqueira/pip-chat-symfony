import { ConteudoMarkdown } from '@/shared/components/markdown'
import { JanelaPictureInPicture } from '@/shared/components/pip'
import type { ModoJanelaFlutuante } from '@/shared/hooks/usePictureInPicture'
import { corDoChat, formatarDataHora } from '@/shared/utils'
import { Badge, Box, HStack, Heading, IconButton, Text, VStack } from '@chakra-ui/react'
import { Pin, X } from 'lucide-react'
import type { Chat, Mensagem } from '../types'
import { formatarContagemNotas } from '../utils'

interface JanelaChatProps {
  janela: Window | null
  modo?: ModoJanelaFlutuante | null
  chat: Chat
  mensagens: Mensagem[]
  aoFechar: () => void
  aoAlternarChecklist?: (mensagemUuid: string, indice: number) => void
}

const LIMITE_MENSAGENS_JANELA = 30

export function JanelaChat({
  janela,
  modo,
  chat,
  mensagens,
  aoFechar,
  aoAlternarChecklist,
}: JanelaChatProps) {
  const tokens = corDoChat(chat.cor)
  const visiveis = mensagens.slice(-LIMITE_MENSAGENS_JANELA)

  return (
    <JanelaPictureInPicture janela={janela}>
      <VStack align="stretch" gap="3" p="4" minH="100dvh" bg="bg" color="fg">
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

        <HStack justify="space-between" gap="2">
          <Text fontSize="xs" color={tokens.destaque} fontWeight="medium">
            {formatarContagemNotas(chat.totalMensagens)}
          </Text>
          {modo === 'popup' && (
            <Badge size="xs" variant="subtle">
              Janela auxiliar
            </Badge>
          )}
        </HStack>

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
            borderColor={mensagem.fixada ? tokens.borda : 'border.muted'}
          >
            <ConteudoMarkdown
              conteudo={mensagem.conteudo}
              aoAlternarChecklist={
                aoAlternarChecklist && !mensagem.uuid.startsWith('temp-')
                  ? (indice) => aoAlternarChecklist(mensagem.uuid, indice)
                  : undefined
              }
            />
            <HStack gap="2.5" mt="2" fontSize="xs" color="fg.subtle">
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
        ))}
      </VStack>
    </JanelaPictureInPicture>
  )
}
