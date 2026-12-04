import type { RespostaErro } from '@/shared/types'
import axios from 'axios'

/**
 * Extrai a mensagem de erro retornada pelo envelope da API ou usa o texto padrão.
 */
export function extrairMensagemErroApi(erro: unknown, padrao: string): string {
  if (axios.isAxiosError<RespostaErro>(erro) && erro.response?.data?.error) {
    return erro.response.data.error
  }
  return padrao
}

/**
 * Extrai os erros por campo devolvidos pela API em `details`.
 */
export function extrairErrosCamposApi(erro: unknown): Record<string, string> {
  if (axios.isAxiosError<RespostaErro>(erro) && erro.response?.data?.details) {
    return erro.response.data.details
  }
  return {}
}
