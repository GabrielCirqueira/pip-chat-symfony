import { api } from '@/config/api'
import type { RespostaApi } from '@/shared/types'
import type { ImportarLotePayload, ResultadoImportacao } from './types'

export async function importarLoteChats(
  payload: ImportarLotePayload
): Promise<ResultadoImportacao> {
  const { data } = await api.post<RespostaApi<ResultadoImportacao>>('/api/v1/importacoes', payload)
  return data.data
}
