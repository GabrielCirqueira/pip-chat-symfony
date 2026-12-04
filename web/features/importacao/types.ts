import type { CorChat } from '@/features/chats/types'

export type FormatoBackup = 'v2' | 'pipchat-v1' | 'localstorage'

export interface MensagemNormalizada {
  chaveLocal: string
  conteudo: string
  idOrigem: string | null
  fixada: boolean
  editadaEm: string | null
  criadoEm: string | null
}

export interface ChatNormalizado {
  chaveLocal: string
  titulo: string
  cor: CorChat | null
  emoji: string | null
  idOrigem: string | null
  fixado: boolean
  arquivado: boolean
  arquivadoEm: string | null
  criadoEm: string | null
  ultimaAtividadeEm: string | null
  mensagens: MensagemNormalizada[]
}

export interface ProblemaNormalizacao {
  id: string
  identificador: string
  motivo: string
}

export interface PreviaBackupNormalizado {
  formato: FormatoBackup
  rotuloFormato: string
  exportadoEm: string | null
  chats: ChatNormalizado[]
  totalMensagens: number
  periodoInicio: string | null
  periodoFim: string | null
  problemas: ProblemaNormalizacao[]
}

export interface MensagemImportacaoPayload {
  conteudo: string
  idOrigem: string | null
  fixada: boolean
  editadaEm: string | null
  criadoEm: string | null
}

export interface ChatImportacaoPayload {
  titulo: string
  cor: CorChat | null
  emoji: string | null
  idOrigem: string | null
  fixado: boolean
  arquivado: boolean
  arquivadoEm: string | null
  criadoEm: string | null
  ultimaAtividadeEm: string | null
  mensagens: MensagemImportacaoPayload[]
}

export interface ImportarLotePayload {
  chats: ChatImportacaoPayload[]
  indiceCorInicial: number
}

export interface FalhaImportacao {
  tipo: 'chat' | 'mensagem' | 'lote'
  indice: number
  identificador: string
  motivo: string
}

export interface ResultadoImportacao {
  chatsCriados: number
  chatsExistentes: number
  chatsIgnorados: number
  mensagensCriadas: number
  mensagensExistentes: number
  mensagensIgnoradas: number
  falhas: FalhaImportacao[]
}

export interface ProgressoImportacao {
  loteAtual: number
  totalLotes: number
  chatsEnviados: number
  totalChats: number
  mensagensEnviadas: number
  totalMensagens: number
  percentual: number
}

export interface LoteEnvioImportacao {
  chavesLocaisChats: string[]
  payload: ImportarLotePayload
  totalMensagens: number
  /** Lote com a 2ª parte em diante de um chat fracionado: o chat já foi contado no primeiro lote. */
  continuacaoDeChat: boolean
}
