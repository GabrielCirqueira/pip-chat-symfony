import { toast } from '@/shared/ui/toaster'
import { extrairMensagemErroApi } from '@/shared/utils'
import { useAuthStore } from '@/stores'
import { useMutation } from '@tanstack/react-query'
import { concluirOnboarding } from '../api'

export function useConcluirOnboarding() {
  const atualizarUsuario = useAuthStore((s) => s.atualizarUsuario)

  return useMutation({
    mutationFn: concluirOnboarding,
    onSuccess: (usuario) => {
      atualizarUsuario(usuario)
    },
    onError: (erro) => {
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível fechar as boas-vindas.'))
    },
  })
}
