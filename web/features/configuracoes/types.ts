export interface AtualizarPerfilInput {
  nomeCompleto: string
}

export interface AlterarSenhaInput {
  senhaAtual: string
  novaSenha: string
}

export interface ExcluirContaInput {
  senha: string
}

export type AbaConfiguracoes = 'perfil' | 'aparencia' | 'dados' | 'conta'
