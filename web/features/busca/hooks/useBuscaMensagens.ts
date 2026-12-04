import { useDebounce } from '@/shared/hooks'
import { useQuery } from '@tanstack/react-query'
import { buscarMensagens } from '../api'
import type { FiltrosBusca } from '../types'
import { temCriterioBusca } from '../utils'

const TEMPO_DEBOUNCE_BUSCA = 400
const POR_PAGINA_PADRAO = 20

export function useBuscaMensagens(filtros: FiltrosBusca) {
  const qDebounced = useDebounce(filtros.q ?? '', TEMPO_DEBOUNCE_BUSCA)

  const filtrosEfetivos: FiltrosBusca = { ...filtros, q: qDebounced || undefined }

  return useQuery({
    queryKey: ['busca', 'mensagens', filtrosEfetivos],
    queryFn: () => buscarMensagens({ ...filtrosEfetivos, porPagina: POR_PAGINA_PADRAO }),
    enabled: temCriterioBusca(filtrosEfetivos),
    placeholderData: (anterior) => anterior,
  })
}
