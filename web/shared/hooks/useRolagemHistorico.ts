import { useCallback, useLayoutEffect, useRef, useState } from 'react'

interface OpcoesRolagemHistorico {
  chaveConversa: string | undefined
  quantidadeItens: number
  primeiroItemUuid: string | undefined
  ultimoItemUuid: string | undefined
  mensagemAlvoUuid: string | null
  temMais: boolean
  carregandoMais: boolean
  aoCarregarMais: () => void
}

const LIMIAR_TOPO_PX = 120
const MAXIMO_PAGINAS_BUSCA_ALVO = 10

/**
 * Gerencia rolagem estável de histórico de mensagens:
 * - Abre no fim da conversa ou posicionado em `?mensagem=uuid`
 * - Preserva a posição ao carregar mensagens antigas no topo sem pulo
 * - Rola para o fim quando novas mensagens chegam na base
 */
export function useRolagemHistorico({
  chaveConversa,
  quantidadeItens,
  primeiroItemUuid,
  ultimoItemUuid,
  mensagemAlvoUuid,
  temMais,
  carregandoMais,
  aoCarregarMais,
}: OpcoesRolagemHistorico) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const estadoRef = useRef({
    chaveAnterior: undefined as string | undefined,
    inicializado: false,
    primeiroAnterior: undefined as string | undefined,
    ultimoAnterior: undefined as string | undefined,
    alturaAntesDeCarregar: null as number | null,
    topoAntesDeCarregar: null as number | null,
    alvoLocalizado: null as string | null,
    tentativasAlvo: 0,
  })
  const [mensagemDestacada, setMensagemDestacada] = useState<string | null>(null)

  const rolarParaFim = useCallback((suave = true) => {
    const el = containerRef.current
    if (!el) return
    el.scrollTo({
      top: el.scrollHeight,
      behavior: suave ? 'smooth' : 'auto',
    })
  }, [])

  const iniciarCarregamentoAntigas = useCallback(() => {
    const el = containerRef.current
    if (el) {
      estadoRef.current.alturaAntesDeCarregar = el.scrollHeight
      estadoRef.current.topoAntesDeCarregar = el.scrollTop
    }
    aoCarregarMais()
  }, [aoCarregarMais])

  const aoRolar = useCallback(() => {
    const el = containerRef.current
    if (!el || !temMais || carregandoMais) return
    if (el.scrollTop <= LIMIAR_TOPO_PX) {
      iniciarCarregamentoAntigas()
    }
  }, [temMais, carregandoMais, iniciarCarregamentoAntigas])

  useLayoutEffect(() => {
    const el = containerRef.current
    const estado = estadoRef.current

    if (estado.chaveAnterior !== chaveConversa) {
      estado.chaveAnterior = chaveConversa
      estado.inicializado = false
      estado.primeiroAnterior = undefined
      estado.ultimoAnterior = undefined
      estado.alturaAntesDeCarregar = null
      estado.topoAntesDeCarregar = null
      estado.alvoLocalizado = null
      estado.tentativasAlvo = 0
      setMensagemDestacada(null)
    }

    if (!el || quantidadeItens === 0) {
      return
    }

    if (mensagemAlvoUuid && estado.alvoLocalizado !== mensagemAlvoUuid) {
      const elementoAlvo = el.querySelector<HTMLElement>(
        `[data-mensagem-uuid="${CSS.escape(mensagemAlvoUuid)}"]`
      )
      if (elementoAlvo) {
        elementoAlvo.scrollIntoView({ block: 'center', behavior: 'auto' })
        estado.alvoLocalizado = mensagemAlvoUuid
        estado.inicializado = true
        estado.primeiroAnterior = primeiroItemUuid
        estado.ultimoAnterior = ultimoItemUuid
        estado.alturaAntesDeCarregar = null
        estado.topoAntesDeCarregar = null
        setMensagemDestacada(mensagemAlvoUuid)
        return
      }

      if (temMais && !carregandoMais && estado.tentativasAlvo < MAXIMO_PAGINAS_BUSCA_ALVO) {
        estado.tentativasAlvo += 1
        aoCarregarMais()
        return
      }
    }

    if (
      estado.alturaAntesDeCarregar !== null &&
      estado.topoAntesDeCarregar !== null &&
      primeiroItemUuid !== estado.primeiroAnterior
    ) {
      const diferencaAltura = el.scrollHeight - estado.alturaAntesDeCarregar
      el.scrollTop = estado.topoAntesDeCarregar + diferencaAltura
      estado.alturaAntesDeCarregar = null
      estado.topoAntesDeCarregar = null
      estado.primeiroAnterior = primeiroItemUuid
      estado.ultimoAnterior = ultimoItemUuid
      return
    }

    if (!estado.inicializado) {
      el.scrollTop = el.scrollHeight
      estado.inicializado = true
      estado.primeiroAnterior = primeiroItemUuid
      estado.ultimoAnterior = ultimoItemUuid
      return
    }

    if (ultimoItemUuid && ultimoItemUuid !== estado.ultimoAnterior) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    }

    estado.primeiroAnterior = primeiroItemUuid
    estado.ultimoAnterior = ultimoItemUuid
  }, [
    chaveConversa,
    quantidadeItens,
    primeiroItemUuid,
    ultimoItemUuid,
    mensagemAlvoUuid,
    temMais,
    carregandoMais,
    aoCarregarMais,
  ])

  return {
    containerRef,
    aoRolar,
    rolarParaFim,
    carregarAntigasComAncora: iniciarCarregamentoAntigas,
    mensagemDestacada,
  }
}
