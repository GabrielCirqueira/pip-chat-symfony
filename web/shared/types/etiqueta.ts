export interface EtiquetaResumo {
  uuid: string
  nome: string
}

export interface Etiqueta extends EtiquetaResumo {
  totalMensagens: number
  criadoEm: string
}
