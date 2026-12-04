import { api } from '@/config/api'
import type { RespostaLogin } from '@/features/auth/types'
import type { RespostaApi, Usuario } from '@/shared/types'
import type { AlterarSenhaInput, AtualizarPerfilInput, ExcluirContaInput } from './types'

export async function atualizarPerfil(input: AtualizarPerfilInput): Promise<Usuario> {
  const { data } = await api.put<RespostaApi<Usuario>>('/api/v1/conta/perfil', input)
  return data.data
}

export async function alterarSenha(input: AlterarSenhaInput): Promise<void> {
  await api.put('/api/v1/conta/senha', input)
}

export async function renovarSessao(username: string, senha: string): Promise<RespostaLogin> {
  const { data } = await api.post<RespostaLogin>('/api/v1/auth/login', { username, senha })
  return data
}

export async function excluirConta(input: ExcluirContaInput): Promise<void> {
  await api.delete('/api/v1/conta', { data: input })
}
