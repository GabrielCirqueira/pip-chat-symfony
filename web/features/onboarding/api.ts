import { api } from '@/config/api'
import type { Chat } from '@/features/chats/types'
import type { RespostaApi, Usuario } from '@/shared/types'

export async function concluirOnboarding(): Promise<Usuario> {
  const { data } = await api.post<RespostaApi<Usuario>>('/api/v1/onboarding/conclusao')
  return data.data
}

export async function criarChatExemplo(): Promise<Chat> {
  const { data } = await api.post<RespostaApi<Chat>>('/api/v1/onboarding/chat-exemplo')
  return data.data
}
