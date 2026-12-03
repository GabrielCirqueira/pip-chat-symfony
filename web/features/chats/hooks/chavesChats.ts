import type { FiltrosListarChats } from '../types'

export const chavesChats = {
  tudo: ['chats'] as const,
  listas: () => ['chats', 'lista'] as const,
  lista: (filtros: FiltrosListarChats) => ['chats', 'lista', filtros] as const,
  detalhes: () => ['chats', 'detalhe'] as const,
  detalhe: (uuid: string) => ['chats', 'detalhe', uuid] as const,
  mensagens: (chatUuid: string) => ['chats', 'mensagens', chatUuid] as const,
}
