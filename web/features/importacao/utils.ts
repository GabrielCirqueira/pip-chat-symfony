import type { CorChat } from '@/features/chats/types'
import { z } from 'zod'
import type {
  ChatImportacaoPayload,
  ChatNormalizado,
  FormatoBackup,
  LoteEnvioImportacao,
  MensagemImportacaoPayload,
  MensagemNormalizada,
  PreviaBackupNormalizado,
  ProblemaNormalizacao,
} from './types'

const MAX_CHATS_POR_LOTE = 10
const MAX_MENSAGENS_POR_CHAT_POR_LOTE = 450
const MAX_MENSAGENS_POR_LOTE = 450
const LIMITE_TITULO_CHAT = 255
const LIMITE_CONTEUDO_MENSAGEM = 10000

const MAPA_CORES: Record<string, CorChat> = {
  ardosia: 'ardosia',
  slate: 'ardosia',
  gray: 'ardosia',
  grey: 'ardosia',
  cinza: 'ardosia',
  azul: 'azul',
  blue: 'azul',
  cyan: 'azul',
  sky: 'azul',
  verde: 'verde',
  green: 'verde',
  emerald: 'verde',
  teal: 'verde',
  amarelo: 'amarelo',
  yellow: 'amarelo',
  amber: 'amarelo',
  laranja: 'laranja',
  orange: 'laranja',
  vermelho: 'vermelho',
  red: 'vermelho',
  rosa: 'rosa',
  pink: 'rosa',
  rose: 'rosa',
  roxo: 'roxo',
  purple: 'roxo',
  violet: 'roxo',
  indigo: 'roxo',
}

const ROTULOS_FORMATO: Record<FormatoBackup, string> = {
  v2: 'PipChat v2',
  'pipchat-v1': 'PipChat antigo (v1.0.0)',
  localstorage: 'localStorage (pipchat-storage)',
}

const dataFlexivelSchema = z.union([z.string(), z.number()]).nullish()
const idFlexivelSchema = z.union([z.string(), z.number()]).nullish()

const mensagemV2Schema = z
  .object({
    uuid: idFlexivelSchema,
    idOrigem: idFlexivelSchema,
    conteudo: z.string().optional(),
    fixada: z.boolean().optional(),
    editadaEm: dataFlexivelSchema,
    criadoEm: dataFlexivelSchema,
  })
  .passthrough()

const chatV2Schema = z
  .object({
    uuid: idFlexivelSchema,
    idOrigem: idFlexivelSchema,
    titulo: z.string().optional(),
    cor: z.string().nullish(),
    emoji: z.string().nullish(),
    fixado: z.boolean().optional(),
    arquivado: z.boolean().optional(),
    arquivadoEm: dataFlexivelSchema,
    criadoEm: dataFlexivelSchema,
    ultimaAtividadeEm: dataFlexivelSchema,
    mensagens: z.array(mensagemV2Schema).optional(),
  })
  .passthrough()

const backupV2Schema = z.object({
  versao: z.literal(2),
  exportadoEm: dataFlexivelSchema,
  chats: z.array(chatV2Schema),
})

const mensagemLegadaSchema = z
  .object({
    id: idFlexivelSchema,
    uuid: idFlexivelSchema,
    idOrigem: idFlexivelSchema,
    chatId: idFlexivelSchema,
    chat_id: idFlexivelSchema,
    chatUuid: idFlexivelSchema,
    conteudo: z.string().optional(),
    content: z.string().optional(),
    text: z.string().optional(),
    body: z.string().optional(),
    fixada: z.boolean().optional(),
    pinned: z.boolean().optional(),
    isPinned: z.boolean().optional(),
    editadaEm: dataFlexivelSchema,
    editedAt: dataFlexivelSchema,
    criadoEm: dataFlexivelSchema,
    createdAt: dataFlexivelSchema,
    timestamp: dataFlexivelSchema,
  })
  .passthrough()

const chatLegadoSchema = z
  .object({
    id: idFlexivelSchema,
    uuid: idFlexivelSchema,
    idOrigem: idFlexivelSchema,
    titulo: z.string().optional(),
    title: z.string().optional(),
    name: z.string().optional(),
    cor: z.string().nullish(),
    color: z.string().nullish(),
    emoji: z.string().nullish(),
    icon: z.string().nullish(),
    fixado: z.boolean().optional(),
    pinned: z.boolean().optional(),
    isPinned: z.boolean().optional(),
    arquivado: z.boolean().optional(),
    archived: z.boolean().optional(),
    isArchived: z.boolean().optional(),
    arquivadoEm: dataFlexivelSchema,
    archivedAt: dataFlexivelSchema,
    criadoEm: dataFlexivelSchema,
    createdAt: dataFlexivelSchema,
    ultimaAtividadeEm: dataFlexivelSchema,
    lastActivityAt: dataFlexivelSchema,
    updatedAt: dataFlexivelSchema,
    mensagens: z.array(mensagemLegadaSchema).optional(),
    messages: z.array(mensagemLegadaSchema).optional(),
  })
  .passthrough()

