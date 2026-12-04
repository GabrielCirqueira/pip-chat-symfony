import { api } from '@/config/api'
import type { RespostaApi } from '@/shared/types'
import type { BackupPipChatV2 } from '@/shared/types/exportacao'

export async function exportarTodosDados(): Promise<BackupPipChatV2> {
  const { data } = await api.get<RespostaApi<BackupPipChatV2>>('/api/v1/exportacao')
  return data.data
}

export async function exportarChat(uuid: string): Promise<BackupPipChatV2> {
  const { data } = await api.get<RespostaApi<BackupPipChatV2>>(`/api/v1/chats/${uuid}/exportacao`)
  return data.data
}
