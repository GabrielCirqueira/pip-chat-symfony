import { useCallback, useEffect, useRef, useState } from 'react'

function lerRascunhoStorage(chave: string): string {
  if (typeof window === 'undefined') return ''
  try {
    return window.localStorage.getItem(chave) ?? ''
  } catch {
    return ''
  }
}

function gravarRascunhoStorage(chave: string, valor: string): void {
  if (typeof window === 'undefined') return
  try {
    if (valor.trim().length === 0) {
      window.localStorage.removeItem(chave)
      return
    }
    window.localStorage.setItem(chave, valor)
  } catch {
    return
  }
}

/**
 * Mantém um rascunho persistido em localStorage por chave com salvamento debounced.
 */
export function useRascunhoLocal(chave: string, atrasoMs = 300) {
  const [valor, setValor] = useState(() => lerRascunhoStorage(chave))
  const timerRef = useRef<number | null>(null)
  const valorPendenteRef = useRef<string | null>(null)

  const cancelarTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const atualizar = useCallback(
    (proximoValor: string) => {
      setValor(proximoValor)
      valorPendenteRef.current = proximoValor
      cancelarTimer()

      timerRef.current = window.setTimeout(() => {
        gravarRascunhoStorage(chave, proximoValor)
        valorPendenteRef.current = null
        timerRef.current = null
      }, atrasoMs)
    },
    [chave, atrasoMs, cancelarTimer]
  )

  const limpar = useCallback(() => {
    cancelarTimer()
    valorPendenteRef.current = null
    setValor('')
    gravarRascunhoStorage(chave, '')
  }, [chave, cancelarTimer])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        if (valorPendenteRef.current !== null) {
          gravarRascunhoStorage(chave, valorPendenteRef.current)
        }
      }
    }
  }, [chave])

  return { valor, atualizar, limpar }
}
