export type ValorCorChat =
  | 'ardosia'
  | 'azul'
  | 'verde'
  | 'amarelo'
  | 'laranja'
  | 'vermelho'
  | 'rosa'
  | 'roxo'

export interface TokensCorChat {
  suave: string
  borda: string
  destaque: string
  escuro: string
}

export function corDoChat(cor: ValorCorChat): TokensCorChat {
  return {
    suave: `chat.${cor}.suave`,
    borda: `chat.${cor}.borda`,
    destaque: `chat.${cor}.destaque`,
    escuro: `chat.${cor}.escuro`,
  }
}
