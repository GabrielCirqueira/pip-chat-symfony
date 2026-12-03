export type AcaoFormatacaoMarkdown = 'negrito' | 'italico' | 'lista' | 'checklist' | 'link'

export interface ResultadoFormatacaoMarkdown {
  texto: string
  selecaoInicio: number
  selecaoFim: number
}

function envolverComMarcador(
  texto: string,
  inicio: number,
  fim: number,
  marcador: string,
  textoPadrao: string
): ResultadoFormatacaoMarkdown {
  const selecionado = texto.slice(inicio, fim)
  const antes = texto.slice(0, inicio)
  const depois = texto.slice(fim)
  const tamanhoMarcador = marcador.length

  if (selecionado.length > 0 && antes.endsWith(marcador) && depois.startsWith(marcador)) {
    const novoAntes = antes.slice(0, antes.length - tamanhoMarcador)
    const novoDepois = depois.slice(tamanhoMarcador)
    return {
      texto: `${novoAntes}${selecionado}${novoDepois}`,
      selecaoInicio: inicio - tamanhoMarcador,
      selecaoFim: fim - tamanhoMarcador,
    }
  }

  if (
    selecionado.length >= tamanhoMarcador * 2 &&
    selecionado.startsWith(marcador) &&
    selecionado.endsWith(marcador)
  ) {
    const interno = selecionado.slice(tamanhoMarcador, selecionado.length - tamanhoMarcador)
    return {
      texto: `${antes}${interno}${depois}`,
      selecaoInicio: inicio,
      selecaoFim: inicio + interno.length,
    }
  }

  const miolo = selecionado.length > 0 ? selecionado : textoPadrao
  const inserido = `${marcador}${miolo}${marcador}`

  return {
    texto: `${antes}${inserido}${depois}`,
    selecaoInicio: inicio + tamanhoMarcador,
    selecaoFim: inicio + tamanhoMarcador + miolo.length,
  }
}

function prefixarLinhas(
  texto: string,
  inicio: number,
  fim: number,
  prefixo: string
): ResultadoFormatacaoMarkdown {
  const inicioLinha = texto.lastIndexOf('\n', Math.max(0, inicio - 1)) + 1
  const quebraAposFim = texto.indexOf('\n', fim)
  const fimLinha = quebraAposFim === -1 ? texto.length : quebraAposFim

  const trecho = texto.slice(inicioLinha, fimLinha)
  const linhas = trecho.split('\n')
  const todasJaComPrefixo = linhas.every((linha) => linha.startsWith(prefixo))

  const linhasTransformadas = linhas.map((linha) => {
    if (todasJaComPrefixo) {
      return linha.slice(prefixo.length)
    }
    if (prefixo === '- [ ] ' && linha.startsWith('- ')) {
      return `- [ ] ${linha.slice(2)}`
    }
    if (prefixo === '- ' && (linha.startsWith('- [ ] ') || linha.startsWith('- [x] '))) {
      return `- ${linha.slice(6)}`
    }
    return `${prefixo}${linha}`
  })

  const novoTrecho = linhasTransformadas.join('\n')
  const novoTexto = `${texto.slice(0, inicioLinha)}${novoTrecho}${texto.slice(fimLinha)}`

  if (inicio === fim) {
    const delta = novoTrecho.length - trecho.length
    const novaPosicao = Math.max(inicioLinha, inicio + delta)
    return {
      texto: novoTexto,
      selecaoInicio: novaPosicao,
      selecaoFim: novaPosicao,
    }
  }

  return {
    texto: novoTexto,
    selecaoInicio: inicioLinha,
    selecaoFim: inicioLinha + novoTrecho.length,
  }
}

function inserirLink(texto: string, inicio: number, fim: number): ResultadoFormatacaoMarkdown {
  const selecionado = texto.slice(inicio, fim)
  const antes = texto.slice(0, inicio)
  const depois = texto.slice(fim)
  const pareceUrl = /^https?:\/\/\S+$/i.test(selecionado.trim())

  if (pareceUrl) {
    const url = selecionado.trim()
    const rotulo = 'link'
    const inserido = `[${rotulo}](${url})`
    return {
      texto: `${antes}${inserido}${depois}`,
      selecaoInicio: inicio + 1,
      selecaoFim: inicio + 1 + rotulo.length,
    }
  }

  if (selecionado.length > 0) {
    const placeholderUrl = 'https://'
    const inserido = `[${selecionado}](${placeholderUrl})`
    const inicioUrl = inicio + selecionado.length + 3
    return {
      texto: `${antes}${inserido}${depois}`,
      selecaoInicio: inicioUrl,
      selecaoFim: inicioUrl + placeholderUrl.length,
    }
  }

  const rotulo = 'texto'
  const placeholderUrl = 'https://'
  const inserido = `[${rotulo}](${placeholderUrl})`
  return {
    texto: `${antes}${inserido}${depois}`,
    selecaoInicio: inicio + 1,
    selecaoFim: inicio + 1 + rotulo.length,
  }
}

/**
 * Aplica formatação Markdown na posição do cursor ou sobre a seleção atual.
 */
export function aplicarFormatacaoMarkdown(
  texto: string,
  inicio: number,
  fim: number,
  acao: AcaoFormatacaoMarkdown
): ResultadoFormatacaoMarkdown {
  switch (acao) {
    case 'negrito':
      return envolverComMarcador(texto, inicio, fim, '**', 'texto')
    case 'italico':
      return envolverComMarcador(texto, inicio, fim, '*', 'texto')
    case 'lista':
      return prefixarLinhas(texto, inicio, fim, '- ')
    case 'checklist':
      return prefixarLinhas(texto, inicio, fim, '- [ ] ')
    case 'link':
      return inserirLink(texto, inicio, fim)
  }
}

const PADRAO_CERCA_CODIGO = /^\s*(```|~~~)/
const PADRAO_ITEM_CHECKLIST = /^(\s*(?:[-*+]|\d+[.)])\s+\[)([ xX])(\](?:\s|$))/

/**
 * Alterna o N-ésimo item de checklist (`- [ ]` <-> `- [x]`) ignorando blocos de código.
 */
export function alternarItemChecklistMarkdown(conteudo: string, indice: number): string {
  if (indice < 0) return conteudo

  const linhas = conteudo.split('\n')
  let dentroBloco = false
  let marcadorBloco = ''
  let indiceAtual = 0

  for (let i = 0; i < linhas.length; i += 1) {
    const linha = linhas[i] ?? ''
    const capturaCerca = linha.match(PADRAO_CERCA_CODIGO)

    if (capturaCerca) {
      const cerca = capturaCerca[1] ?? ''
      if (!dentroBloco) {
        dentroBloco = true
        marcadorBloco = cerca
      } else if (linha.trimStart().startsWith(marcadorBloco)) {
        dentroBloco = false
        marcadorBloco = ''
      }
      continue
    }

    if (dentroBloco) continue

    const captura = linha.match(PADRAO_ITEM_CHECKLIST)
    if (!captura) continue

    if (indiceAtual === indice) {
      const proximoEstado = captura[2] === ' ' ? 'x' : ' '
      linhas[i] = linha.replace(PADRAO_ITEM_CHECKLIST, `$1${proximoEstado}$3`)
      break
    }

    indiceAtual += 1
  }

  return linhas.join('\n')
}
