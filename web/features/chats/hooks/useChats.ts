import { useQuery } from '@tanstack/react-query'
import { listarChats } from '../api'
import type { FiltrosListarChats } from '../types'
import { chavesChats } from './chavesChats'

export function useChats(filtros: FiltrosListarChats = {}) {
  return useQuery({
    queryKey: chavesChats.lista(filtros),
    queryFn: () => listarChats(filtros),
  })
}

