import { toast } from '@/shared/ui/toaster'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { criarChat } from '../api'
import type { CriarChatInput } from '../types'
import { extrairMensagemErroApi } from '../utils'
import { chavesChats } from './chavesChats'

export function useCriarChat() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CriarChatInput) => criarChat(input),
    onSuccess: (chatCriado) => {
      queryClient.setQueryData(chavesChats.detalhe(chatCriado.uuid), chatCriado)
      queryClient.invalidateQueries({ queryKey: chavesChats.listas() })
      toast.success('Chat criado com sucesso.')
    },
    onError: (erro) => {
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível criar o chat.'))
    },
  })
}