const mensagensColecaoLegadaSchema = z
  .union([z.array(mensagemLegadaSchema), z.record(z.string(), z.array(mensagemLegadaSchema))])
  .optional()

const backupV1Schema = z
  .object({
    versao: z.union([z.literal('1.0.0'), z.literal('1'), z.literal(1)]).optional(),
    version: z.union([z.literal('1.0.0'), z.literal('1'), z.literal(1)]).optional(),
    exportadoEm: dataFlexivelSchema,
    exportedAt: dataFlexivelSchema,
    chats: z.array(chatLegadoSchema),
    mensagens: mensagensColecaoLegadaSchema,
    messages: mensagensColecaoLegadaSchema,
  })
  .refine((dados) => dados.versao !== undefined || dados.version !== undefined, {
    message: 'Versão de backup legado ausente.',
  })

const estadoLocalStorageSchema = z
  .object({
    chats: z.array(chatLegadoSchema),
    mensagens: mensagensColecaoLegadaSchema,
    messages: mensagensColecaoLegadaSchema,
  })
  .passthrough()

const localStorageDiretoSchema = z.object({
  state: estadoLocalStorageSchema,
  version: z.union([z.number(), z.string()]).optional(),
})

const localStorageEnvelopeSchema = z.object({
  'pipchat-storage': z.union([z.string(), localStorageDiretoSchema]),
})

type ChatLegado = z.infer<typeof chatLegadoSchema>
type MensagemLegada = z.infer<typeof mensagemLegadaSchema>
type MensagensColecaoLegada = z.infer<typeof mensagensColecaoLegadaSchema>

function normalizarId(valor: string | number | null | undefined): string | null {
  if (valor === null || valor === undefined) return null
  const texto = String(valor).trim()
  return texto.length > 0 ? texto.slice(0, 255) : null
}

function normalizarCor(valor: string | null | undefined): CorChat | null {
  if (!valor) return null
  const chave = valor.trim().toLowerCase()
  return MAPA_CORES[chave] ?? null
}

function normalizarEmoji(valor: string | null | undefined): string | null {
  if (!valor) return null
  const limpo = valor.trim()
  return limpo.length > 0 ? limpo.slice(0, 32) : null
}

function normalizarData(valor: string | number | null | undefined): {
  iso: string | null
  invalida: boolean
} {
  if (valor === null || valor === undefined) {
    return { iso: null, invalida: false }
  }

  if (typeof valor === 'string' && valor.trim() === '') {
    return { iso: null, invalida: false }
  }

  let data: Date
  if (typeof valor === 'number') {
    const ms = valor > 9_999_999_999 ? valor : valor * 1000
    data = new Date(ms)
  } else {
    const texto = valor.trim()
    if (/^\d+$/.test(texto)) {
      const numero = Number(texto)
      const ms = numero > 9_999_999_999 ? numero : numero * 1000
      data = new Date(ms)
    } else {
      data = new Date(texto)
    }
  }

  if (Number.isNaN(data.getTime())) {
    return { iso: null, invalida: true }
  }

  return { iso: data.toISOString(), invalida: false }
}

function agruparMensagensExtrasPorChat(
  colecao: MensagensColecaoLegada
): Map<string, MensagemLegada[]> {
  const mapa = new Map<string, MensagemLegada[]>()
  if (!colecao) return mapa

  if (Array.isArray(colecao)) {
    for (const msg of colecao) {
      const chatId = normalizarId(msg.chatId ?? msg.chat_id ?? msg.chatUuid)
      if (!chatId) continue
      const lista = mapa.get(chatId) ?? []
      lista.push(msg)
      mapa.set(chatId, lista)
    }
    return mapa
  }

  for (const [chatId, lista] of Object.entries(colecao)) {
    const idLimpo = normalizarId(chatId)
    if (!idLimpo) continue
    mapa.set(idLimpo, lista)
  }

  return mapa
}

