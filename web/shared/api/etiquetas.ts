import { api } from '@/config/api'
import type { Etiqueta, RespostaApi } from '@/shared/types'

export async function listarEtiquetas(): Promise<Etiqueta[]> {
  const { data } = await api.get<RespostaApi<Etiqueta[]>>('/api/v1/etiquetas')
  return data.data
}
