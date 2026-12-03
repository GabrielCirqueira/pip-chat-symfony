import { toast } from '@/shared/ui/toaster'
import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query'
import { alternarChecklistMensagem } from '../api'
import { alternarItemChecklistMarkdown } from '../markdownEditorUtils'
import type { Mensagem, RespostaCursorMensagens } from '../types'
import { extrairMensagemErroApi } from '../utils'
import { chavesChats } from './chavesChats'

interface ParametrosChecklist {
  mensagemUuid: string
  indice: number
}

interface ContextoChecklist {
  mensagensAnteriores?: InfiniteData<RespostaCursorMensagens>
}

export function useAlternarChecklistMensagem(chatUuid: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ mensagemUuid, indice }: ParametrosChecklist) =>
      alternarChecklistMensagem(mensagemUuid, indice),
    onMutate: async ({ mensagemUuid, indice }): Promise<ContextoChecklist> => {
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
              item.uuid === mensagemUuid
                ? { ...item, conteudo: alternarItemChecklistMarkdown(item.conteudo, indice) }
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
    },
    onError: (erro, _variaveis, contexto) => {
      if (contexto?.mensagensAnteriores) {
        queryClient.setQueryData(chavesChats.mensagens(chatUuid), contexto.mensagensAnteriores)
      }
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível atualizar o item do checklist.'))
    },
  })
}
