import { toast } from '@/shared/ui/toaster'
import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query'
import { criarMensagem } from '../api'
import type { Chat, CriarMensagemInput, Mensagem, RespostaCursorMensagens } from '../types'
import { extrairMensagemErroApi } from '../utils'
import { chavesChats } from './chavesChats'

interface ContextoEnvio {
  mensagensAnteriores?: InfiniteData<RespostaCursorMensagens>
  chatAnterior?: Chat
  uuidTemporario: string
}

export function useEnviarMensagem(chatUuid: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CriarMensagemInput) => criarMensagem(chatUuid, input),
    onMutate: async (input): Promise<ContextoEnvio> => {
      const chaveMensagens = chavesChats.mensagens(chatUuid)
      const chaveChat = chavesChats.detalhe(chatUuid)

      await queryClient.cancelQueries({ queryKey: chaveMensagens })

      const mensagensAnteriores =
        queryClient.getQueryData<InfiniteData<RespostaCursorMensagens>>(chaveMensagens)
      const chatAnterior = queryClient.getQueryData<Chat>(chaveChat)

      const agora = new Date().toISOString()
      const uuidTemporario = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

      const mensagemOtimista: Mensagem = {
        uuid: uuidTemporario,
        chatUuid,
        conteudo: input.conteudo,
        fixada: false,
        editada: false,
        editadaEm: null,
        criadoEm: agora,
        atualizadoEm: agora,
        idOrigem: input.idOrigem ?? null,
      }

      queryClient.setQueryData<InfiniteData<RespostaCursorMensagens>>(chaveMensagens, (atual) => {
        if (!atual || atual.pages.length === 0) {
          return {
            pageParams: [null],
            pages: [
              {
                itens: [mensagemOtimista],
                proximoCursor: null,
                temMais: false,
                limite: 30,
              },
            ],
          }
        }

        const paginas = atual.pages.map((pagina, indice) =>
          indice === 0 ? { ...pagina, itens: [mensagemOtimista, ...pagina.itens] } : pagina
        )

        return { ...atual, pages: paginas }
      })

      if (chatAnterior) {
        queryClient.setQueryData<Chat>(chaveChat, {
          ...chatAnterior,
          totalMensagens: chatAnterior.totalMensagens + 1,
          ultimaAtividadeEm: agora,
          ultimaMensagem: {
            uuid: uuidTemporario,
            conteudo: input.conteudo,
            criadoEm: agora,
          },
        })
      }

      return { mensagensAnteriores, chatAnterior, uuidTemporario }
    },
    onSuccess: (mensagemCriada, _input, contexto) => {
      const chaveMensagens = chavesChats.mensagens(chatUuid)

      queryClient.setQueryData<InfiniteData<RespostaCursorMensagens>>(chaveMensagens, (atual) => {
        if (!atual) return atual
        return {
          ...atual,
          pages: atual.pages.map((pagina) => ({
            ...pagina,
            itens: pagina.itens.map((item) =>
              item.uuid === contexto?.uuidTemporario ? mensagemCriada : item
            ),
          })),
        }
      })

      queryClient.invalidateQueries({ queryKey: chavesChats.detalhe(chatUuid) })
      queryClient.invalidateQueries({ queryKey: chavesChats.listas() })
    },
    onError: (erro, _input, contexto) => {
      if (contexto?.mensagensAnteriores) {
        queryClient.setQueryData(chavesChats.mensagens(chatUuid), contexto.mensagensAnteriores)
      }
      if (contexto?.chatAnterior) {
        queryClient.setQueryData(chavesChats.detalhe(chatUuid), contexto.chatAnterior)
      }
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível enviar a mensagem.'))
    },
  })
}
