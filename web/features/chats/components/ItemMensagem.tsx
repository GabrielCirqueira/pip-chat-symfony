import { toast } from '@/shared/ui/toaster'
import { corDoChat, formatarDataHora } from '@/shared/utils'
import { Box, Button, HStack, IconButton, Text, Textarea, VStack } from '@chakra-ui/react'
import { Check, Copy, Pencil, Pin, PinOff, Trash2, X } from 'lucide-react'
import { type KeyboardEvent, memo, useState } from 'react'
import { LIMITE_CARACTERES_MENSAGEM } from '../constants'
import type { CorChat, Mensagem } from '../types'
import { formatarHoraMensagem } from '../utils'

interface ItemMensagemProps {
  mensagem: Mensagem
  corChat: CorChat
  destacada?: boolean
  aoEditar?: (mensagemUuid: string, conteudo: string) => void
  aoExcluir?: (mensagem: Mensagem) => void
  aoAlternarFixacao?: (mensagemUuid: string) => void
}

export const ItemMensagem = memo(function ItemMensagem({
  mensagem,
  corChat,
  destacada = false,
  aoEditar,
  aoExcluir,
  aoAlternarFixacao,
}: ItemMensagemProps) {
  const tokens = corDoChat(corChat)
  const [editando, setEditando] = useState(false)
  const [textoEdicao, setTextoEdicao] = useState(mensagem.conteudo)
  const [copiado, setCopiado] = useState(false)

  const temporaria = mensagem.uuid.startsWith('temp-')
  const edicaoVazia = textoEdicao.trim().length === 0
  const edicaoMuitoLonga = textoEdicao.length > LIMITE_CARACTERES_MENSAGEM

  function iniciarEdicao() {
    setTextoEdicao(mensagem.conteudo)
    setEditando(true)
  }

  function cancelarEdicao() {
    setTextoEdicao(mensagem.conteudo)
    setEditando(false)
  }

  function salvarEdicao() {
    if (edicaoVazia || edicaoMuitoLonga) return
    const textoLimpo = textoEdicao
    setEditando(false)

    if (textoLimpo !== mensagem.conteudo) {
      aoEditar?.(mensagem.uuid, textoLimpo)
    }
  }

  function aoPressionarTeclaEdicao(evento: KeyboardEvent<HTMLTextAreaElement>) {
    if (evento.key === 'Escape') {
      evento.preventDefault()
      cancelarEdicao()
      return
    }
    if (evento.key === 'Enter' && !evento.shiftKey && !evento.nativeEvent.isComposing) {
      evento.preventDefault()
      salvarEdicao()
    }
  }

  async function copiarConteudo() {
    try {
      await navigator.clipboard.writeText(mensagem.conteudo)
      setCopiado(true)
      toast.success('Texto copiado.')
      window.setTimeout(() => setCopiado(false), 1800)
    } catch {
      toast.danger('Não foi possível copiar o texto.')
    }
  }

  return (
    <Box
      data-mensagem-uuid={mensagem.uuid}
      px="4"
      py="3"
      rounded="2xl"
      bg={destacada ? tokens.suave : 'bg.panel'}
      borderWidth={destacada ? '2px' : '1px'}
      borderColor={destacada ? tokens.destaque : 'border.muted'}
      opacity={temporaria ? 0.72 : 1}
      transition="all 0.2s ease"
      _hover={{ borderColor: tokens.borda }}
      css={{
        '&:hover [data-acoes-mensagem], &:focus-within [data-acoes-mensagem]': {
          opacity: 1,
        },
      }}
    >
      <VStack align="stretch" gap="2">
        {editando ? (
          <VStack align="stretch" gap="2">
            <Textarea
              value={textoEdicao}
              onChange={(evento) => setTextoEdicao(evento.target.value)}
              onKeyDown={aoPressionarTeclaEdicao}
              aria-label="Editar conteúdo da mensagem"
              autoresize
              maxH="56"
              rows={2}
              resize="none"
              fontSize="sm"
              autoFocus
              borderColor={edicaoMuitoLonga ? 'red.solid' : tokens.destaque}
            />

            <HStack justify="space-between" gap="2" flexWrap="wrap">
              <Text fontSize="xs" color={edicaoMuitoLonga ? 'red.fg' : 'fg.subtle'}>
                {edicaoMuitoLonga
                  ? `Máximo de ${LIMITE_CARACTERES_MENSAGEM.toLocaleString('pt-BR')} caracteres.`
                  : 'Enter salva · Esc cancela'}
              </Text>

              <HStack gap="1.5">
                <Button type="button" size="xs" variant="ghost" onClick={cancelarEdicao}>
                  <X size={13} />
                  Cancelar
                </Button>
                <Button
                  type="button"
                  size="xs"
                  colorPalette="brand"
                  disabled={edicaoVazia || edicaoMuitoLonga}
                  onClick={salvarEdicao}
                >
                  <Check size={13} />
                  Salvar
                </Button>
              </HStack>
            </HStack>
          </VStack>
        ) : (
          <>
            <Text
              fontSize="sm"
              color="fg"
              whiteSpace="pre-wrap"
              wordBreak="break-word"
              lineHeight="1.6"
            >
              {mensagem.conteudo}
            </Text>

            <HStack justify="space-between" align="center" gap="2">
              <HStack
                data-acoes-mensagem=""
                gap="0.5"
                opacity={{ base: 1, md: 0 }}
                transition="opacity 0.15s ease"
              >
                <IconButton
                  type="button"
                  size="xs"
                  variant="ghost"
                  color="fg.muted"
                  aria-label="Copiar mensagem"
                  onClick={copiarConteudo}
                >
                  {copiado ? <Check size={13} /> : <Copy size={13} />}
                </IconButton>

                {!temporaria && aoAlternarFixacao && (
                  <IconButton
                    type="button"
                    size="xs"
                    variant="ghost"
                    color={mensagem.fixada ? tokens.destaque : 'fg.muted'}
                    aria-label={mensagem.fixada ? 'Desafixar mensagem' : 'Fixar mensagem'}
                    aria-pressed={mensagem.fixada}
                    onClick={() => aoAlternarFixacao(mensagem.uuid)}
                  >
                    {mensagem.fixada ? <PinOff size={13} /> : <Pin size={13} />}
                  </IconButton>
                )}

                {!temporaria && aoEditar && (
                  <IconButton
                    type="button"
                    size="xs"
                    variant="ghost"
                    color="fg.muted"
                    aria-label="Editar mensagem"
                    onClick={iniciarEdicao}
                  >
                    <Pencil size={13} />
                  </IconButton>
                )}

                {!temporaria && aoExcluir && (
                  <IconButton
                    type="button"
                    size="xs"
                    variant="ghost"
                    color="fg.muted"
                    _hover={{ color: 'red.fg' }}
                    aria-label="Excluir mensagem"
                    onClick={() => aoExcluir(mensagem)}
                  >
                    <Trash2 size={13} />
                  </IconButton>
                )}
              </HStack>

              <HStack gap="2" fontSize="xs" color="fg.subtle">
                {mensagem.fixada && (
                  <HStack gap="1" color={tokens.destaque} fontWeight="medium">
                    <Pin size={11} />
                    <Text as="span">fixada</Text>
                  </HStack>
                )}
                {mensagem.editada && (
                  <Text
                    as="span"
                    fontStyle="italic"
                    title={
                      mensagem.editadaEm
                        ? `Editada em ${formatarDataHora(mensagem.editadaEm)}`
                        : 'Mensagem editada'
                    }
                  >
                    editada
                  </Text>
                )}
                <Text as="span">{formatarHoraMensagem(mensagem.criadoEm)}</Text>
              </HStack>
            </HStack>
          </>
        )}
      </VStack>
    </Box>
  )
})
