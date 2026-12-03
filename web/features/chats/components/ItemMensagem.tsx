import { corDoChat } from '@/shared/utils'
import { Box, HStack, Text, VStack } from '@chakra-ui/react'
import { Pin } from 'lucide-react'
import { memo } from 'react'
import type { CorChat, Mensagem } from '../types'
import { formatarHoraMensagem } from '../utils'

interface ItemMensagemProps {
  mensagem: Mensagem
  corChat: CorChat
  destacada?: boolean
}

export const ItemMensagem = memo(function ItemMensagem({
  mensagem,
  corChat,
  destacada = false,
}: ItemMensagemProps) {
  const tokens = corDoChat(corChat)

  return (
    <Box
      data-mensagem-uuid={mensagem.uuid}
      px="4"
      py="3"
      rounded="2xl"
      bg={destacada ? tokens.suave : 'bg.panel'}
      borderWidth={destacada ? '2px' : '1px'}
      borderColor={destacada ? tokens.destaque : 'border.muted'}
      transition="all 0.2s ease"
      _hover={{ borderColor: tokens.borda }}
    >
      <VStack align="stretch" gap="2">
        <Text
          fontSize="sm"
          color="fg"
          whiteSpace="pre-wrap"
          wordBreak="break-word"
          lineHeight="1.6"
        >
          {mensagem.conteudo}
        </Text>

        <HStack justify="flex-end" gap="2" fontSize="xs" color="fg.subtle">
          {mensagem.fixada && (
            <HStack gap="1" color={tokens.destaque} fontWeight="medium">
              <Pin size={11} />
              <Text as="span">fixada</Text>
            </HStack>
          )}
          {mensagem.editada && (
            <Text as="span" fontStyle="italic">
              editada
            </Text>
          )}
          <Text as="span">{formatarHoraMensagem(mensagem.criadoEm)}</Text>
        </HStack>
      </VStack>
    </Box>
  )
})
