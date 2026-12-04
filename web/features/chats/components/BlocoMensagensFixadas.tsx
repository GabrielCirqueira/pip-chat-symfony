import { corDoChat, resumirMarkdown } from '@/shared/utils'
import { Box, Button, HStack, IconButton, Text, VStack } from '@chakra-ui/react'
import { ChevronDown, ChevronUp, Pin, PinOff } from 'lucide-react'
import { memo, useState } from 'react'
import type { CorChat, Mensagem } from '../types'

interface BlocoMensagensFixadasProps {
  corChat: CorChat
  mensagens: Mensagem[]
  aoIrParaMensagem: (mensagemUuid: string) => void
  aoDesafixar: (mensagemUuid: string) => void
}

export const BlocoMensagensFixadas = memo(function BlocoMensagensFixadas({
  corChat,
  mensagens,
  aoIrParaMensagem,
  aoDesafixar,
}: BlocoMensagensFixadasProps) {
  const [expandido, setExpandido] = useState(false)
  const tokens = corDoChat(corChat)

  if (mensagens.length === 0) {
    return null
  }

  const visiveis = expandido ? mensagens : mensagens.slice(0, 1)
  const temMaisDeUma = mensagens.length > 1

  return (
    <Box
      px={{ base: '4', md: '6' }}
      py="2.5"
      bg={tokens.suave}
      borderBottomWidth="1px"
      borderColor={tokens.borda}
      flexShrink={0}
    >
      <VStack align="stretch" gap="1.5" maxW="4xl" mx="auto">
        <HStack justify="space-between" gap="2">
          <HStack gap="1.5" color={tokens.destaque}>
            <Pin size={13} />
            <Text fontSize="xs" fontWeight="semibold">
              {mensagens.length === 1
                ? '1 mensagem fixada'
                : `${mensagens.length} mensagens fixadas`}
            </Text>
          </HStack>

          {temMaisDeUma && (
            <Button
              type="button"
              size="2xs"
              variant="ghost"
              color={tokens.destaque}
              onClick={() => setExpandido((anterior) => !anterior)}
            >
              {expandido ? (
                <>
                  Recolher
                  <ChevronUp size={13} />
                </>
              ) : (
                <>
                  Ver todas
                  <ChevronDown size={13} />
                </>
              )}
            </Button>
          )}
        </HStack>

        <VStack align="stretch" gap="1">
          {visiveis.map((mensagem) => (
            <HStack
              key={mensagem.uuid}
              justify="space-between"
              gap="2"
              px="2.5"
              py="1.5"
              rounded="lg"
              bg="bg.panel"
              borderWidth="1px"
              borderColor={tokens.borda}
            >
              <Button
                type="button"
                variant="plain"
                size="xs"
                justifyContent="flex-start"
                flex="1"
                minW="0"
                h="auto"
                p="0"
                color="fg"
                fontWeight="normal"
                onClick={() => aoIrParaMensagem(mensagem.uuid)}
              >
                <Text fontSize="xs" truncate>
                  {resumirMarkdown(mensagem.conteudo)}
                </Text>
              </Button>

              <IconButton
                type="button"
                size="2xs"
                variant="ghost"
                color={tokens.destaque}
                aria-label="Desafixar mensagem"
                onClick={() => aoDesafixar(mensagem.uuid)}
              >
                <PinOff size={12} />
              </IconButton>
            </HStack>
          ))}
        </VStack>
      </VStack>
    </Box>
  )
})
