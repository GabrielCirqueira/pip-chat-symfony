import { toast } from '@/shared/ui/toaster'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { editarChat } from '../api'
import type { EditarChatInput } from '../types'
import { extrairMensagemErroApi } from '../utils'
import { chavesChats } from './chavesChats'

interface ParametrosEditarChat {
  uuid: string
  input: EditarChatInput
}

export function useEditarChat() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ uuid, input }: ParametrosEditarChat) => editarChat(uuid, input),
    onSuccess: (chatAtualizado) => {
      queryClient.setQueryData(chavesChats.detalhe(chatAtualizado.uuid), chatAtualizado)
      queryClient.invalidateQueries({ queryKey: chavesChats.listas() })
      toast.success('Chat atualizado.')
    },
    onError: (erro) => {
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível atualizar o chat.'))
    },
  })
}
