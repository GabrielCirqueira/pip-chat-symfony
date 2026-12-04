import { corDoChat } from '@/shared/utils'
import { Badge, Box, Center, HStack, Heading, IconButton, Text, VStack } from '@chakra-ui/react'
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Download,
  Pencil,
  PictureInPicture2,
  Pin,
  PinOff,
} from 'lucide-react'
import { memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { Chat } from '../types'
import { formatarContagemNotas } from '../utils'

interface CabecalhoChatProps {
  chat: Chat
  aoEditar: () => void
  aoAlternarFixacao: () => void
  aoAlternarArquivamento: () => void
  aoAbrirPictureInPicture?: () => void
  aoExportar?: () => void
  exportando?: boolean
}

export const CabecalhoChat = memo(function CabecalhoChat({
  chat,
  aoEditar,
  aoAlternarFixacao,
  aoAlternarArquivamento,
  aoAbrirPictureInPicture,
  aoExportar,
  exportando = false,
}: CabecalhoChatProps) {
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

        <HStack gap="1" flexShrink={0}>
          {aoAbrirPictureInPicture && (
            <IconButton
              type="button"
              variant="ghost"
              size="sm"
              color={tokens.destaque}
              aria-label="Abrir chat em janela flutuante"
              onClick={aoAbrirPictureInPicture}
            >
              <PictureInPicture2 size={16} />
            </IconButton>
          )}

          {aoExportar && (
            <IconButton
              type="button"
              variant="ghost"
              size="sm"
              color={tokens.destaque}
              aria-label="Exportar chat em JSON"
              loading={exportando}
              onClick={aoExportar}
            >
              <Download size={16} />
            </IconButton>
          )}

          {!chat.arquivado && (
            <IconButton
              type="button"
              variant={chat.fixado ? 'subtle' : 'ghost'}
              bg={chat.fixado ? tokens.escuro : undefined}
              size="sm"
              color={tokens.destaque}
              aria-label={chat.fixado ? 'Desafixar chat' : 'Fixar chat'}
              aria-pressed={chat.fixado}
              onClick={aoAlternarFixacao}
            >
              {chat.fixado ? <PinOff size={16} /> : <Pin size={16} />}
            </IconButton>
          )}

          <IconButton
            type="button"
            variant="ghost"
            size="sm"
            color={tokens.destaque}
            aria-label={chat.arquivado ? 'Restaurar chat' : 'Arquivar chat'}
            onClick={aoAlternarArquivamento}
          >
            {chat.arquivado ? <ArchiveRestore size={16} /> : <Archive size={16} />}
          </IconButton>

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
      </HStack>
    </Box>
  )
})
