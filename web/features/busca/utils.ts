export interface ParteTrecho {
  texto: string
  destacado: boolean
}

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function dividirTrechoParaDestaque(trecho: string, consulta: string): ParteTrecho[] {
  const termos = consulta
    .trim()
    .split(/\s+/)
    .filter((termo) => termo.length > 0)

  if (termos.length === 0) {
    return [{ texto: trecho, destacado: false }]
  }

  const padrao = new RegExp(`(${termos.map(escaparRegex).join('|')})`, 'gi')
  const partes = trecho.split(padrao)

  return partes
    .filter((parte) => parte !== '')
    .map((parte, indice) => ({
      texto: parte,
      destacado: indice % 2 === 1,
    }))
}

export function temCriterioBusca(filtros: {
  q?: string
  etiqueta?: string
  chat?: string
  fixadas?: boolean
  de?: string
  ate?: string
}): boolean {
  return Boolean(
    filtros.q ||
      filtros.etiqueta ||
      filtros.chat ||
      filtros.fixadas !== undefined ||
      filtros.de ||
      filtros.ate
  )
}
