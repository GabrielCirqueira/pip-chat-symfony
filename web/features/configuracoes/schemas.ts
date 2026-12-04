import { z } from 'zod'

export const esquemaPerfil = z.object({
  nomeCompleto: z
    .string()
    .trim()
    .min(3, 'O nome deve ter ao menos 3 caracteres.')
    .max(255, 'O nome deve ter no máximo 255 caracteres.'),
})

export const esquemaSenha = z
  .object({
    senhaAtual: z.string().min(1, 'Informe a senha atual.'),
    novaSenha: z.string().min(8, 'A nova senha deve ter ao menos 8 caracteres.'),
    confirmacaoSenha: z.string().min(1, 'Repita a nova senha.'),
  })
  .refine((dados) => dados.novaSenha === dados.confirmacaoSenha, {
    message: 'As senhas não coincidem.',
    path: ['confirmacaoSenha'],
  })
  .refine((dados) => dados.novaSenha !== dados.senhaAtual, {
    message: 'A nova senha precisa ser diferente da atual.',
    path: ['novaSenha'],
  })

export const TEXTO_CONFIRMACAO_EXCLUSAO = 'EXCLUIR'

export const esquemaExclusaoConta = z.object({
  senha: z.string().min(1, 'Informe sua senha.'),
  confirmacao: z.literal(TEXTO_CONFIRMACAO_EXCLUSAO, {
    message: `Digite ${TEXTO_CONFIRMACAO_EXCLUSAO} para confirmar.`,
  }),
})

export type DadosFormularioSenha = z.infer<typeof esquemaSenha>

/**
 * Converte os problemas de validação do Zod em um mapa campo → mensagem.
 */
export function errosPorCampo(problemas: z.core.$ZodIssue[]): Record<string, string> {
  const erros: Record<string, string> = {}
  for (const problema of problemas) {
    const campo = String(problema.path[0] ?? '')
    if (!erros[campo]) erros[campo] = problema.message
  }
  return erros
}
