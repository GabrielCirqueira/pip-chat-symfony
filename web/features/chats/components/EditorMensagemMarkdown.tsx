import { useEtiquetas } from '@/shared/hooks'
import type { Etiqueta } from '@/shared/types'
import { corDoChat } from '@/shared/utils'
import {
  Box,
  Button,
  HStack,
  IconButton,
  Separator,
  Text,
  Textarea,
  VStack,
} from '@chakra-ui/react'
import { Bold, Italic, Link2, List, ListChecks } from 'lucide-react'
import { type KeyboardEvent, type ReactNode, useMemo, useRef, useState } from 'react'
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

interface SugestaoEtiqueta {
  inicio: number
  parcial: string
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

const PADRAO_SUGESTAO_ETIQUETA = /(?:^|\s)#([\p{L}\p{N}_-]{0,49})$/u
const LIMITE_SUGESTOES = 6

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
  const { data: etiquetas = [] } = useEtiquetas()
  const [sugestao, setSugestao] = useState<SugestaoEtiqueta | null>(null)
  const [indiceSugestao, setIndiceSugestao] = useState(0)

  const sugestoes = useMemo(() => {
    if (!sugestao) return []

    const parcial = sugestao.parcial.toLowerCase()

    return etiquetas
      .filter((etiqueta) => etiqueta.nome.startsWith(parcial))
      .slice(0, LIMITE_SUGESTOES)
  }, [sugestao, etiquetas])

  function atualizarSugestao(texto: string, cursor: number) {
    const casamento = PADRAO_SUGESTAO_ETIQUETA.exec(texto.slice(0, cursor))

    if (!casamento) {
      setSugestao(null)
      setIndiceSugestao(0)
      return
    }

    const parcial = casamento[1] ?? ''

    setSugestao({ inicio: cursor - parcial.length - 1, parcial })
    setIndiceSugestao(0)
  }

  function aplicarSugestao(etiqueta: Etiqueta) {
    if (!sugestao) return

    const posicaoFim = sugestao.inicio + sugestao.parcial.length + 1
    const proximoTexto = `${valor.slice(0, sugestao.inicio)}#${etiqueta.nome} ${valor.slice(posicaoFim)}`
    const novoCursor = sugestao.inicio + etiqueta.nome.length + 2

    setSugestao(null)
    aoAlterar(proximoTexto)

    window.requestAnimationFrame(() => {
      const atual = textareaRef.current
      if (!atual) return
      atual.focus()
      atual.setSelectionRange(novoCursor, novoCursor)
    })
  }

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

    if (evento.key === 'Escape') {
      if (sugestao) {
        evento.preventDefault()
        setSugestao(null)
        return
      }

      if (aoCancelar) {
        evento.preventDefault()
        aoCancelar()
        return
      }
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

    if (sugestao && sugestoes.length > 0) {
      if (evento.key === 'ArrowDown') {
        evento.preventDefault()
        setIndiceSugestao((atual) => (atual + 1) % sugestoes.length)
        return
      }
      if (evento.key === 'ArrowUp') {
        evento.preventDefault()
        setIndiceSugestao((atual) => (atual - 1 + sugestoes.length) % sugestoes.length)
        return
      }
    }

    if (evento.key === 'Enter' && !evento.shiftKey) {
      evento.preventDefault()

      const sugerida = sugestoes[indiceSugestao] ?? sugestoes[0]
      if (sugestao && sugerida) {
        aplicarSugestao(sugerida)
        return
      }

      aoEnviar()
    }
  }

  return (
    <VStack align="stretch" gap="1.5">
      <Box
        position="relative"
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
            onChange={(evento) => {
              const cursor = evento.target.selectionStart ?? evento.target.value.length
              atualizarSugestao(evento.target.value, cursor)
              aoAlterar(evento.target.value)
            }}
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

        {sugestao && sugestoes.length > 0 && (
          <Box
            position="absolute"
            bottom="calc(100% + 6px)"
            left="2"
            right="2"
            zIndex="dropdown"
            bg="bg.panel"
            borderWidth="1px"
            borderColor="border.muted"
            rounded="xl"
            shadow="lg"
            overflow="hidden"
          >
            <VStack align="stretch" gap="0.5" p="1" maxH="56" overflowY="auto">
              {sugestoes.map((etiqueta, indice) => (
                <Button
                  key={etiqueta.uuid}
                  type="button"
                  variant="ghost"
                  size="sm"
                  justifyContent="flex-start"
                  bg={indice === indiceSugestao ? 'bg.subtle' : 'transparent'}
                  aria-label={`Inserir etiqueta ${etiqueta.nome}`}
                  onMouseDown={(evento) => evento.preventDefault()}
                  onMouseEnter={() => setIndiceSugestao(indice)}
                  onClick={() => aplicarSugestao(etiqueta)}
                >
                  #{etiqueta.nome}
                  <Text as="span" ml="auto" fontSize="xs" color="fg.subtle">
                    {etiqueta.totalMensagens}
                  </Text>
                </Button>
              ))}
            </VStack>
          </Box>
        )}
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
