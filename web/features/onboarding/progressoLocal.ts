export const CHAVE_PIP_EXPERIMENTADO = 'pipchat.onboarding.pip-experimentado'

/**
 * Registra que o usuário já abriu uma janela flutuante, para o passo do onboarding aparecer concluído.
 */
export function marcarPipComoExperimentado(): void {
  try {
    window.localStorage.setItem(CHAVE_PIP_EXPERIMENTADO, JSON.stringify(true))
  } catch {
    return
  }
}
