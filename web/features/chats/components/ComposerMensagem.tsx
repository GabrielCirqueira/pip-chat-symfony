import { useRascunhoLocal } from '@/shared/hooks'
import { corDoChat } from '@/shared/utils'
import { Box, Button, HStack, IconButton, Text, Textarea, VStack } from '@chakra-ui/react'
import { Archive, ArchiveRestore, SendHorizontal } from 'lucide-react'
import type { FormEvent, KeyboardEvent } from 'react'
import { LIMIAR_CONTADOR_MENSAGEM, LIMITE_CARACTERES_MENSAGEM } from '../constants'
import { useEnviarMensagem } from '../hooks'
import type { CorChat } from '../types'

interface ComposerMensagemProps {
  chatUuid: string
  corChat: CorChat
  arquivado: boolean
  aoRestaurar?: () => void
}

export function ComposerMensagem({
  chatUuid,
  corChat,
  arquivado,
  aoRestaurar,
}: ComposerMensagemProps) {
  const { valor: conteudo, atualizar, limpar } = useRascunhoLocal(`pipchat:rascunho:${chatUuid}`)
  const enviarMensagem = useEnviarMensagem(chatUuid)
  const tokens = corDoChat(corChat)

  const tamanho = conteudo.length
  const vazio = conteudo.trim().length === 0
  const excedeuLimite = tamanho > LIMITE_CARACTERES_MENSAGEM
  const mostrarContador = tamanho >= LIMIAR_CONTADOR_MENSAGEM
  const desabilitado = vazio || excedeuLimite || arquivado

  function dispararEnvio() {
    if (desabilitado) return

    const textoParaEnviar = conteudo
    limpar()

    enviarMensagem.mutate(
      { conteudo: textoParaEnviar },
      {
        onError: () => {
          atualizar(textoParaEnviar)
        },
      }
    )
  }

  function aoEnviarFormulario(evento: FormEvent) {
    evento.preventDefault()
    dispararEnvio()
  }

  function aoPressionarTecla(evento: KeyboardEvent<HTMLTextAreaElement>) {
    if (evento.key === 'Enter' && !evento.shiftKey && !evento.nativeEvent.isComposing) {
      evento.preventDefault()
      dispararEnvio()
    }
  }

  if (arquivado) {
    return (
      <Box
        px={{ base: '4', md: '6' }}
        py="4"
        borderTopWidth="1px"
        borderColor="border"
        bg="bg.subtle"
        flexShrink={0}
      >
        <HStack justify="center" gap="3" color="fg.muted" maxW="4xl" mx="auto" flexWrap="wrap">
          <HStack gap="2">
            <Archive size={16} />
            <Text fontSize="sm">
              Este chat está arquivado. Restaure-o para enviar novas mensagens.
            </Text>
          </HStack>
          {aoRestaurar && (
            <Button type="button" size="xs" variant="outline" onClick={aoRestaurar}>
              <ArchiveRestore size={14} />
              Restaurar chat
            </Button>
          )}
        </HStack>
      </Box>
    )
  }

  return (
    <Box
      as="form"
      onSubmit={aoEnviarFormulario}
      px={{ base: '4', md: '6' }}
      py="3.5"
      borderTopWidth="1px"
      borderColor="border"
      bg="bg.panel"
      flexShrink={0}
    >
      <VStack align="stretch" gap="1.5" maxW="4xl" mx="auto">
        <HStack
          align="flex-end"
          gap="2"
          p="2"
          rounded="2xl"
          bg="bg.subtle"
          borderWidth="1px"
          borderColor={excedeuLimite ? 'red.solid' : tokens.borda}
          transition="border-color 0.15s ease"
          _focusWithin={{
            borderColor: excedeuLimite ? 'red.solid' : tokens.destaque,
          }}
        >
          <Textarea
            value={conteudo}
            onChange={(evento) => atualizar(evento.target.value)}
            onKeyDown={aoPressionarTecla}
            placeholder="Escreva uma nota..."
            aria-label="Escreva uma nota"
            variant="subtle"
            bg="transparent"
            borderWidth="0"
            outline="none"
            _focusVisible={{ outline: 'none', boxShadow: 'none' }}
            autoresize
            maxH="40"
            minH="9"
            rows={1}
            resize="none"
            px="2"
            py="1.5"
            fontSize="sm"
            flex="1"
          />

          <IconButton
            type="submit"
            colorPalette="brand"
            size="sm"
            rounded="xl"
            aria-label="Enviar mensagem"
            disabled={desabilitado}
            flexShrink={0}
          >
            <SendHorizontal size={16} />
          </IconButton>
        </HStack>

        <HStack justify="space-between" px="2" minH="4">
          <Text fontSize="xs" color="fg.subtle" display={{ base: 'none', sm: 'block' }}>
            Enter envia · Shift+Enter quebra linha
          </Text>

          {mostrarContador && (
            <Text
              fontSize="xs"
              fontWeight="medium"
              color={excedeuLimite ? 'red.fg' : 'orange.fg'}
              ml="auto"
            >
              {tamanho.toLocaleString('pt-BR')} /{' '}
              {LIMITE_CARACTERES_MENSAGEM.toLocaleString('pt-BR')}
            </Text>
          )}
        </HStack>
      </VStack>
    </Box>
  )
}