function calcularFaixaDeDatas(chats: ChatNormalizado[]): {
  periodoInicio: string | null
  periodoFim: string | null
} {
  let menor: number | null = null
  let maior: number | null = null

  const registrar = (iso: string | null) => {
    if (!iso) return
    const ms = Date.parse(iso)
    if (Number.isNaN(ms)) return
    if (menor === null || ms < menor) menor = ms
    if (maior === null || ms > maior) maior = ms
  }

  for (const chat of chats) {
    registrar(chat.criadoEm)
    registrar(chat.ultimaAtividadeEm)
    for (const msg of chat.mensagens) {
      registrar(msg.criadoEm)
    }
  }

  return {
    periodoInicio: menor !== null ? new Date(menor).toISOString() : null,
    periodoFim: maior !== null ? new Date(maior).toISOString() : null,
  }
}

function normalizarListaLegada(
  formato: FormatoBackup,
  exportadoEmBruto: string | number | null | undefined,
  chatsBrutos: ChatLegado[],
  mensagensExternas: MensagensColecaoLegada
): PreviaBackupNormalizado {
  const problemas: ProblemaNormalizacao[] = []
  const extrasPorChat = agruparMensagensExtrasPorChat(mensagensExternas)
  const chats: ChatNormalizado[] = []
  let totalMensagens = 0

  for (let i = 0; i < chatsBrutos.length; i++) {
    const bruto = chatsBrutos[i]
    if (!bruto) continue

    const idOrigem = normalizarId(bruto.idOrigem ?? bruto.id ?? bruto.uuid)
    const tituloBruto = (bruto.titulo ?? bruto.title ?? bruto.name ?? '').trim()
    const identificadorChat = tituloBruto || idOrigem || `Chat #${i + 1}`

    if (!tituloBruto) {
      problemas.push({
        id: `chat-${i}-titulo`,
        identificador: identificadorChat,
        motivo: 'Chat sem título foi ignorado na prévia.',
      })
      continue
    }

    const titulo =
      tituloBruto.length > LIMITE_TITULO_CHAT
        ? tituloBruto.slice(0, LIMITE_TITULO_CHAT)
        : tituloBruto

    if (tituloBruto.length > LIMITE_TITULO_CHAT) {
      problemas.push({
        id: `chat-${i}-titulo-longo`,
        identificador: identificadorChat,
        motivo: `Título excede ${LIMITE_TITULO_CHAT} caracteres e foi ajustado.`,
      })
    }

    const criadoEm = normalizarData(bruto.criadoEm ?? bruto.createdAt)
    const arquivadoEm = normalizarData(bruto.arquivadoEm ?? bruto.archivedAt)
    const ultimaAtividadeEm = normalizarData(
      bruto.ultimaAtividadeEm ?? bruto.lastActivityAt ?? bruto.updatedAt
    )

    if (criadoEm.invalida || arquivadoEm.invalida || ultimaAtividadeEm.invalida) {
      problemas.push({
        id: `chat-${i}-data`,
        identificador: titulo,
        motivo: 'Uma ou mais datas do chat eram inválidas e foram removidas.',
      })
    }

    const mensagensBrutas = [
      ...(bruto.mensagens ?? []),
      ...(bruto.messages ?? []),
      ...(idOrigem ? (extrasPorChat.get(idOrigem) ?? []) : []),
    ]

    const mensagensNormalizadas: MensagemNormalizada[] = []
    const idsMensagensVistos = new Set<string>()

    for (let j = 0; j < mensagensBrutas.length; j++) {
      const msgBruta = mensagensBrutas[j]
      if (!msgBruta) continue

      const msgIdOrigem = normalizarId(msgBruta.idOrigem ?? msgBruta.id ?? msgBruta.uuid)
      if (msgIdOrigem && idsMensagensVistos.has(msgIdOrigem)) {
        continue
      }

      const conteudoBruto =
        msgBruta.conteudo ?? msgBruta.content ?? msgBruta.text ?? msgBruta.body ?? ''
      if (conteudoBruto.trim().length === 0) {
        problemas.push({
          id: `chat-${i}-msg-${j}-vazia`,
          identificador: `${titulo} · Mensagem #${j + 1}`,
          motivo: 'Mensagem vazia foi removida na prévia.',
        })
        continue
      }

      if (conteudoBruto.length > LIMITE_CONTEUDO_MENSAGEM) {
        problemas.push({
          id: `chat-${i}-msg-${j}-longa`,
          identificador: `${titulo} · Mensagem #${j + 1}`,
          motivo: `Mensagem acima de ${LIMITE_CONTEUDO_MENSAGEM} caracteres foi ignorada na prévia.`,
        })
        continue
      }

      const msgCriadoEm = normalizarData(
        msgBruta.criadoEm ?? msgBruta.createdAt ?? msgBruta.timestamp
      )
      const msgEditadaEm = normalizarData(msgBruta.editadaEm ?? msgBruta.editedAt)

      if (msgCriadoEm.invalida || msgEditadaEm.invalida) {
        problemas.push({
          id: `chat-${i}-msg-${j}-data`,
          identificador: `${titulo} · Mensagem #${j + 1}`,
          motivo: 'Data inválida na mensagem foi substituída pela data atual na importação.',
        })
      }

      if (msgIdOrigem) {
        idsMensagensVistos.add(msgIdOrigem)
      }

      mensagensNormalizadas.push({
        chaveLocal: `chat-${i}-msg-${j}`,
        conteudo: conteudoBruto,
        idOrigem: msgIdOrigem,
        fixada: Boolean(msgBruta.fixada ?? msgBruta.pinned ?? msgBruta.isPinned ?? false),
        editadaEm: msgEditadaEm.iso,
        criadoEm: msgCriadoEm.iso,
      })
    }

    totalMensagens += mensagensNormalizadas.length

    chats.push({
      chaveLocal: `chat-${i}-${idOrigem ?? titulo}`,
      titulo,
      cor: normalizarCor(bruto.cor ?? bruto.color),
      emoji: normalizarEmoji(bruto.emoji ?? bruto.icon),
      idOrigem,
      fixado: Boolean(bruto.fixado ?? bruto.pinned ?? bruto.isPinned ?? false),
      arquivado: Boolean(
        bruto.arquivado ?? bruto.archived ?? bruto.isArchived ?? Boolean(arquivadoEm.iso)
      ),
      arquivadoEm: arquivadoEm.iso,
      criadoEm: criadoEm.iso,
      ultimaAtividadeEm: ultimaAtividadeEm.iso,
      mensagens: mensagensNormalizadas,
    })
  }

  const exportadoEm = normalizarData(exportadoEmBruto).iso
  const { periodoInicio, periodoFim } = calcularFaixaDeDatas(chats)

  return {
    formato,
    rotuloFormato: ROTULOS_FORMATO[formato],
    exportadoEm,
    chats,
    totalMensagens,
    periodoInicio,
    periodoFim,
    problemas,
  }
}

