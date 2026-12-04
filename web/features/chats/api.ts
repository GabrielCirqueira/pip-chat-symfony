import { api } from '@/config/api'
import type { RespostaApi } from '@/shared/types'
import type {
  Chat,
  CriarChatInput,
  CriarMensagemInput,
  EditarChatInput,
  EditarMensagemInput,
  FiltrosListarChats,
  Mensagem,
  MoverMensagemInput,
  RespostaCursorMensagens,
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

export async function alternarFixacaoChat(uuid: string): Promise<Chat> {
  const { data } = await api.patch<RespostaApi<Chat>>(`/api/v1/chats/${uuid}/fixar`)
  return data.data
}

export async function alternarArquivamentoChat(uuid: string): Promise<Chat> {
  const { data } = await api.patch<RespostaApi<Chat>>(`/api/v1/chats/${uuid}/arquivar`)
  return data.data
}

export async function listarMensagens(
  chatUuid: string,
  antesDe: string | null = null,
  limite = 30
): Promise<RespostaCursorMensagens> {
  const params: Record<string, string | number> = { limite }
  if (antesDe) {
    params.antesDe = antesDe
  }
  const { data } = await api.get<RespostaApi<RespostaCursorMensagens>>(
    `/api/v1/chats/${chatUuid}/mensagens`,
    { params }
  )
  return data.data
}

export async function criarMensagem(
  chatUuid: string,
  input: CriarMensagemInput
): Promise<Mensagem> {
  const { data } = await api.post<RespostaApi<Mensagem>>(
    `/api/v1/chats/${chatUuid}/mensagens`,
    input
  )
  return data.data
}

export async function editarMensagem(
  chatUuid: string,
  mensagemUuid: string,
  input: EditarMensagemInput
): Promise<Mensagem> {
  const { data } = await api.put<RespostaApi<Mensagem>>(
    `/api/v1/chats/${chatUuid}/mensagens/${mensagemUuid}`,
    input
  )
  return data.data
}

export async function excluirMensagem(chatUuid: string, mensagemUuid: string): Promise<void> {
  await api.delete(`/api/v1/chats/${chatUuid}/mensagens/${mensagemUuid}`)
}

export async function alternarFixacaoMensagem(
  chatUuid: string,
  mensagemUuid: string
): Promise<Mensagem> {
  const { data } = await api.patch<RespostaApi<Mensagem>>(
    `/api/v1/chats/${chatUuid}/mensagens/${mensagemUuid}/fixar`
  )
  return data.data
}

export async function alternarChecklistMensagem(
  mensagemUuid: string,
  indice: number
): Promise<Mensagem> {
  const { data } = await api.patch<RespostaApi<Mensagem>>(
    `/api/v1/mensagens/${mensagemUuid}/checklist`,
    { indice }
  )
  return data.data
}

export async function moverMensagem(
  mensagemUuid: string,
  input: MoverMensagemInput
): Promise<Mensagem> {
  const { data } = await api.post<RespostaApi<Mensagem>>(
    `/api/v1/mensagens/${mensagemUuid}/mover`,
    input
  )
  return data.data
}
