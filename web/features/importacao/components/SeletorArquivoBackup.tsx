import { Box, Button, HStack, Input, Text, VStack } from '@chakra-ui/react'
import { AlertCircle, FileJson, Upload } from 'lucide-react'
import { type ChangeEvent, type DragEvent, useRef, useState } from 'react'

interface SeletorArquivoBackupProps {
  nomeArquivoAtual: string | null
  erroLeitura: string | null
  desabilitado: boolean
  aoSelecionarArquivo: (arquivo: File) => void
}

export function SeletorArquivoBackup({
  nomeArquivoAtual,
  erroLeitura,
  desabilitado,
  aoSelecionarArquivo,
}: SeletorArquivoBackupProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [arrastando, setArrastando] = useState(false)

  const abrirSeletor = () => {
    if (desabilitado) return
    inputRef.current?.click()
  }

  const aoAlterarInput = (evento: ChangeEvent<HTMLInputElement>) => {
    const arquivo = evento.target.files?.[0]
    if (arquivo) {
      aoSelecionarArquivo(arquivo)
    }
    evento.target.value = ''
  }

  const aoArrastarSobre = (evento: DragEvent<HTMLDivElement>) => {
    evento.preventDefault()
    if (!desabilitado) {
      setArrastando(true)
    }
  }

  const aoSairArrasto = (evento: DragEvent<HTMLDivElement>) => {
    evento.preventDefault()
    setArrastando(false)
  }

  const aoSoltarArquivo = (evento: DragEvent<HTMLDivElement>) => {
    evento.preventDefault()
    setArrastando(false)
    if (desabilitado) return
    const arquivo = evento.dataTransfer.files?.[0]
    if (arquivo) {
      aoSelecionarArquivo(arquivo)
    }
  }

  return (
    <Box p="6" rounded="xl" borderWidth="1px" borderColor="border" bg="bg.panel">
      <VStack align="stretch" gap="4">
        <Input
          ref={inputRef}
          type="file"
          accept=".json,application/json"
          display="none"
          disabled={desabilitado}
          onChange={aoAlterarInput}
        />

        <Box
          p="8"
          rounded="xl"
          borderWidth="2px"
          borderStyle="dashed"
          borderColor={arrastando ? 'brand.solid' : 'border'}
          bg={arrastando ? 'bg.subtle' : 'transparent'}
          transition="border-color 0.15s ease, background-color 0.15s ease"
          onDragOver={aoArrastarSobre}
          onDragLeave={aoSairArrasto}
          onDrop={aoSoltarArquivo}
        >
          <VStack gap="3" textAlign="center">
            <Box p="3" rounded="full" bg="bg.subtle" color="brand.solid">
              <Upload size={22} />
            </Box>

            <VStack gap="1">
              <Text fontSize="sm" fontWeight="semibold">
                Arraste e solte um arquivo JSON aqui
              </Text>
              <Text fontSize="xs" color="fg.muted">
                Compatível com PipChat v2, PipChat antigo (v1.0.0) e exportação do localStorage
                (pipchat-storage).
              </Text>
            </VStack>

            <Button
              type="button"
              colorPalette="brand"
              variant="outline"
              size="sm"
              disabled={desabilitado}
              onClick={abrirSeletor}
            >
              <FileJson size={15} />
              {nomeArquivoAtual ? 'Escolher outro arquivo' : 'Escolher arquivo JSON'}
            </Button>

            {nomeArquivoAtual ? (
              <Text fontSize="xs" color="fg.muted">
                Arquivo carregado:{' '}
                <Text as="span" fontWeight="medium" color="fg">
                  {nomeArquivoAtual}
                </Text>
              </Text>
            ) : null}
          </VStack>
        </Box>

        {erroLeitura ? (
          <HStack
            gap="2"
            p="3.5"
            rounded="lg"
            borderWidth="1px"
            borderColor="red.500"
            bg="bg.subtle"
            color="red.500"
          >
            <AlertCircle size={16} />
            <Text fontSize="sm">{erroLeitura}</Text>
          </HStack>
        ) : null}
      </VStack>
    </Box>
  )
}
