export type { RespostaApi, RespostaErro, RespostaPaginada } from './api'
export type { Etiqueta, EtiquetaResumo } from './etiqueta'

export interface Usuario {
  id: number
  nomeCompleto: string
  username: string
  roles: string[]
  criadoEm: string
  onboardingConcluido?: boolean
}

export interface Paginacao {
  pagina: number
  porPagina: number
  total: number
  totalPaginas: number
}

export interface FiltrosBase {
  pagina?: number
  porPagina?: number
  busca?: string
}