/**
 * Normaliza arquivos de backup nos formatos PipChat v2, PipChat v1.0.0 e localStorage (pipchat-storage).
 */
export function normalizarBackup(conteudoBruto: unknown): PreviaBackupNormalizado {
  const resultadoV2 = backupV2Schema.safeParse(conteudoBruto)
  if (resultadoV2.success) {
    const dados = resultadoV2.data
    const chatsConvertidos: ChatLegado[] = dados.chats.map((chat) => ({
      idOrigem: chat.idOrigem ?? chat.uuid,
      titulo: chat.titulo,
      cor: chat.cor,
      emoji: chat.emoji,
      fixado: chat.fixado,
      arquivado: chat.arquivado,
      arquivadoEm: chat.arquivadoEm,
      criadoEm: chat.criadoEm,
      ultimaAtividadeEm: chat.ultimaAtividadeEm,
      mensagens: (chat.mensagens ?? []).map((msg) => ({
        idOrigem: msg.idOrigem ?? msg.uuid,
        conteudo: msg.conteudo,
        fixada: msg.fixada,
        editadaEm: msg.editadaEm,
        criadoEm: msg.criadoEm,
      })),
    }))

    return normalizarListaLegada('v2', dados.exportadoEm, chatsConvertidos, undefined)
  }

  const resultadoEnvelopeLocal = localStorageEnvelopeSchema.safeParse(conteudoBruto)
  if (resultadoEnvelopeLocal.success) {
    const brutoStorage = resultadoEnvelopeLocal.data['pipchat-storage']
    let parsedStorage: unknown = brutoStorage

    if (typeof brutoStorage === 'string') {
      try {
        parsedStorage = JSON.parse(brutoStorage)
      } catch {
        throw new Error('O conteúdo de "pipchat-storage" não contém um JSON válido.')
      }
    }

    const storageValido = localStorageDiretoSchema.safeParse(parsedStorage)
    if (!storageValido.success) {
      throw new Error('A estrutura interna de "pipchat-storage" é inválida.')
    }

    const estado = storageValido.data.state
    return normalizarListaLegada(
      'localstorage',
      null,
      estado.chats,
      estado.mensagens ?? estado.messages
    )
  }

  const resultadoLocalDireto = localStorageDiretoSchema.safeParse(conteudoBruto)
  if (resultadoLocalDireto.success) {
    const estado = resultadoLocalDireto.data.state
    return normalizarListaLegada(
      'localstorage',
      null,
      estado.chats,
      estado.mensagens ?? estado.messages
    )
  }

  const resultadoV1 = backupV1Schema.safeParse(conteudoBruto)
  if (resultadoV1.success) {
    const dados = resultadoV1.data
    return normalizarListaLegada(
      'pipchat-v1',
      dados.exportadoEm ?? dados.exportedAt,
      dados.chats,
      dados.mensagens ?? dados.messages
    )
  }

  throw new Error(
    'Formato de arquivo não reconhecido. Envie um backup PipChat v2, PipChat v1.0.0 ou exportação do localStorage (pipchat-storage).'
  )
}

