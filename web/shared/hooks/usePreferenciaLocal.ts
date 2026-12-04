import { useCallback, useState } from 'react'

function lerPreferencia<T>(chave: string, padrao: T): T {
  if (typeof window === 'undefined') return padrao

  try {
    const bruto = window.localStorage.getItem(chave)
    if (null === bruto) return padrao

    return JSON.parse(bruto) as T
  } catch {
    return padrao
  }
}

/**
 * Valor persistido em localStorage por chave, com leitura lazy e gravação síncrona na alteração.
 */
export function usePreferenciaLocal<T>(chave: string, padrao: T): [T, (valor: T) => void] {
  const [valor, setValor] = useState<T>(() => lerPreferencia(chave, padrao))

  const definir = useCallback(
    (proximo: T) => {
      setValor(proximo)

      try {
        window.localStorage.setItem(chave, JSON.stringify(proximo))
      } catch {
        return
      }
    },
    [chave]
  )

  return [valor, definir]
}
