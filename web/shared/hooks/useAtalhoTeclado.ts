import { useEffect } from 'react'

interface OpcoesAtalhoTeclado {
  ctrl?: boolean
  shift?: boolean
  alt?: boolean
}

export function useAtalhoTeclado(
  tecla: string,
  aoAtivar: () => void,
  opcoes: OpcoesAtalhoTeclado = {}
) {
  const { ctrl = false, shift = false, alt = false } = opcoes

  useEffect(() => {
    function aoPressionar(evento: KeyboardEvent) {
      if (evento.key.toLowerCase() !== tecla.toLowerCase()) return

      const temModificadorCtrl = evento.ctrlKey || evento.metaKey
      if (ctrl !== temModificadorCtrl) return
      if (shift !== evento.shiftKey) return
      if (alt !== evento.altKey) return

      evento.preventDefault()
      aoAtivar()
    }

    window.addEventListener('keydown', aoPressionar)
    return () => window.removeEventListener('keydown', aoPressionar)
  }, [tecla, aoAtivar, ctrl, shift, alt])
}
