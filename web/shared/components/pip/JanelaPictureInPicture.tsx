import createCache from '@emotion/cache'
import { CacheProvider } from '@emotion/react'
import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface JanelaPictureInPictureProps {
  janela: Window | null
  children: ReactNode
}

/**
 * Renderiza conteúdo em uma janela Document Picture-in-Picture com o cache do emotion apontando para o head dela.
 */
export function JanelaPictureInPicture({ janela, children }: JanelaPictureInPictureProps) {
  const cache = useMemo(() => {
    if (!janela) return null

    return createCache({
      key: 'pipchat-pip',
      container: janela.document.head,
      speedy: false,
    })
  }, [janela])

  if (!janela || !cache) return null

  return createPortal(<CacheProvider value={cache}>{children}</CacheProvider>, janela.document.body)
}
