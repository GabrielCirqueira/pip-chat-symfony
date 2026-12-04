import type { CorChat } from '@/features/chats/types'
import type { EtiquetaResumo } from '@/shared/types'

export interface ChatResumoBusca {
  uuid: string
  titulo: string
  cor: CorChat
  emoji: string
}

export interface ResultadoBusca {
  uuid: string
  chatUuid: string
  trecho: string
  criadoEm: string
  fixada: boolean
  editada: boolean
  etiquetas: EtiquetaResumo[]
  chat: ChatResumoBusca
}

export interface FiltrosBusca {
  q?: string
  etiqueta?: string
  chat?: string
  fixadas?: boolean
  de?: string
  ate?: string
  pagina?: number
  porPagina?: number
}
