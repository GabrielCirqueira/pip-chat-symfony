import { useSair } from '@/features/auth'
import { toast } from '@/shared/ui/toaster'
import { extrairMensagemErroApi } from '@/shared/utils'
import { useMutation } from '@tanstack/react-query'
import { excluirConta } from '../api'

export function useExcluirConta() {
  const sair = useSair()

  return useMutation({
    mutationFn: excluirConta,
    onSuccess: () => {
      sair('/')
      toast.success('Sua conta e todos os seus dados foram excluídos.')
    },
    onError: (erro) => {
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível excluir a conta.'))
    },
  })
}
