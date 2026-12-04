import { toast } from '@/shared/ui/toaster'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { moverMensagem } from '../api'
import { extrairMensagemErroApi } from '../utils'
import { chavesChats } from './chavesChats'

export function useMoverMensagem(chatUuidOrigem: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: { mensagemUuid: string; chatUuidDestino: string }) =>
      moverMensagem(input.mensagemUuid, { chat: input.chatUuidDestino }),
    onSuccess: (_mensagem, { chatUuidDestino }) => {
      queryClient.invalidateQueries({ queryKey: chavesChats.mensagens(chatUuidOrigem) })
      queryClient.invalidateQueries({ queryKey: chavesChats.mensagens(chatUuidDestino) })
      queryClient.invalidateQueries({ queryKey: chavesChats.detalhe(chatUuidOrigem) })
      queryClient.invalidateQueries({ queryKey: chavesChats.detalhe(chatUuidDestino) })
      queryClient.invalidateQueries({ queryKey: chavesChats.listas() })
      toast.success('Mensagem movida com sucesso.')
    },
    onError: (erro) => {
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível mover a mensagem.'))
    },
  })
}
