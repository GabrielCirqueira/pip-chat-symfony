import { useSearchParams } from 'react-router-dom'

export function useFiltrosUrl() {
  const [params, setParams] = useSearchParams()

  const pagina = Number(params.get('pagina') ?? 1)
  const busca = params.get('busca') ?? ''
  const status = params.get('status') ?? ''
  const q = params.get('q') ?? ''
  const etiqueta = params.get('etiqueta') ?? ''
  const chat = params.get('chat') ?? ''
  const fixadas = params.get('fixadas') ?? ''
  const de = params.get('de') ?? ''
  const ate = params.get('ate') ?? ''

  function atualizarFiltros(novos: Record<string, string | number | undefined>) {
    setParams((prev) => {
      const next = new URLSearchParams(prev)

      for (const [k, v] of Object.entries(novos)) {
        if (v !== undefined && v !== '') {
          next.set(k, String(v))
        } else {
          next.delete(k)
        }
      }

      if (!('pagina' in novos)) {
        next.set('pagina', '1')
      }

      return next
    })
  }

  function limparFiltros() {
    setParams({})
  }

  return {
    pagina,
    busca,
    status,
    q,
    etiqueta,
    chat,
    fixadas,
    de,
    ate,
    atualizarFiltros,
    limparFiltros,
  }
}
