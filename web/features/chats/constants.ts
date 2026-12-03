import type { CorChat } from './types'

export interface OpcaoCorChat {
  valor: CorChat
  nome: string
}

export const COR_CHAT_PADRAO: CorChat = 'roxo'
export const EMOJI_CHAT_PADRAO = '💡'
export const LIMITE_CARACTERES_MENSAGEM = 10000
export const LIMIAR_CONTADOR_MENSAGEM = 8500

export const OPCOES_CORES_CHAT: readonly OpcaoCorChat[] = [
  { valor: 'ardosia', nome: 'Ardósia' },
  { valor: 'azul', nome: 'Azul' },
  { valor: 'verde', nome: 'Verde' },
  { valor: 'amarelo', nome: 'Amarelo' },
  { valor: 'laranja', nome: 'Laranja' },
  { valor: 'vermelho', nome: 'Vermelho' },
  { valor: 'rosa', nome: 'Rosa' },
  { valor: 'roxo', nome: 'Roxo' },
]

export const EMOJIS_CURADOS: readonly string[] = [
  '💡',
  '💬',
  '📝',
  '📌',
  '🎯',
  '🚀',
  '📚',
  '💼',
  '🛒',
  '💰',
  '🏠',
  '❤️',
  '🎵',
  '✈️',
  '🍳',
  '🏋️',
  '🧠',
  '🔧',
  '🎨',
  '🌱',
  '📅',
  '🔒',
  '⭐',
  '🔥',
]
