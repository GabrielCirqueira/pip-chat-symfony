import { toast } from '@/shared/ui/toaster'
import { type InfiniteData, useQueryClient } from '@tanstack/react-query'
import { useCallback, useRef } from 'react'
import { excluirMensagem } from '../api'
import type { Chat, Mensagem, RespostaCursorMensagens } from '../types'
import { extrairMensagemErroApi } from '../utils'
import { chavesChats } from './chavesChats'

const JANELA_DESFAZER_MS = 5000

export function useExcluirMensagemComDesfazer(chatUuid: string) {
  const queryClient = useQueryClient()
  const timersPendentesRef = useRef<Map<string, number>>(new Map())

  const excluir = useCallback(
    (mensagem: Mensagem) => {
      const chaveMensagens = chavesChats.mensagens(chatUuid)
      const chaveChat = chavesChats.detalhe(chatUuid)

      const mensagensAnteriores =
        queryClient.getQueryData<InfiniteData<RespostaCursorMensagens>>(chaveMensagens)
      const chatAnterior = queryClient.getQueryData<Chat>(chaveChat)

      const timerAnterior = timersPendentesRef.current.get(mensagem.uuid)
      if (timerAnterior !== undefined) {
        window.clearTimeout(timerAnterior)
        timersPendentesRef.current.delete(mensagem.uuid)
      }

      queryClient.setQueryData<InfiniteData<RespostaCursorMensagens>>(chaveMensagens, (atual) => {
        if (!atual) return atual
        return {
          ...atual,
          pages: atual.pages.map((pagina) => ({
            ...pagina,
            itens: pagina.itens.filter((item) => item.uuid !== mensagem.uuid),
          })),
        }
      })

      if (chatAnterior) {
        queryClient.setQueryData<Chat>(chaveChat, {
          ...chatAnterior,
          totalMensagens: Math.max(0, chatAnterior.totalMensagens - 1),
        })
      }

      const restaurar = () => {
        const timerAtivo = timersPendentesRef.current.get(mensagem.uuid)
        if (timerAtivo !== undefined) {
          window.clearTimeout(timerAtivo)
          timersPendentesRef.current.delete(mensagem.uuid)
        }

        if (mensagensAnteriores) {
          queryClient.setQueryData(chaveMensagens, mensagensAnteriores)
        }
        if (chatAnterior) {
          queryClient.setQueryData(chaveChat, chatAnterior)
        }
        toast.success('Exclusão desfeita.')
      }

      const idTimer = window.setTimeout(async () => {
        timersPendentesRef.current.delete(mensagem.uuid)

        try {
          await excluirMensagem(chatUuid, mensagem.uuid)
          queryClient.invalidateQueries({ queryKey: chaveChat })
          queryClient.invalidateQueries({ queryKey: chavesChats.listas() })
        } catch (erro) {
          if (mensagensAnteriores) {
            queryClient.setQueryData(chaveMensagens, mensagensAnteriores)
          }
          if (chatAnterior) {
            queryClient.setQueryData(chaveChat, chatAnterior)
          }
          toast.danger(extrairMensagemErroApi(erro, 'Não foi possível excluir a mensagem.'))
        }
      }, JANELA_DESFAZER_MS)

      timersPendentesRef.current.set(mensagem.uuid, idTimer)
      toast.desfazer('Mensagem excluída.', restaurar, JANELA_DESFAZER_MS)
    },
    [chatUuid, queryClient]
  )

  return { excluir }
}
