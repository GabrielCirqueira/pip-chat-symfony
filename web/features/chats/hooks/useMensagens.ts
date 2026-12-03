import { useInfiniteQuery } from '@tanstack/react-query'
import { listarMensagens } from '../api'
import { chavesChats } from './chavesChats'

const LIMITE_POR_PAGINA = 30

export function useMensagens(chatUuid: string | undefined) {
  return useInfiniteQuery({
    queryKey: chavesChats.mensagens(chatUuid ?? ''),
    queryFn: ({ pageParam }) => listarMensagens(chatUuid ?? '', pageParam, LIMITE_POR_PAGINA),
    initialPageParam: null as string | null,
    getNextPageParam: (ultimaPagina) =>
      ultimaPagina.temMais ? ultimaPagina.proximoCursor : undefined,
    enabled: Boolean(chatUuid),
  })
}
