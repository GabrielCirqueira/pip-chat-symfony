import { chavesChats } from '@/features/chats/hooks'
import type { RespostaErro } from '@/shared/types'
import { toast } from '@/shared/ui/toaster'
import { useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { useCallback, useState } from 'react'
import { importarLoteChats } from '../api'
import type {
  ChatNormalizado,
  FalhaImportacao,
  ProgressoImportacao,
  ResultadoImportacao,
} from '../types'
import { dividirChatsEmLotes } from '../utils'

function extrairMensagemErro(erro: unknown): string {
  if (axios.isAxiosError<RespostaErro>(erro) && erro.response?.data?.error) {
    return erro.response.data.error
  }
  if (erro instanceof Error && erro.message) {
    return erro.message
  }
  return 'Não foi possível enviar o lote de importação.'
}

function criarResultadoVazio(): ResultadoImportacao {
  return {
    chatsCriados: 0,
    chatsExistentes: 0,
    chatsIgnorados: 0,
    mensagensCriadas: 0,
    mensagensExistentes: 0,
    mensagensIgnoradas: 0,
    falhas: [],
  }
}

export function useImportarBackup() {
  const queryClient = useQueryClient()
  const [importando, setImportando] = useState(false)
  const [progresso, setProgresso] = useState<ProgressoImportacao | null>(null)
  const [resultado, setResultado] = useState<ResultadoImportacao | null>(null)
  const [chatsComFalha, setChatsComFalha] = useState<ChatNormalizado[]>([])

  const limpar = useCallback(() => {
    setProgresso(null)
    setResultado(null)
    setChatsComFalha([])
  }, [])

  const executar = useCallback(
    async (chatsSelecionados: ChatNormalizado[]) => {
      if (chatsSelecionados.length === 0 || importando) return

      const lotes = dividirChatsEmLotes(chatsSelecionados)
      const totalChats = chatsSelecionados.length
      const totalMensagens = chatsSelecionados.reduce((acc, chat) => acc + chat.mensagens.length, 0)
      const mapaChatsPorChave = new Map(
        chatsSelecionados.map((chat) => [chat.chaveLocal, chat] as const)
      )

      setImportando(true)
      setResultado(null)
      setChatsComFalha([])
      setProgresso({
        loteAtual: 0,
        totalLotes: lotes.length,
        chatsEnviados: 0,
        totalChats,
        mensagensEnviadas: 0,
        totalMensagens,
        percentual: 0,
      })

      const acumulado = criarResultadoVazio()
      const chavesFalhadas = new Set<string>()
      const chavesEnviadas = new Set<string>()
      let mensagensEnviadas = 0

      for (let indiceLote = 0; indiceLote < lotes.length; indiceLote++) {
        const lote = lotes[indiceLote]
        if (!lote) continue

        try {
          const resposta = await importarLoteChats(lote.payload)

          if (!lote.continuacaoDeChat) {
            acumulado.chatsCriados += resposta.chatsCriados
            acumulado.chatsExistentes += resposta.chatsExistentes
            acumulado.chatsIgnorados += resposta.chatsIgnorados
          }
          acumulado.mensagensCriadas += resposta.mensagensCriadas
          acumulado.mensagensExistentes += resposta.mensagensExistentes
          acumulado.mensagensIgnoradas += resposta.mensagensIgnoradas
          acumulado.falhas.push(...resposta.falhas)

          for (const falha of resposta.falhas) {
            if (falha.tipo === 'chat') {
              const chave = lote.chavesLocaisChats[falha.indice]
              if (chave) chavesFalhadas.add(chave)
            } else if (falha.tipo === 'mensagem') {
              const prefixo = falha.identificador.split(' · ')[0] ?? ''
              for (const chave of lote.chavesLocaisChats) {
                const chat = mapaChatsPorChave.get(chave)
                if (chat && (chat.titulo === prefixo || chat.idOrigem === prefixo)) {
                  chavesFalhadas.add(chave)
                }
              }
            }
          }
        } catch (erro) {
          const motivo = extrairMensagemErro(erro)
          if (!lote.continuacaoDeChat) {
            acumulado.chatsIgnorados += lote.payload.chats.length
          }

          for (const chave of lote.chavesLocaisChats) {
            chavesFalhadas.add(chave)
          }

          const falhaLote: FalhaImportacao = {
            tipo: 'lote',
            indice: indiceLote,
            identificador: `Lote ${indiceLote + 1} de ${lotes.length}`,
            motivo,
          }
          acumulado.falhas.push(falhaLote)
        }

        for (const chave of lote.chavesLocaisChats) {
          chavesEnviadas.add(chave)
        }
        mensagensEnviadas += lote.totalMensagens

        setProgresso({
          loteAtual: indiceLote + 1,
          totalLotes: lotes.length,
          chatsEnviados: chavesEnviadas.size,
          totalChats,
          mensagensEnviadas: Math.min(mensagensEnviadas, totalMensagens),
          totalMensagens,
          percentual: Math.round(((indiceLote + 1) / lotes.length) * 100),
        })
      }

      const listaFalhas: ChatNormalizado[] = []
      for (const chave of chavesFalhadas) {
        const chat = mapaChatsPorChave.get(chave)
        if (chat) listaFalhas.push(chat)
      }

      setChatsComFalha(listaFalhas)
      setResultado(acumulado)
      setImportando(false)

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: chavesChats.tudo }),
        queryClient.invalidateQueries({ queryKey: ['etiquetas'] }),
      ])

      if (acumulado.falhas.length === 0) {
        toast.success('Importação concluída sem falhas.')
      } else {
        toast.danger(`Importação finalizada com ${acumulado.falhas.length} falha(s).`)
      }
    },
    [importando, queryClient]
  )

  return {
    importando,
    progresso,
    resultado,
    chatsComFalha,
    executar,
    limpar,
  }
}
