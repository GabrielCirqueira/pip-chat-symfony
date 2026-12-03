import { toast } from '@/shared/ui/toaster'
import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query'
import { alternarFixacaoMensagem } from '../api'
import type { Mensagem, RespostaCursorMensagens } from '../types'
import { extrairMensagemErroApi } from '../utils'
import { chavesChats } from './chavesChats'

interface ContextoFixacaoMensagem {
  mensagensAnteriores?: InfiniteData<RespostaCursorMensagens>
}

export function useAlternarFixacaoMensagem(chatUuid: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (mensagemUuid: string) => alternarFixacaoMensagem(chatUuid, mensagemUuid),
    onMutate: async (mensagemUuid): Promise<ContextoFixacaoMensagem> => {
      const chaveMensagens = chavesChats.mensagens(chatUuid)
      await queryClient.cancelQueries({ queryKey: chaveMensagens })

      const mensagensAnteriores =
        queryClient.getQueryData<InfiniteData<RespostaCursorMensagens>>(chaveMensagens)

      queryClient.setQueryData<InfiniteData<RespostaCursorMensagens>>(chaveMensagens, (atual) => {
        if (!atual) return atual
        return {
          ...atual,
          pages: atual.pages.map((pagina) => ({
            ...pagina,
            itens: pagina.itens.map((item) =>
              item.uuid === mensagemUuid ? { ...item, fixada: !item.fixada } : item
            ),
          })),
        }
      })

      return { mensagensAnteriores }
    },
    onSuccess: (mensagemAtualizada: Mensagem) => {
      queryClient.setQueryData<InfiniteData<RespostaCursorMensagens>>(
        chavesChats.mensagens(chatUuid),
        (atual) => {
          if (!atual) return atual
          return {
            ...atual,
            pages: atual.pages.map((pagina) => ({
              ...pagina,
              itens: pagina.itens.map((item) =>
                item.uuid === mensagemAtualizada.uuid ? mensagemAtualizada : item
              ),
            })),
          }
        }
      )
      toast.success(mensagemAtualizada.fixada ? 'Mensagem fixada.' : 'Mensagem desafixada.')
    },
    onError: (erro, _mensagemUuid, contexto) => {
      if (contexto?.mensagensAnteriores) {
        queryClient.setQueryData(chavesChats.mensagens(chatUuid), contexto.mensagensAnteriores)
      }
      toast.danger(
        extrairMensagemErroApi(erro, 'Não foi possível atualizar a fixação da mensagem.')
      )
    },
  })
}

