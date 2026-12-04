import { api } from '@/config/api'
import type { RespostaPaginada } from '@/shared/types'
import type { FiltrosBusca, ResultadoBusca } from './types'

export async function buscarMensagens(
  filtros: FiltrosBusca
): Promise<RespostaPaginada<ResultadoBusca>> {
  const params: Record<string, string | number | boolean> = {}

  if (filtros.q) params.q = filtros.q
  if (filtros.etiqueta) params.etiqueta = filtros.etiqueta
  if (filtros.chat) params.chat = filtros.chat
  if (filtros.fixadas !== undefined) params.fixadas = filtros.fixadas
  if (filtros.de) params.de = filtros.de
  if (filtros.ate) params.ate = filtros.ate
  if (filtros.pagina) params.pagina = filtros.pagina
  if (filtros.porPagina) params.porPagina = filtros.porPagina

  const { data } = await api.get<RespostaPaginada<ResultadoBusca>>('/api/v1/busca', { params })
  return data
}
