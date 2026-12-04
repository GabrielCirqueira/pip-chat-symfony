import { atrasoEntradaEmCascata } from '@/config/theme/movimento'
import { corDoChat, resumirMarkdown } from '@/shared/utils'
import { Box, Center, HStack, Heading, IconButton, Link, Text, VStack } from '@chakra-ui/react'
import { Archive, ArchiveRestore, MessageSquareText, Pencil, Pin, PinOff } from 'lucide-react'
import { memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { Chat } from '../types'
import { formatarAtividadeRelativa, formatarContagemNotas } from '../utils'

interface CartaoChatProps {
  chat: Chat
  indice?: number
  aoEditar?: (chat: Chat) => void
  aoAlternarFixacao?: (uuid: string) => void
  aoAlternarArquivamento?: (uuid: string) => void
}

export const CartaoChat = memo(function CartaoChat({
  chat,
  indice = 0,
  aoEditar,
  aoAlternarFixacao,
  aoAlternarArquivamento,
}: CartaoChatProps) {
  const tokens = corDoChat(chat.cor)
  const temAcoes = Boolean(aoEditar || aoAlternarFixacao || aoAlternarArquivamento)

  return (
    <Box
      position="relative"
      h="full"
      rounded="2xl"
      bg={tokens.suave}
      borderWidth="1px"
      borderColor={tokens.borda}
      animationStyle="entrada-secao"
      animationDelay={atrasoEntradaEmCascata(indice)}
      transitionProperty="transform, box-shadow, border-color"
      transitionDuration="moderate"
      transitionTimingFunction="ease-out"
      _hover={{
        transform: 'translateY(-2px)',
        borderColor: tokens.destaque,
        shadow: 'md',
      }}
      _active={{ transform: 'translateY(0)', shadow: 'sm' }}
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
            <HStack justify="space-between" align="start" gap="3" pr={temAcoes ? '24' : '0'}>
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

                <Heading
                  as="h3"
                  size="md"
                  color="fg"
                  lineClamp={2}
                  fontFamily="heading"
                  title={chat.titulo}
                >
                  {chat.titulo}
                </Heading>
              </HStack>
            </HStack>

            <Text fontSize="sm" color="fg.muted" lineClamp={2} minH="10" flex="1">
              {chat.ultimaMensagem
                ? resumirMarkdown(chat.ultimaMensagem.conteudo)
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

      {temAcoes && (
        <HStack gap="0.5" position="absolute" top="4" right="3.5">
          {aoAlternarFixacao && !chat.arquivado && (
            <IconButton
              type="button"
              size="xs"
              variant={chat.fixado ? 'subtle' : 'ghost'}
              bg={chat.fixado ? tokens.escuro : undefined}
              color={tokens.destaque}
              aria-label={
                chat.fixado ? `Desafixar chat ${chat.titulo}` : `Fixar chat ${chat.titulo}`
              }
              aria-pressed={chat.fixado}
              onClick={() => aoAlternarFixacao(chat.uuid)}
            >
              {chat.fixado ? <PinOff size={14} /> : <Pin size={14} />}
            </IconButton>
          )}

          {aoAlternarArquivamento && (
            <IconButton
              type="button"
              size="xs"
              variant="ghost"
              color={tokens.destaque}
              aria-label={
                chat.arquivado ? `Restaurar chat ${chat.titulo}` : `Arquivar chat ${chat.titulo}`
              }
              onClick={() => aoAlternarArquivamento(chat.uuid)}
            >
              {chat.arquivado ? <ArchiveRestore size={14} /> : <Archive size={14} />}
            </IconButton>
          )}

          {aoEditar && (
            <IconButton
              type="button"
              size="xs"
              variant="ghost"
              color={tokens.destaque}
              aria-label={`Editar chat ${chat.titulo}`}
              onClick={() => aoEditar(chat)}
            >
              <Pencil size={14} />
            </IconButton>
          )}
        </HStack>
      )}
    </Box>
  )
})
