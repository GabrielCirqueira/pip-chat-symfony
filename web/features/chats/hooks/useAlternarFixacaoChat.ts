import { toast } from '@/shared/ui/toaster'
import { type QueryKey, useMutation, useQueryClient } from '@tanstack/react-query'
import { alternarFixacaoChat } from '../api'
import type { Chat, RespostaListaChats } from '../types'
import { extrairMensagemErroApi } from '../utils'
import { chavesChats } from './chavesChats'

interface ContextoFixacaoChat {
  listasAnteriores: Array<[QueryKey, RespostaListaChats | undefined]>
  chatAnterior?: Chat
}

export function useAlternarFixacaoChat() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (uuid: string) => alternarFixacaoChat(uuid),
    onMutate: async (uuid): Promise<ContextoFixacaoChat> => {
      await queryClient.cancelQueries({ queryKey: chavesChats.listas() })
      await queryClient.cancelQueries({ queryKey: chavesChats.detalhe(uuid) })

      const listasAnteriores = queryClient.getQueriesData<RespostaListaChats>({
        queryKey: chavesChats.listas(),
      })
      const chatAnterior = queryClient.getQueryData<Chat>(chavesChats.detalhe(uuid))

      queryClient.setQueriesData<RespostaListaChats>(
        { queryKey: chavesChats.listas() },
        (atual) => {
          if (!atual) return atual
          return {
            ...atual,
            data: atual.data.map((chat) =>
              chat.uuid === uuid ? { ...chat, fixado: !chat.fixado } : chat
            ),
          }
        }
      )

      if (chatAnterior) {
        queryClient.setQueryData<Chat>(chavesChats.detalhe(uuid), {
          ...chatAnterior,
          fixado: !chatAnterior.fixado,
        })
      }

      return { listasAnteriores, chatAnterior }
    },
    onSuccess: (chatAtualizado) => {
      queryClient.setQueryData(chavesChats.detalhe(chatAtualizado.uuid), chatAtualizado)
      queryClient.invalidateQueries({ queryKey: chavesChats.listas() })
      toast.success(chatAtualizado.fixado ? 'Chat fixado.' : 'Chat desafixado.')
    },
    onError: (erro, uuid, contexto) => {
      if (contexto) {
        for (const [chave, dados] of contexto.listasAnteriores) {
          queryClient.setQueryData(chave, dados)
        }
        if (contexto.chatAnterior) {
          queryClient.setQueryData(chavesChats.detalhe(uuid), contexto.chatAnterior)
        }
      }
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível atualizar a fixação do chat.'))
    },
  })
}
