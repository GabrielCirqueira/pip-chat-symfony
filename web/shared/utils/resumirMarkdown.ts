const PADROES_MARKDOWN: [RegExp, string][] = [
  [/```[\s\S]*?```/g, ' '],
  [/!\[([^\]]*)\]\([^)]*\)/g, '$1'],
  [/\[([^\]]+)\]\([^)]*\)/g, '$1'],
  [/^\s{0,3}#{1,6}\s+/gm, ''],
  [/^\s*>\s?/gm, ''],
  [/^\s*[-*+]\s+\[[ xX]\]\s+/gm, ''],
  [/^\s*(?:[-*+]|\d+\.)\s+/gm, ''],
  [/\*\*(\S(?:.*?\S)?)\*\*/g, '$1'],
  [/(^|\W)__(\S(?:.*?\S)?)__(?=\W|$)/g, '$1$2'],
  [/\*(\S(?:.*?\S)?)\*/g, '$1'],
  [/(^|\W)_(\S(?:.*?\S)?)_(?=\W|$)/g, '$1$2'],
  [/~~(\S(?:.*?\S)?)~~/g, '$1'],
  [/`([^`]+)`/g, '$1'],
  [/^\s*(?:-{3,}|\*{3,})\s*$/gm, ' '],
  [/\s+/g, ' '],
]

/**
 * Converte um texto em markdown numa linha de texto puro para prévias (cartões, blocos fixados).
 *
 * @example resumirMarkdown('## Olá\n- **item**') → 'Olá item'
 */
export function resumirMarkdown(texto: string): string {
  return PADROES_MARKDOWN.reduce(
    (resultado, [padrao, substituto]) => resultado.replace(padrao, substituto),
    texto
  ).trim()
}
