import { useCallback, useEffect, useRef, useState } from 'react'

const LARGURA_PADRAO = 380
const ALTURA_PADRAO = 560
const NOME_JANELA_FALLBACK = 'pipchat-janela-flutuante'

export type ModoJanelaFlutuante = 'pip' | 'popup'
export type MotivoFalhaJanela = 'nao_suportado' | 'bloqueado'

export type ResultadoAberturaJanela =
  | { aberta: true; modo: ModoJanelaFlutuante }
  | { aberta: false; motivo: MotivoFalhaJanela }

function suportaDocumentPictureInPicture(): boolean {
  return typeof window !== 'undefined' && 'documentPictureInPicture' in window
}

function suportaPopupFallback(): boolean {
  return typeof window !== 'undefined' && typeof window.open === 'function'
}

function sincronizarTemaJanela(janela: Window, titulo?: string): void {
  if (!janela.document.documentElement || !janela.document.body) return

  const origem = document.documentElement
  const destino = janela.document.documentElement

  for (const atributo of Array.from(destino.attributes)) {
    if (!origem.hasAttribute(atributo.name)) {
      destino.removeAttribute(atributo.name)
    }
  }

  for (const atributo of Array.from(origem.attributes)) {
    destino.setAttribute(atributo.name, atributo.value)
  }

  destino.className = origem.className
  janela.document.body.style.margin = '0'

  if (titulo) {
    janela.document.title = titulo
  }
}

/**
 * Abre e controla uma janela flutuante com Document Picture-in-Picture ou, como fallback, um popup pequeno redimensionável.
 */
export function usePictureInPicture(alvo?: string) {
  const [janela, setJanela] = useState<Window | null>(null)
  const [modo, setModo] = useState<ModoJanelaFlutuante | null>(null)
  const janelaAtual = useRef<Window | null>(null)

  const fechar = useCallback(() => {
    const aberta = janelaAtual.current
    janelaAtual.current = null
    setJanela(null)
    setModo(null)

    if (aberta && !aberta.closed) {
      aberta.close()
    }
  }, [])

  const abrir = useCallback(
    async (
      largura = LARGURA_PADRAO,
      altura = ALTURA_PADRAO,
      titulo = 'PipChat'
    ): Promise<ResultadoAberturaJanela> => {
      const temPip = suportaDocumentPictureInPicture()
      const temPopup = suportaPopupFallback()

      if (!temPip && !temPopup) {
        return { aberta: false, motivo: 'nao_suportado' }
      }

      fechar()

      let novaJanela: Window | null = null
      let modoAbertura: ModoJanelaFlutuante = 'popup'

      if (temPip) {
        try {
          novaJanela =
            (await window.documentPictureInPicture?.requestWindow({
              width: largura,
              height: altura,
            })) ?? null
          if (novaJanela) {
            modoAbertura = 'pip'
          }
        } catch {
          novaJanela = null
        }
      }

      if (!novaJanela && temPopup) {
        novaJanela = window.open(
          '',
          NOME_JANELA_FALLBACK,
          `popup=yes,resizable=yes,scrollbars=yes,width=${largura},height=${altura}`
        )
        modoAbertura = 'popup'
      }

      if (!novaJanela || novaJanela.closed) {
        return { aberta: false, motivo: temPopup ? 'bloqueado' : 'nao_suportado' }
      }

      sincronizarTemaJanela(novaJanela, titulo)
      janelaAtual.current = novaJanela
      setJanela(novaJanela)
      setModo(modoAbertura)

      return { aberta: true, modo: modoAbertura }
    },
    [fechar]
  )

  useEffect(() => {
    if (!janela) return

    function aoFecharJanela() {
      janelaAtual.current = null
      setJanela(null)
      setModo(null)
    }

    janela.addEventListener('pagehide', aoFecharJanela)
    janela.addEventListener('beforeunload', aoFecharJanela)

    return () => {
      janela.removeEventListener('pagehide', aoFecharJanela)
      janela.removeEventListener('beforeunload', aoFecharJanela)
    }
  }, [janela])

  useEffect(() => {
    if (!janela) return

    const observador = new MutationObserver(() => sincronizarTemaJanela(janela))
    observador.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme'],
    })

    return () => observador.disconnect()
  }, [janela])

  useEffect(() => () => fechar(), [alvo, fechar])

  return {
    suportado: suportaDocumentPictureInPicture(),
    disponivel: suportaDocumentPictureInPicture() || suportaPopupFallback(),
    janela,
    modo,
    abrir,
    fechar,
  }
}
