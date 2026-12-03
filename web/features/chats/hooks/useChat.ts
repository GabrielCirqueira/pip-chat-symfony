import { useQuery } from '@tanstack/react-query'
import { buscarChat } from '../api'
import { chavesChats } from './chavesChats'

export function useChat(uuid: string | undefined) {
  return useQuery({
    queryKey: chavesChats.detalhe(uuid ?? ''),
    queryFn: () => buscarChat(uuid ?? ''),
    enabled: Boolean(uuid),
  })
}

