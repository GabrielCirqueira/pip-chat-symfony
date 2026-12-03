import { useEffect, useRef, useState } from 'react'

export function useDebounce<T>(valor: T, espera = 400): T {
  const [valorDebounced, setValorDebounced] = useState(valor)

  useEffect(() => {
    const timer = setTimeout(() => setValorDebounced(valor), espera)
    return () => clearTimeout(timer)
  }, [valor, espera])

  return valorDebounced
}

export function useLatest<T>(valor: T) {
  const ref = useRef(valor)
  ref.current = valor
  return ref
}
