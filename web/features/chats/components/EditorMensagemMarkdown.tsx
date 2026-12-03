import { corDoChat } from '@/shared/utils'
import { Box, HStack, IconButton, Separator, Textarea, VStack } from '@chakra-ui/react'
import { Bold, Italic, Link2, List, ListChecks } from 'lucide-react'
import { type KeyboardEvent, type ReactNode, useRef } from 'react'
import { type AcaoFormatacaoMarkdown, aplicarFormatacaoMarkdown } from '../markdownEditorUtils'
import type { CorChat } from '../types'

interface EditorMensagemMarkdownProps {
  valor: string
  aoAlterar: (proximoValor: string) => void
  aoEnviar: () => void
  aoCancelar?: () => void
  corChat: CorChat
  ariaLabel: string
  placeholder?: string
  autoFocus?: boolean
  invalido?: boolean
  acaoDireita?: ReactNode
  rodapeEsquerda?: ReactNode
  rodapeDireita?: ReactNode
  maxH?: string
}

const BOTOES_FORMATACAO: ReadonlyArray<{
  acao: AcaoFormatacaoMarkdown
  rotulo: string
  dica: string
  icone: ReactNode
}> = [
  { acao: 'negrito', rotulo: 'Negrito', dica: 'Negrito (Ctrl+B)', icone: <Bold size={14} /> },
  { acao: 'italico', rotulo: 'Itálico', dica: 'Itálico (Ctrl+I)', icone: <Italic size={14} /> },
  { acao: 'lista', rotulo: 'Lista', dica: 'Lista (- item)', icone: <List size={14} /> },
  {
    acao: 'checklist',
    rotulo: 'Checklist',
    dica: 'Checklist (- [ ] tarefa)',
    icone: <ListChecks size={14} />,
  },
  { acao: 'link', rotulo: 'Link', dica: 'Inserir link (Ctrl+K)', icone: <Link2 size={14} /> },
]

export function EditorMensagemMarkdown({
  valor,
  aoAlterar,
  aoEnviar,
  aoCancelar,
  corChat,
  ariaLabel,
  placeholder = 'Escreva uma nota...',
  autoFocus = false,
  invalido = false,
  acaoDireita,
  rodapeEsquerda,
  rodapeDireita,
  maxH = '40',
}: EditorMensagemMarkdownProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const tokens = corDoChat(corChat)

  function aplicarAcao(acao: AcaoFormatacaoMarkdown) {
    const el = textareaRef.current
    const inicio = el?.selectionStart ?? valor.length
    const fim = el?.selectionEnd ?? valor.length

    const resultado = aplicarFormatacaoMarkdown(valor, inicio, fim, acao)
    aoAlterar(resultado.texto)

    window.requestAnimationFrame(() => {
      const atual = textareaRef.current
      if (!atual) return
      atual.focus()
      atual.setSelectionRange(resultado.selecaoInicio, resultado.selecaoFim)
    })
  }

  function aoPressionarTecla(evento: KeyboardEvent<HTMLTextAreaElement>) {
    if (evento.nativeEvent.isComposing) return

    if (evento.key === 'Escape' && aoCancelar) {
      evento.preventDefault()
      aoCancelar()
      return
    }

    const modificador = evento.ctrlKey || evento.metaKey
    if (modificador && !evento.altKey) {
      const tecla = evento.key.toLowerCase()
      if (tecla === 'b') {
        evento.preventDefault()
        evento.stopPropagation()
        aplicarAcao('negrito')
        return
      }
      if (tecla === 'i') {
        evento.preventDefault()
        evento.stopPropagation()
        aplicarAcao('italico')
        return
      }
      if (tecla === 'k') {
        evento.preventDefault()
        evento.stopPropagation()
        aplicarAcao('link')
        return
      }
    }

    if (evento.key === 'Enter' && !evento.shiftKey) {
      evento.preventDefault()
      aoEnviar()
    }
  }

  return (
    <VStack align="stretch" gap="1.5">
      <Box
        rounded="2xl"
        bg="bg.subtle"
        borderWidth="1px"
        borderColor={invalido ? 'red.solid' : tokens.borda}
        transition="border-color 0.15s ease"
        _focusWithin={{
          borderColor: invalido ? 'red.solid' : tokens.destaque,
        }}
      >
        <HStack gap="0.5" px="2" pt="1.5" pb="1" flexWrap="wrap">
          {BOTOES_FORMATACAO.map((botao) => (
            <IconButton
              key={botao.acao}
              type="button"
              size="xs"
              variant="ghost"
              color="fg.muted"
              _hover={{ color: tokens.destaque, bg: tokens.suave }}
              aria-label={botao.rotulo}
              title={botao.dica}
              onMouseDown={(evento) => evento.preventDefault()}
              onClick={() => aplicarAcao(botao.acao)}
            >
              {botao.icone}
            </IconButton>
          ))}
        </HStack>

        <Separator borderColor="border.muted" />

        <HStack align="flex-end" gap="2" p="2">
          <Textarea
            ref={textareaRef}
            value={valor}
            onChange={(evento) => aoAlterar(evento.target.value)}
            onKeyDown={aoPressionarTecla}
            placeholder={placeholder}
            aria-label={ariaLabel}
            variant="subtle"
            bg="transparent"
            borderWidth="0"
            outline="none"
            _focusVisible={{ outline: 'none', boxShadow: 'none' }}
            autoresize
            maxH={maxH}
            minH="9"
            rows={1}
            resize="none"
            px="2"
            py="1.5"
            fontSize="sm"
            flex="1"
            autoFocus={autoFocus}
          />

          {acaoDireita}
        </HStack>
      </Box>

      {(rodapeEsquerda || rodapeDireita) && (
        <HStack justify="space-between" px="2" minH="4" gap="2" flexWrap="wrap">
          {rodapeEsquerda}
          {rodapeDireita}
        </HStack>
      )}
    </VStack>
  )
}

