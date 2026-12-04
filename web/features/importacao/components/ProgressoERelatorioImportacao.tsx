import { formatarNumero } from '@/shared/utils'
import { Badge, Box, Button, Grid, HStack, Heading, Progress, Text, VStack } from '@chakra-ui/react'
import { AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'
import type { ChatNormalizado, ProgressoImportacao, ResultadoImportacao } from '../types'

interface ProgressoERelatorioImportacaoProps {
  importando: boolean
  progresso: ProgressoImportacao | null
  resultado: ResultadoImportacao | null
  chatsComFalha: ChatNormalizado[]
  aoTentarNovamenteFalhas: () => void
}

export function ProgressoERelatorioImportacao({
  importando,
  progresso,
  resultado,
  chatsComFalha,
  aoTentarNovamenteFalhas,
}: ProgressoERelatorioImportacaoProps) {
  if (!progresso && !resultado) return null

  return (
    <VStack align="stretch" gap="5">
      {progresso && (
        <Box p="6" rounded="xl" borderWidth="1px" borderColor="border" bg="bg.panel">
          <VStack align="stretch" gap="3">
            <HStack justify="space-between" gap="3" flexWrap="wrap">
              <Heading as="h2" size="md">
                {importando ? 'Importando lotes...' : 'Envio de lotes finalizado'}
              </Heading>
              <Text fontSize="xs" color="fg.muted">
                Lote {formatarNumero(progresso.loteAtual)} de {formatarNumero(progresso.totalLotes)}{' '}
                · {formatarNumero(progresso.chatsEnviados)}/{formatarNumero(progresso.totalChats)}{' '}
                chats · {formatarNumero(progresso.mensagensEnviadas)}/
                {formatarNumero(progresso.totalMensagens)} mensagens
              </Text>
            </HStack>

            <Progress.Root value={progresso.percentual} colorPalette="brand" size="md">
              <HStack gap="3">
                <Progress.Track flex="1">
                  <Progress.Range />
                </Progress.Track>
                <Progress.ValueText>{progresso.percentual}%</Progress.ValueText>
              </HStack>
            </Progress.Root>
          </VStack>
        </Box>
      )}

      {resultado && !importando && (
        <Box p="6" rounded="xl" borderWidth="1px" borderColor="border" bg="bg.panel">
          <VStack align="stretch" gap="5">
            <HStack justify="space-between" flexWrap="wrap" gap="3">
              <HStack gap="2">
                <Box
                  color={resultado.falhas.length === 0 ? 'green.500' : 'orange.500'}
                  display="inline-flex"
                >
                  {resultado.falhas.length === 0 ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <AlertCircle size={20} />
                  )}
                </Box>
                <Heading as="h2" size="md">
                  Relatório da importação
                </Heading>
              </HStack>

              <HStack gap="2" flexWrap="wrap">
                {chatsComFalha.length > 0 && (
                  <Button
                    type="button"
                    colorPalette="brand"
                    variant="outline"
                    size="sm"
                    onClick={aoTentarNovamenteFalhas}
                  >
                    <RotateCcw size={15} />
                    Tentar novamente o que falhou ({formatarNumero(chatsComFalha.length)})
                  </Button>
                )}
                <Button asChild size="sm" colorPalette="brand">
                  <RouterLink to="/app">Ir para os chats</RouterLink>
                </Button>
              </HStack>
            </HStack>

            <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }} gap="3">
              <Box p="3.5" rounded="lg" bg="bg.subtle" borderWidth="1px" borderColor="border">
                <Text fontSize="xs" color="fg.muted">
                  Chats criados
                </Text>
                <Text fontSize="xl" fontWeight="bold">
                  {formatarNumero(resultado.chatsCriados)}
                </Text>
              </Box>

              <Box p="3.5" rounded="lg" bg="bg.subtle" borderWidth="1px" borderColor="border">
                <Text fontSize="xs" color="fg.muted">
                  Chats já existentes
                </Text>
                <Text fontSize="xl" fontWeight="bold">
                  {formatarNumero(resultado.chatsExistentes)}
                </Text>
              </Box>

              <Box p="3.5" rounded="lg" bg="bg.subtle" borderWidth="1px" borderColor="border">
                <Text fontSize="xs" color="fg.muted">
                  Chats ignorados
                </Text>
                <Text fontSize="xl" fontWeight="bold">
                  {formatarNumero(resultado.chatsIgnorados)}
                </Text>
              </Box>

              <Box p="3.5" rounded="lg" bg="bg.subtle" borderWidth="1px" borderColor="border">
                <Text fontSize="xs" color="fg.muted">
                  Mensagens criadas
                </Text>
                <Text fontSize="xl" fontWeight="bold">
                  {formatarNumero(resultado.mensagensCriadas)}
                </Text>
              </Box>

              <Box p="3.5" rounded="lg" bg="bg.subtle" borderWidth="1px" borderColor="border">
                <Text fontSize="xs" color="fg.muted">
                  Mensagens já existentes
                </Text>
                <Text fontSize="xl" fontWeight="bold">
                  {formatarNumero(resultado.mensagensExistentes)}
                </Text>
              </Box>

              <Box p="3.5" rounded="lg" bg="bg.subtle" borderWidth="1px" borderColor="border">
                <Text fontSize="xs" color="fg.muted">
                  Mensagens ignoradas
                </Text>
                <Text fontSize="xl" fontWeight="bold">
                  {formatarNumero(resultado.mensagensIgnoradas)}
                </Text>
              </Box>
            </Grid>

            {resultado.falhas.length > 0 && (
              <VStack align="stretch" gap="2.5">
                <Heading as="h3" size="sm">
                  Falhas registradas ({formatarNumero(resultado.falhas.length)})
                </Heading>

                <VStack align="stretch" gap="2" maxH="60" overflowY="auto">
                  {resultado.falhas.map((falha, idx) => (
                    <Box
                      key={`${falha.tipo}-${falha.indice}-${idx}`}
                      p="3"
                      rounded="lg"
                      borderWidth="1px"
                      borderColor="red.500/30"
                      bg="bg.subtle"
                    >
                      <HStack justify="space-between" gap="2" mb="1">
                        <Text fontSize="xs" fontWeight="semibold">
                          {falha.identificador}
                        </Text>
                        <Badge size="xs" colorPalette="red" variant="subtle">
                          {falha.tipo}
                        </Badge>
                      </HStack>
                      <Text fontSize="xs" color="fg.muted">
                        {falha.motivo}
                      </Text>
                    </Box>
                  ))}
                </VStack>
              </VStack>
            )}
          </VStack>
        </Box>
      )}
    </VStack>
  )
}
