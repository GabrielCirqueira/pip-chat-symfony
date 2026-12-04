import { corDoChat, formatarData, formatarNumero } from '@/shared/utils'
import { Badge, Box, Button, Checkbox, Grid, HStack, Heading, Text, VStack } from '@chakra-ui/react'
import { AlertTriangle, Archive, CheckSquare, Pin, Square } from 'lucide-react'
import type { PreviaBackupNormalizado } from '../types'

interface PreviaImportacaoProps {
  previa: PreviaBackupNormalizado
  chavesSelecionadas: Set<string>
  desabilitado?: boolean
  aoAlternarChat: (chaveLocal: string, selecionado: boolean) => void
  aoSelecionarTodos: () => void
  aoDesmarcarTodos: () => void
  aoIniciarImportacao: () => void
}

export function PreviaImportacao({
  previa,
  chavesSelecionadas,
  desabilitado = false,
  aoAlternarChat,
  aoSelecionarTodos,
  aoDesmarcarTodos,
  aoIniciarImportacao,
}: PreviaImportacaoProps) {
  const chatsSelecionados = previa.chats.filter((chat) => chavesSelecionadas.has(chat.chaveLocal))
  const totalMensagensSelecionadas = chatsSelecionados.reduce(
    (acc, chat) => acc + chat.mensagens.length,
    0
  )
  const todosSelecionados =
    previa.chats.length > 0 && chavesSelecionadas.size === previa.chats.length

  const faixaDatas =
    previa.periodoInicio && previa.periodoFim
      ? `${formatarData(previa.periodoInicio)} até ${formatarData(previa.periodoFim)}`
      : previa.periodoInicio
        ? formatarData(previa.periodoInicio)
        : 'Sem datas registradas'

  return (
    <VStack align="stretch" gap="5">
      <Box p="6" rounded="xl" borderWidth="1px" borderColor="border" bg="bg.panel">
        <VStack align="stretch" gap="4">
          <HStack justify="space-between" flexWrap="wrap" gap="3">
            <VStack align="start" gap="1">
              <Heading as="h2" size="md">
                Prévia do backup
              </Heading>
              <Text fontSize="xs" color="fg.muted">
                Reimportar nunca duplica nem apaga dados: itens já existentes pelo identificador de
                origem são preservados.
              </Text>
            </VStack>
            <Badge colorPalette="brand" variant="subtle" size="md">
              {previa.rotuloFormato}
            </Badge>
          </HStack>

          <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap="3">
            <Box p="3.5" rounded="lg" bg="bg.subtle" borderWidth="1px" borderColor="border">
              <Text fontSize="xs" color="fg.muted">
                Chats no arquivo
              </Text>
              <Text fontSize="xl" fontWeight="bold">
                {formatarNumero(previa.chats.length)}
              </Text>
            </Box>

            <Box p="3.5" rounded="lg" bg="bg.subtle" borderWidth="1px" borderColor="border">
              <Text fontSize="xs" color="fg.muted">
                Mensagens no arquivo
              </Text>
              <Text fontSize="xl" fontWeight="bold">
                {formatarNumero(previa.totalMensagens)}
              </Text>
            </Box>

            <Box p="3.5" rounded="lg" bg="bg.subtle" borderWidth="1px" borderColor="border">
              <Text fontSize="xs" color="fg.muted">
                Faixa de datas
              </Text>
              <Text fontSize="sm" fontWeight="semibold" mt="1">
                {faixaDatas}
              </Text>
            </Box>

            <Box p="3.5" rounded="lg" bg="bg.subtle" borderWidth="1px" borderColor="border">
              <Text fontSize="xs" color="fg.muted">
                Problemas detectados
              </Text>
              <Text fontSize="xl" fontWeight="bold">
                {formatarNumero(previa.problemas.length)}
              </Text>
            </Box>
          </Grid>
        </VStack>
      </Box>

      {previa.problemas.length > 0 && (
        <Box p="5" rounded="xl" borderWidth="1px" borderColor="orange.500/40" bg="bg.panel">
          <VStack align="stretch" gap="3">
            <HStack gap="2">
              <Box color="orange.500" display="inline-flex">
                <AlertTriangle size={18} />
              </Box>
              <Heading as="h3" size="sm">
                Avisos encontrados na leitura ({formatarNumero(previa.problemas.length)})
              </Heading>
            </HStack>

            <VStack align="stretch" gap="2" maxH="48" overflowY="auto">
              {previa.problemas.map((problema) => (
                <Box key={problema.id} p="2.5" rounded="md" bg="bg.subtle">
                  <Text fontSize="xs" fontWeight="semibold">
                    {problema.identificador}
                  </Text>
                  <Text fontSize="xs" color="fg.muted">
                    {problema.motivo}
                  </Text>
                </Box>
              ))}
            </VStack>
          </VStack>
        </Box>
      )}

      <Box p="6" rounded="xl" borderWidth="1px" borderColor="border" bg="bg.panel">
        <VStack align="stretch" gap="4">
          <HStack justify="space-between" flexWrap="wrap" gap="3">
            <VStack align="start" gap="0.5">
              <Heading as="h3" size="md">
                Selecione os chats para importar
              </Heading>
              <Text fontSize="xs" color="fg.muted">
                {formatarNumero(chatsSelecionados.length)} de {formatarNumero(previa.chats.length)}{' '}
                chat(s) selecionado(s) · {formatarNumero(totalMensagensSelecionadas)} mensagem(ns)
              </Text>
            </VStack>

            <HStack gap="2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={desabilitado || todosSelecionados}
                onClick={aoSelecionarTodos}
              >
                <CheckSquare size={14} />
                Selecionar todos
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={desabilitado || chavesSelecionadas.size === 0}
                onClick={aoDesmarcarTodos}
              >
                <Square size={14} />
                Desmarcar todos
              </Button>
            </HStack>
          </HStack>

          {previa.chats.length === 0 ? (
            <Box p="6" rounded="lg" bg="bg.subtle" textAlign="center">
              <Text fontSize="sm" color="fg.muted">
                Nenhum chat válido foi encontrado neste arquivo.
              </Text>
            </Box>
          ) : (
            <VStack align="stretch" gap="2" maxH="96" overflowY="auto">
              {previa.chats.map((chat) => {
                const marcado = chavesSelecionadas.has(chat.chaveLocal)
                const tokensCor = chat.cor ? corDoChat(chat.cor) : null

                return (
                  <Box
                    key={chat.chaveLocal}
                    p="3"
                    rounded="lg"
                    borderWidth="1px"
                    borderColor={marcado ? 'brand.500/50' : 'border'}
                    bg={marcado ? 'bg.subtle' : 'bg.panel'}
                  >
                    <HStack justify="space-between" gap="3" align="center">
                      <Checkbox.Root
                        checked={marcado}
                        disabled={desabilitado}
                        colorPalette="brand"
                        onCheckedChange={(detalhes) =>
                          aoAlternarChat(chat.chaveLocal, detalhes.checked === true)
                        }
                      >
                        <Checkbox.HiddenInput />
                        <Checkbox.Control>
                          <Checkbox.Indicator />
                        </Checkbox.Control>
                        <Checkbox.Label>
                          <HStack gap="2.5">
                            <Box
                              w="2.5"
                              h="2.5"
                              rounded="full"
                              bg={tokensCor ? tokensCor.destaque : 'fg.muted'}
                              flexShrink={0}
                            />
                            <Text fontSize="sm" fontWeight="medium">
                              {chat.emoji ?? '💬'} {chat.titulo}
                            </Text>
                          </HStack>
                        </Checkbox.Label>
                      </Checkbox.Root>

                      <HStack gap="2" flexShrink={0}>
                        {chat.fixado && (
                          <Badge size="sm" variant="subtle">
                            <Pin size={11} />
                            Fixado
                          </Badge>
                        )}
                        {chat.arquivado && (
                          <Badge size="sm" variant="subtle">
                            <Archive size={11} />
                            Arquivado
                          </Badge>
                        )}
                        {!chat.cor && (
                          <Badge size="sm" variant="outline">
                            Cor automática
                          </Badge>
                        )}
                        <Badge size="sm" variant="surface">
                          {formatarNumero(chat.mensagens.length)} msg
                        </Badge>
                      </HStack>
                    </HStack>
                  </Box>
                )
              })}
            </VStack>
          )}

          <HStack justify="flex-end" pt="2">
            <Button
              type="button"
              colorPalette="brand"
              disabled={desabilitado || chatsSelecionados.length === 0}
              onClick={aoIniciarImportacao}
            >
              Importar {formatarNumero(chatsSelecionados.length)} chat(s) selecionado(s)
            </Button>
          </HStack>
        </VStack>
      </Box>
    </VStack>
  )
}
