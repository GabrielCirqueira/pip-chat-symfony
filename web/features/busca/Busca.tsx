import { AppContainer } from '@/layouts'
import { EstadoErroRede, EstadoVazio } from '@/shared/components/estado'
import { useDebounce, useFiltrosUrl, useSEO } from '@/shared/hooks'
import { Box, Button, HStack, Heading, Input, Skeleton, Text, VStack } from '@chakra-ui/react'
import { Search, SearchX } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiltrosBusca } from './components/FiltrosBusca'
import { ResultadoBuscaItem } from './components/ResultadoBuscaItem'
import { useBuscaMensagens } from './hooks'
import type { ResultadoBusca } from './types'

const POR_PAGINA = 20

export function Component() {
  const navigate = useNavigate()
  const { q, etiqueta, chat, fixadas, de, ate, pagina, atualizarFiltros, limparFiltros } =
    useFiltrosUrl()

  const qDebounced = useDebounce(q, 400)

  const filtros = useMemo(
    () => ({
      q: qDebounced || undefined,
      etiqueta: etiqueta || undefined,
      chat: chat || undefined,
      fixadas: fixadas === 'true' ? true : undefined,
      de: de || undefined,
      ate: ate || undefined,
      pagina,
    }),
    [qDebounced, etiqueta, chat, fixadas, de, ate, pagina]
  )

  const { data: resultado, isLoading, isError, refetch } = useBuscaMensagens(filtros)

  useSEO({
    title: 'Busca — PipChat',
    description: 'Busque mensagens e chats no PipChat.',
    keywords: 'pipchat, busca, mensagens',
    noindex: true,
  })

  const itens = resultado?.data ?? []
  const total = resultado?.total ?? 0
  const temCriterio = Boolean(q || etiqueta || chat || fixadas || de || ate)
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA))

  function aoSelecionarResultado(item: ResultadoBusca) {
    navigate(`/app/chats/${item.chatUuid}?mensagem=${item.uuid}`)
  }

  function irParaPagina(novaPagina: number) {
    if (novaPagina < 1 || novaPagina > totalPaginas) return
    atualizarFiltros({ pagina: novaPagina })
  }

  return (
    <AppContainer maxWidth="4xl">
      <VStack align="stretch" gap="6">
        <VStack align="start" gap="1">
          <Heading as="h1" size="2xl" fontFamily="heading">
            Busca
          </Heading>
          <Text color="fg.muted" fontSize="sm">
            Encontre rapidamente qualquer anotação nos seus chats.
          </Text>
        </VStack>

        <VStack align="stretch" gap="4">
          <HStack gap="2">
            <Box position="relative" flex="1">
              <Text
                as="span"
                position="absolute"
                left="3"
                top="50%"
                transform="translateY(-50%)"
                color="fg.subtle"
                aria-hidden="true"
              >
                <Search size={16} />
              </Text>
              <Input
                value={q}
                onChange={(evento) => atualizarFiltros({ q: evento.target.value })}
                placeholder="Buscar nas mensagens..."
                pl="9"
                size="lg"
                aria-label="Buscar mensagens"
              />
            </Box>
            {temCriterio && (
              <Button type="button" variant="ghost" size="lg" onClick={limparFiltros}>
                Limpar
              </Button>
            )}
          </HStack>

          <FiltrosBusca
            de={de}
            ate={ate}
            fixadas={fixadas}
            etiqueta={etiqueta}
            chat={chat}
            aoAlterar={atualizarFiltros}
          />
        </VStack>

        {!temCriterio && (
          <EstadoVazio
            icone={<Search size={26} />}
            titulo="Comece a buscar"
            descricao="Digite um termo, escolha uma etiqueta ou filtre por período para encontrar suas anotações."
          />
        )}

        {temCriterio && isLoading && (
          <VStack align="stretch" gap="3">
            {[1, 2, 3].map((item) => (
              <Box
                key={item}
                p="4"
                rounded="xl"
                borderWidth="1px"
                borderColor="border.muted"
                bg="bg.panel"
              >
                <Skeleton h="4" w="40" rounded="md" mb="2" />
                <Skeleton h="3" w="full" rounded="md" />
              </Box>
            ))}
          </VStack>
        )}

        {temCriterio && isError && (
          <EstadoErroRede
            titulo="Não foi possível realizar a busca"
            aoTentarNovamente={() => refetch()}
          />
        )}

        {temCriterio && !isLoading && !isError && itens.length === 0 && (
          <EstadoVazio
            icone={<SearchX size={26} />}
            titulo="Nenhum resultado encontrado"
            descricao="Tente outros termos ou ajuste os filtros de busca."
          />
        )}

        {temCriterio && !isLoading && !isError && itens.length > 0 && (
          <VStack align="stretch" gap="3">
            <Text fontSize="sm" color="fg.muted">
              {total} {total === 1 ? 'resultado' : 'resultados'} encontrado
              {total === 1 ? '' : 's'}
            </Text>

            {itens.map((item, indice) => (
              <ResultadoBuscaItem
                key={item.uuid}
                indice={indice}
                resultado={item}
                consulta={q}
                aoSelecionar={aoSelecionarResultado}
              />
            ))}

            {totalPaginas > 1 && (
              <HStack justify="center" gap="2" pt="2">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={pagina <= 1}
                  onClick={() => irParaPagina(pagina - 1)}
                >
                  Anterior
                </Button>
                <Text fontSize="sm" color="fg.muted">
                  Página {pagina} de {totalPaginas}
                </Text>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={pagina >= totalPaginas}
                  onClick={() => irParaPagina(pagina + 1)}
                >
                  Próxima
                </Button>
              </HStack>
            )}
          </VStack>
        )}
      </VStack>
    </AppContainer>
  )
}
