import { toast } from '@/shared/ui/toaster'
import { extrairMensagemErroApi } from '@/shared/utils'
import { useAuthStore } from '@/stores'
import { useMutation } from '@tanstack/react-query'
import { alterarSenha, renovarSessao } from '../api'
import type { AlterarSenhaInput } from '../types'

export function useAlterarSenha() {
  const username = useAuthStore((s) => s.usuario?.username ?? '')
  const setToken = useAuthStore((s) => s.setToken)

  return useMutation({
    mutationFn: async (input: AlterarSenhaInput) => {
      await alterarSenha(input)
      return renovarSessao(username, input.novaSenha)
    },
    onSuccess: (sessao) => {
      setToken(sessao.token, sessao.refresh_token)
      toast.success('Senha alterada. As outras sessões foram encerradas.')
    },
    onError: (erro) => {
      toast.danger(extrairMensagemErroApi(erro, 'Não foi possível alterar a senha.'))
    },
  })
}
