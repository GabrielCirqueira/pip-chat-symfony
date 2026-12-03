import type { RespostaErro } from '@/shared/types'
import axios from 'axios'

const SETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000
const formatadorRelativo = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })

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
 * Formata uma data ISO em tempo relativo curto em português.
 */
export function formatarAtividadeRelativa(iso: string): string {
  const data = new Date(iso)
  const diferencaSegundos = Math.round((data.getTime() - Date.now()) / 1000)
  const absoluto = Math.abs(diferencaSegundos)

  if (absoluto < 60) {
    return 'agora'
  }
  if (absoluto < 3600) {
    return formatadorRelativo.format(Math.round(diferencaSegundos / 60), 'minute')
  }
  if (absoluto < 86400) {
    return formatadorRelativo.format(Math.round(diferencaSegundos / 3600), 'hour')
  }
  if (absoluto < 604800) {
    return formatadorRelativo.format(Math.round(diferencaSegundos / 86400), 'day')
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  }).format(data)
}

/**
 * Indica se a data ISO ocorreu nos últimos 7 dias.
 */
export function isDentroDosUltimosSeteDias(iso: string): boolean {
  const timestamp = new Date(iso).getTime()
  if (Number.isNaN(timestamp)) {
    return false
  }
  return Date.now() - timestamp <= SETE_DIAS_MS
}

/**
 * Formata a contagem de notas no singular ou plural.
 */
export function formatarContagemNotas(total: number): string {
  return total === 1 ? '1 nota' : `${total} notas`
}

