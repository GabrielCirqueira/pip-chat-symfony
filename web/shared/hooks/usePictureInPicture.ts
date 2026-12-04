import { useCallback, useEffect, useState } from 'react'

const LARGURA_PADRAO = 380
const ALTURA_PADRAO = 560

function detectarSuporte(): boolean {
  return typeof window !== 'undefined' && 'documentPictureInPicture' in window
}

/**
 * Abre e controla uma janela Document Picture-in-Picture, copiando os atributos de tema da página principal.
 */
export function usePictureInPicture() {
  const [janela, setJanela] = useState<Window | null>(null)
  const suportado = detectarSuporte()

  const abrir = useCallback(
    async (largura = LARGURA_PADRAO, altura = ALTURA_PADRAO): Promise<boolean> => {
      if (!suportado) return false

      const api = window.documentPictureInPicture
      if (!api) return false

      try {
        const novaJanela = await api.requestWindow({ width: largura, height: altura })
        const raiz = document.documentElement

        for (const atributo of Array.from(raiz.attributes)) {
          novaJanela.document.documentElement.setAttribute(atributo.name, atributo.value)
        }

        novaJanela.document.body.style.margin = '0'
        setJanela(novaJanela)

        return true
      } catch {
        return false
      }
    },
    [suportado]
  )

  const fechar = useCallback(() => {
    if (janela && !janela.closed) {
      janela.close()
    }
    setJanela(null)
  }, [janela])

  useEffect(() => {
    if (!janela) return

    function aoFecharJanela() {
      setJanela(null)
    }

    janela.addEventListener('pagehide', aoFecharJanela)

    return () => janela.removeEventListener('pagehide', aoFecharJanela)
  }, [janela])

  return { suportado, janela, abrir, fechar }
}
