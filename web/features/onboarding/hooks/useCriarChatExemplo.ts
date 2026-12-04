import { chavesChats } from '@/features/chats/hooks'
import { toast } from '@/shared/ui/toaster'
import { extrairMensagemErroApi } from '@/shared/utils'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { criarChatExemplo } from '../api'

export function useCriarChatExemplo() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: criarChatExemplo,
    onSuccess: (chat) => {
      queryClient.invalidateQueries({ queryKey: chavesChats.listas() })
      queryClient.invalidateQueries({ queryKey: ['etiquetas'] })
      navigate(`/app/chats/${chat.uuid}`)
    },
    onError: (erro) => {
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível criar o chat de exemplo.'))
    },
  })
}
