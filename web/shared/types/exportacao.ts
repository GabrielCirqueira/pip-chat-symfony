import type { ValorCorChat } from '@/shared/utils'

export interface MensagemExportadaV2 {
  uuid: string
  idOrigem: string | null
  conteudo: string
  fixada: boolean
  editadaEm: string | null
  criadoEm: string
  atualizadoEm: string
  etiquetas: string[]
}

export interface ChatExportadoV2 {
  uuid: string
  idOrigem: string | null
  titulo: string
  cor: ValorCorChat
  emoji: string
  fixado: boolean
  arquivado: boolean
  arquivadoEm: string | null
  ultimaAtividadeEm: string
  criadoEm: string
  atualizadoEm: string
  mensagens: MensagemExportadaV2[]
}

export interface BackupPipChatV2 {
  versao: 2
  exportadoEm: string
  chats: ChatExportadoV2[]
}
