const formatadorRelativo = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })

function converterData(data: string | Date): Date {
  return typeof data === 'string' ? new Date(data) : data
}

/**
 * Formata uma string ISO ou Date para exibição no formato brasileiro.
 *
 * @example formatarData('2024-01-15T10:30:00') → '15/01/2024'
 */
export function formatarData(data: string | Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(converterData(data))
}

/**
 * Formata uma string ISO ou Date com hora.
 *
 * @example formatarDataHora('2024-01-15T10:30:00') → '15/01/2024 às 10:30'
 */
export function formatarDataHora(data: string | Date): string {
  const d = converterData(data)
  const hora = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)

  return `${formatarData(d)} às ${hora}`
}

/**
 * Retorna tempo relativo em português.
 *
 * @example tempoRelativo('2024-01-15T10:30:00') → 'há 3 dias'
 */
export function tempoRelativo(data: string | Date): string {
  const diferencaSegundos = Math.round((converterData(data).getTime() - Date.now()) / 1000)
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

  return formatadorRelativo.format(Math.round(diferencaSegundos / 86400), 'day')
}
