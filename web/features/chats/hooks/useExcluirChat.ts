import { toast } from '@/shared/ui/toaster'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { excluirChat } from '../api'
import { extrairMensagemErroApi } from '../utils'
import { chavesChats } from './chavesChats'

export function useExcluirChat() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (uuid: string) => excluirChat(uuid),
    onSuccess: (_resultado, uuid) => {
      queryClient.removeQueries({ queryKey: chavesChats.detalhe(uuid) })
      queryClient.invalidateQueries({ queryKey: chavesChats.listas() })
      toast.success('Chat excluído.')
    },
    onError: (erro) => {
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível excluir o chat.'))
    },
  })
}
