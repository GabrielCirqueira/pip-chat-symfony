import { toast } from '@/shared/ui/toaster'
import { type QueryKey, useMutation, useQueryClient } from '@tanstack/react-query'
import { alternarArquivamentoChat } from '../api'
import type { Chat, FiltrosListarChats, RespostaListaChats } from '../types'
import { extrairMensagemErroApi } from '../utils'
import { chavesChats } from './chavesChats'

interface ContextoArquivamento {
  listasAnteriores: Array<[QueryKey, RespostaListaChats | undefined]>
  chatAnterior?: Chat
}

export function useAlternarArquivamentoChat() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (uuid: string) => alternarArquivamentoChat(uuid),
    onMutate: async (uuid): Promise<ContextoArquivamento> => {
      await queryClient.cancelQueries({ queryKey: chavesChats.listas() })
      await queryClient.cancelQueries({ queryKey: chavesChats.detalhe(uuid) })

      const listasAnteriores = queryClient.getQueriesData<RespostaListaChats>({
        queryKey: chavesChats.listas(),
      })
      const chatAnterior = queryClient.getQueryData<Chat>(chavesChats.detalhe(uuid))
      const agora = new Date().toISOString()

      for (const [chave, atual] of listasAnteriores) {
        if (!atual) continue
        const filtros = (chave[2] as FiltrosListarChats | undefined) ?? {}
        const alvo = atual.data.find((chat) => chat.uuid === uuid)
        if (!alvo) continue

        const proximoArquivado = !alvo.arquivado
        const deveRemoverDaLista =
          (proximoArquivado && !filtros.incluirArquivados && !filtros.somenteArquivados) ||
          (!proximoArquivado && Boolean(filtros.somenteArquivados))

        queryClient.setQueryData<RespostaListaChats>(chave, {
          ...atual,
          total: deveRemoverDaLista ? Math.max(0, atual.total - 1) : atual.total,
          data: deveRemoverDaLista
            ? atual.data.filter((chat) => chat.uuid !== uuid)
            : atual.data.map((chat) =>
                chat.uuid === uuid
                  ? {
                      ...chat,
                      arquivado: proximoArquivado,
                      arquivadoEm: proximoArquivado ? agora : null,
                    }
                  : chat
              ),
        })
      }

      if (chatAnterior) {
        const proximoArquivado = !chatAnterior.arquivado
        queryClient.setQueryData<Chat>(chavesChats.detalhe(uuid), {
          ...chatAnterior,
          arquivado: proximoArquivado,
          arquivadoEm: proximoArquivado ? agora : null,
        })
      }

      return { listasAnteriores, chatAnterior }
    },
    onSuccess: (chatAtualizado) => {
      queryClient.setQueryData(chavesChats.detalhe(chatAtualizado.uuid), chatAtualizado)
      queryClient.invalidateQueries({ queryKey: chavesChats.listas() })
      toast.success(chatAtualizado.arquivado ? 'Chat arquivado.' : 'Chat restaurado.')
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
      toast.danger(
        extrairMensagemErroApi(erro, 'Não foi possível atualizar o arquivamento do chat.')
      )
    },
  })
}

