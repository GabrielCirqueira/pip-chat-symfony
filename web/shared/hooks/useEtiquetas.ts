import { listarEtiquetas } from '@/shared/api/etiquetas'
import { useQuery } from '@tanstack/react-query'

const TEMPO_DESEMPATE_ETIQUETAS = 60_000

export function useEtiquetas() {
  return useQuery({
    queryKey: ['etiquetas'],
    queryFn: listarEtiquetas,
    staleTime: TEMPO_DESEMPATE_ETIQUETAS,
  })
}
