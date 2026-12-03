import type { RespostaPaginada } from '@/shared/types'
import type { ValorCorChat } from '@/shared/utils'

export type CorChat = ValorCorChat

export type OrdenacaoChat = 'atividade' | 'criacao' | 'alfabetica'

export interface UltimaMensagemResumo {
  uuid: string
  conteudo: string
  criadoEm: string
}

export interface Chat {
  uuid: string
  titulo: string
  cor: CorChat
  emoji: string
  fixado: boolean
  arquivado: boolean
  arquivadoEm: string | null
  ultimaAtividadeEm: string
  criadoEm: string
  atualizadoEm: string
  idOrigem: string | null
  totalMensagens: number
  ultimaMensagem: UltimaMensagemResumo | null
}

export interface FiltrosListarChats {
  ordenacao?: OrdenacaoChat
  incluirArquivados?: boolean
  somenteArquivados?: boolean
  pagina?: number
  porPagina?: number
}

export interface CriarChatInput {
  titulo: string
  cor: CorChat
  emoji: string
  idOrigem?: string | null
}

export interface EditarChatInput {
  titulo: string
  cor: CorChat
  emoji: string
}

export type RespostaListaChats = RespostaPaginada<Chat>

export interface Mensagem {
  uuid: string
  chatUuid: string
  conteudo: string
  fixada: boolean
  editada: boolean
  editadaEm: string | null
  criadoEm: string
  atualizadoEm: string
  idOrigem: string | null
}

export interface RespostaCursorMensagens {
  itens: Mensagem[]
  proximoCursor: string | null
  temMais: boolean
  limite: number
}

export interface CriarMensagemInput {
  conteudo: string
  idOrigem?: string | null
}

export interface EditarMensagemInput {
  conteudo: string
}
export interface Mensagem {
  uuid: string
  chatUuid: string
  conteudo: string
  fixada: boolean
  editada: boolean
  editadaEm: string | null
  criadoEm: string
  atualizadoEm: string
  idOrigem: string | null
}

export interface RespostaCursorMensagens {
  itens: Mensagem[]
  proximoCursor: string | null
  temMais: boolean
  limite: number
}

export interface CriarMensagemInput {
  conteudo: string
  idOrigem?: string | null
}

export interface EditarMensagemInput {
  conteudo: string
}
