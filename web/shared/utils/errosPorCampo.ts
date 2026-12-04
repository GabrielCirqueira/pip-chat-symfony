import type { z } from 'zod'

/**
 * Converte os problemas de validação do Zod num mapa campo → primeira mensagem de erro.
 *
 * @example errosPorCampo(resultado.error.issues) → { senha: 'Informe a senha.' }
 */
export function errosPorCampo(problemas: z.core.$ZodIssue[]): Record<string, string> {
  const erros: Record<string, string> = {}
  for (const problema of problemas) {
    const campo = String(problema.path[0] ?? '')
    if (!erros[campo]) erros[campo] = problema.message
  }
  return erros
}
