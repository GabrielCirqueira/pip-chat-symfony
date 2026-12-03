import { useEffect, useRef } from 'react'

// biome-ignore lint/suspicious/noConfusingVoidType: void é o tipo correto do EffectCallback do React
export function useMountEffect(effect: () => void | (() => void)) {
  useEffect(effect, [])
}

// biome-ignore lint/suspicious/noConfusingVoidType: void é o tipo correto do EffectCallback do React
export function useUpdateEffect(effect: () => void | (() => void), deps: unknown[]) {
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    return effect()
  }, deps)
}
