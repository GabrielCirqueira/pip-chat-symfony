import { AppContainer } from '@/layouts'
import { useSEO } from '@/shared/hooks'
import { Button, Container, HStack, Heading, Text, VStack } from '@chakra-ui/react'
import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { PreviaImportacao, ProgressoERelatorioImportacao, SeletorArquivoBackup } from './components'
import { useImportarBackup } from './hooks'
import type { PreviaBackupNormalizado } from './types'
import { normalizarBackup } from './utils'

export function Component() {
  const [nomeArquivo, setNomeArquivo] = useState<string | null>(null)
  const [erroLeitura, setErroLeitura] = useState<string | null>(null)
  const [previa, setPrevia] = useState<PreviaBackupNormalizado | null>(null)
  const [chavesSelecionadas, setChavesSelecionadas] = useState<Set<string>>(() => new Set())

  const { importando, progresso, resultado, chatsComFalha, executar, limpar } = useImportarBackup()

  useSEO({
    title: 'Importar backup — PipChat',
    description: 'Importe backups do PipChat v2, PipChat antigo v1.0.0 ou localStorage.',
    keywords: 'pipchat, importacao, backup, json',
    noindex: true,
  })

  async function aoSelecionarArquivo(arquivo: File) {
    setErroLeitura(null)
    setNomeArquivo(arquivo.name)
    limpar()

    try {
      const texto = await arquivo.text()
      const json: unknown = JSON.parse(texto)
      const normalizado = normalizarBackup(json)

      setPrevia(normalizado)
      setChavesSelecionadas(new Set(normalizado.chats.map((chat) => chat.chaveLocal)))
    } catch (erro) {
      setPrevia(null)
      setChavesSelecionadas(new Set())
      if (erro instanceof SyntaxError) {
        setErroLeitura('O arquivo selecionado não contém um JSON válido.')
        return
      }
      setErroLeitura(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível ler ou interpretar o arquivo selecionado.'
      )
    }
  }

  function aoAlternarChat(chaveLocal: string, selecionado: boolean) {
    setChavesSelecionadas((anterior) => {
      const proximo = new Set(anterior)
      if (selecionado) {
        proximo.add(chaveLocal)
      } else {
        proximo.delete(chaveLocal)
      }
      return proximo
    })
  }

  function aoSelecionarTodos() {
    if (!previa) return
    setChavesSelecionadas(new Set(previa.chats.map((chat) => chat.chaveLocal)))
  }

  function aoDesmarcarTodos() {
    setChavesSelecionadas(new Set())
  }

  function aoIniciarImportacao() {
    if (!previa) return
    const selecionados = previa.chats.filter((chat) => chavesSelecionadas.has(chat.chaveLocal))
    void executar(selecionados)
  }

  function aoTentarNovamenteFalhas() {
    if (chatsComFalha.length === 0) return
    void executar(chatsComFalha)
  }

  return (
    <AppContainer>
      <Container maxW="4xl">
        <VStack align="stretch" gap="6">
          <HStack justify="space-between" align="start" flexWrap="wrap" gap="3">
            <VStack align="start" gap="1">
              <Heading as="h1" size="2xl">
                Importar backup
              </Heading>
              <Text color="fg.muted" fontSize="sm">
                Carregue um arquivo JSON para conferir a prévia e importar seus chats sem duplicar
                nem apagar o que já existe na sua conta.
              </Text>
            </VStack>

            <Button asChild variant="outline" size="sm">
              <RouterLink to="/app/configuracoes">
                <ArrowLeft size={15} />
                Voltar para configurações
              </RouterLink>
            </Button>
          </HStack>

          <SeletorArquivoBackup
            desabilitado={importando}
            nomeArquivoAtual={nomeArquivo}
            erroLeitura={erroLeitura}
            aoSelecionarArquivo={aoSelecionarArquivo}
          />

          {previa && (
            <PreviaImportacao
              previa={previa}
              chavesSelecionadas={chavesSelecionadas}
              desabilitado={importando}
              aoAlternarChat={aoAlternarChat}
              aoSelecionarTodos={aoSelecionarTodos}
              aoDesmarcarTodos={aoDesmarcarTodos}
              aoIniciarImportacao={aoIniciarImportacao}
            />
          )}

          <ProgressoERelatorioImportacao
            importando={importando}
            progresso={progresso}
            resultado={resultado}
            chatsComFalha={chatsComFalha}
            aoTentarNovamenteFalhas={aoTentarNovamenteFalhas}
          />
        </VStack>
      </Container>
    </AppContainer>
  )
}