function converterChatParaPayload(
  chat: ChatNormalizado,
  mensagens: MensagemNormalizada[],
  idOrigemOverride?: string | null
): ChatImportacaoPayload {
  const mensagensPayload: MensagemImportacaoPayload[] = mensagens.map((msg) => ({
    conteudo: msg.conteudo,
    idOrigem: msg.idOrigem,
    fixada: msg.fixada,
    editadaEm: msg.editadaEm,
    criadoEm: msg.criadoEm,
  }))

  return {
    titulo: chat.titulo,
    cor: chat.cor,
    emoji: chat.emoji,
    idOrigem: idOrigemOverride !== undefined ? idOrigemOverride : chat.idOrigem,
    fixado: chat.fixado,
    arquivado: chat.arquivado,
    arquivadoEm: chat.arquivadoEm,
    criadoEm: chat.criadoEm,
    ultimaAtividadeEm: chat.ultimaAtividadeEm,
    mensagens: mensagensPayload,
  }
}

/**
 * Divide os chats selecionados em lotes compatíveis com os limites da API,
 * preservando o rodízio contínuo de cores e fracionando chats com muitas mensagens.
 */
export function dividirChatsEmLotes(chats: ChatNormalizado[]): LoteEnvioImportacao[] {
  const lotes: LoteEnvioImportacao[] = []
  let chatsAtuais: ChatImportacaoPayload[] = []
  let chavesAtuais: string[] = []
  let mensagensNoLote = 0
  let indiceCorAcumulado = 0
  let indiceCorLoteAtual = 0

  const descarregarLote = () => {
    if (chatsAtuais.length === 0) return
    lotes.push({
      chavesLocaisChats: chavesAtuais,
      payload: {
        chats: chatsAtuais,
        indiceCorInicial: indiceCorLoteAtual,
      },
      totalMensagens: mensagensNoLote,
      continuacaoDeChat: false,
    })
    chatsAtuais = []
    chavesAtuais = []
    mensagensNoLote = 0
    indiceCorLoteAtual = indiceCorAcumulado
  }

  for (const chat of chats) {
    if (chat.mensagens.length > MAX_MENSAGENS_POR_CHAT_POR_LOTE) {
      descarregarLote()
      const idOrigemSegmentado = chat.idOrigem ?? `importacao-local-${chat.chaveLocal}`
      const consomeCor = chat.cor === null ? 1 : 0

      for (
        let inicio = 0;
        inicio < chat.mensagens.length;
        inicio += MAX_MENSAGENS_POR_CHAT_POR_LOTE
      ) {
        const blocoMensagens = chat.mensagens.slice(
          inicio,
          inicio + MAX_MENSAGENS_POR_CHAT_POR_LOTE
        )
        lotes.push({
          chavesLocaisChats: [chat.chaveLocal],
          payload: {
            chats: [converterChatParaPayload(chat, blocoMensagens, idOrigemSegmentado)],
            indiceCorInicial: indiceCorAcumulado,
          },
          totalMensagens: blocoMensagens.length,
          continuacaoDeChat: inicio > 0,
        })
      }

      indiceCorAcumulado += consomeCor
      indiceCorLoteAtual = indiceCorAcumulado
      continue
    }

    const excedeChats = chatsAtuais.length >= MAX_CHATS_POR_LOTE
    const excedeMensagens =
      chatsAtuais.length > 0 && mensagensNoLote + chat.mensagens.length > MAX_MENSAGENS_POR_LOTE

    if (excedeChats || excedeMensagens) {
      descarregarLote()
    }

    chatsAtuais.push(converterChatParaPayload(chat, chat.mensagens))
    chavesAtuais.push(chat.chaveLocal)
    mensagensNoLote += chat.mensagens.length

    if (chat.cor === null) {
      indiceCorAcumulado += 1
    }
  }

  descarregarLote()

  return lotes
}
