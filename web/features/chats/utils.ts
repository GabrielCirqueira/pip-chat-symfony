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

/**
 * Formata apenas a hora (HH:mm) de uma data ISO.
 */
export function formatarHoraMensagem(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

/**
 * Retorna a chave de calendário local (YYYY-MM-DD) para agrupar mensagens por dia.
 */
export function chaveDiaMensagem(iso: string): string {
  const data = new Date(iso)
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

/**
 * Formata o separador de data ("Hoje", "Ontem" ou dia/mês) para a lista de mensagens.
 */
export function formatarRotuloDia(iso: string): string {
  const data = new Date(iso)
  const hoje = new Date()
  const ontem = new Date()
  ontem.setDate(hoje.getDate() - 1)

  const chave = chaveDiaMensagem(iso)
  if (chave === chaveDiaMensagem(hoje.toISOString())) {
    return 'Hoje'
  }
  if (chave === chaveDiaMensagem(ontem.toISOString())) {
    return 'Ontem'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: data.getFullYear() !== hoje.getFullYear() ? 'numeric' : undefined,
  }).format(data)
}
/**
 * Formata apenas a hora (HH:mm) de uma data ISO.
 */
export function formatarHoraMensagem(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

/**
 * Retorna a chave de calendário local (YYYY-MM-DD) para agrupar mensagens por dia.
 */
export function chaveDiaMensagem(iso: string): string {
  const data = new Date(iso)
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

/**
 * Formata o separador de data ("Hoje", "Ontem" ou dia/mês) para a lista de mensagens.
 */
export function formatarRotuloDia(iso: string): string {
  const data = new Date(iso)
  const hoje = new Date()
  const ontem = new Date()
  ontem.setDate(hoje.getDate() - 1)

  const chave = chaveDiaMensagem(iso)
  if (chave === chaveDiaMensagem(hoje.toISOString())) {
    return 'Hoje'
  }
  if (chave === chaveDiaMensagem(ontem.toISOString())) {
    return 'Ontem'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: data.getFullYear() !== hoje.getFullYear() ? 'numeric' : undefined,
  }).format(data)
}
