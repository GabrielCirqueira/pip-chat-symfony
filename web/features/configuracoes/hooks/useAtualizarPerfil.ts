import { toast } from '@/shared/ui/toaster'
import { extrairMensagemErroApi } from '@/shared/utils'
import { useAuthStore } from '@/stores'
import { useMutation } from '@tanstack/react-query'
import { atualizarPerfil } from '../api'

export function useAtualizarPerfil() {
  const atualizarUsuario = useAuthStore((s) => s.atualizarUsuario)

  return useMutation({
    mutationFn: atualizarPerfil,
    onSuccess: (usuario) => {
      atualizarUsuario(usuario)
      toast.success('Perfil atualizado.')
    },
    onError: (erro) => {
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível atualizar o perfil.'))
    },
  })
}
