import type { Usuario } from '@/shared/types'

export interface LoginInput {
  username: string
  senha: string
}

export interface CadastroInput {
  nomeCompleto: string
  username: string
  senha: string
  confirmacaoSenha: string
}

export interface RespostaLogin {
  token: string
  refresh_token: string
}

export interface RespostaRefresh {
  token: string
  refresh_token: string
}

export interface RespostaCadastro {
  success: boolean
  data: null
}

export type RespostaMe = Usuario

export type UsuarioAuth = Usuario
