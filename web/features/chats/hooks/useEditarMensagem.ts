import { toast } from '@/shared/ui/toaster'
import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query'
import { editarMensagem } from '../api'
import type { Mensagem, RespostaCursorMensagens } from '../types'
import { extrairMensagemErroApi } from '../utils'
import { chavesChats } from './chavesChats'

interface ParametrosEditarMensagem {
  mensagemUuid: string
  conteudo: string
}

interface ContextoEdicao {
  mensagensAnteriores?: InfiniteData<RespostaCursorMensagens>
}

export function useEditarMensagem(chatUuid: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ mensagemUuid, conteudo }: ParametrosEditarMensagem) =>
      editarMensagem(chatUuid, mensagemUuid, { conteudo }),
    onMutate: async ({ mensagemUuid, conteudo }): Promise<ContextoEdicao> => {
      const chaveMensagens = chavesChats.mensagens(chatUuid)
      await queryClient.cancelQueries({ queryKey: chaveMensagens })

      const mensagensAnteriores =
        queryClient.getQueryData<InfiniteData<RespostaCursorMensagens>>(chaveMensagens)
      const agora = new Date().toISOString()

      queryClient.setQueryData<InfiniteData<RespostaCursorMensagens>>(chaveMensagens, (atual) => {
        if (!atual) return atual
        return {
          ...atual,
          pages: atual.pages.map((pagina) => ({
            ...pagina,
            itens: pagina.itens.map((item) =>
              item.uuid === mensagemUuid
                ? { ...item, conteudo, editada: true, editadaEm: agora, atualizadoEm: agora }
                : item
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

      queryClient.invalidateQueries({ queryKey: chavesChats.detalhe(chatUuid) })
      queryClient.invalidateQueries({ queryKey: chavesChats.listas() })
      toast.success('Mensagem editada.')
    },
    onError: (erro, _variaveis, contexto) => {
      if (contexto?.mensagensAnteriores) {
        queryClient.setQueryData(chavesChats.mensagens(chatUuid), contexto.mensagensAnteriores)
      }
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível editar a mensagem.'))
    },
  })
}
