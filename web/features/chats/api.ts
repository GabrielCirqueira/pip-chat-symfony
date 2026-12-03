import { api } from '@/config/api'
import type { RespostaApi } from '@/shared/types'
import type {
  Chat,
  CriarChatInput,
  EditarChatInput,
  FiltrosListarChats,
  RespostaListaChats,
} from './types'

export async function listarChats(filtros: FiltrosListarChats = {}): Promise<RespostaListaChats> {
  const { data } = await api.get<RespostaListaChats>('/api/v1/chats', { params: filtros })
  return data
}

export async function buscarChat(uuid: string): Promise<Chat> {
  const { data } = await api.get<RespostaApi<Chat>>(`/api/v1/chats/${uuid}`)
  return data.data
}

export async function criarChat(input: CriarChatInput): Promise<Chat> {
  const { data } = await api.post<RespostaApi<Chat>>('/api/v1/chats', input)
  return data.data
}

export async function editarChat(uuid: string, input: EditarChatInput): Promise<Chat> {
  const { data } = await api.put<RespostaApi<Chat>>(`/api/v1/chats/${uuid}`, input)
  return data.data
}

export async function excluirChat(uuid: string): Promise<void> {
  await api.delete(`/api/v1/chats/${uuid}`)
}

