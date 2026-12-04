import { corDoChat } from '@/shared/utils'
import {
  Badge,
  Box,
  Center,
  HStack,
  Heading,
  IconButton,
  Menu,
  Portal,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Download,
  EllipsisVertical,
  Pencil,
  PictureInPicture2,
  Pin,
  PinOff,
} from 'lucide-react'
import { type ReactNode, memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import type { Chat } from '../types'
import { formatarContagemNotas } from '../utils'

interface AcaoCabecalho {
  chave: string
  rotulo: string
  icone: ReactNode
  aoSelecionar: () => void
  ativa?: boolean
  carregando?: boolean
}

interface CabecalhoChatProps {
  chat: Chat
  aoEditar: () => void
  aoAlternarFixacao: () => void
  aoAlternarArquivamento: () => void
  aoAbrirPictureInPicture?: () => void
  aoExportar?: () => void
  exportando?: boolean
}

export const CabecalhoChat = memo(function CabecalhoChat({
  chat,
  aoEditar,
  aoAlternarFixacao,
  aoAlternarArquivamento,
  aoAbrirPictureInPicture,
  aoExportar,
  exportando = false,
}: CabecalhoChatProps) {
  const tokens = corDoChat(chat.cor)

  const acoes: AcaoCabecalho[] = [
    ...(aoExportar
      ? [
          {
            chave: 'exportar',
            rotulo: 'Exportar chat em JSON',
            icone: <Download size={16} />,
            carregando: exportando,
            aoSelecionar: aoExportar,
          },
        ]
      : []),
    ...(chat.arquivado
      ? []
      : [
          {
            chave: 'fixar',
            rotulo: chat.fixado ? 'Desafixar chat' : 'Fixar chat',
            icone: chat.fixado ? <PinOff size={16} /> : <Pin size={16} />,
            ativa: chat.fixado,
            aoSelecionar: aoAlternarFixacao,
          },
        ]),
    {
      chave: 'arquivar',
      rotulo: chat.arquivado ? 'Restaurar chat' : 'Arquivar chat',
      icone: chat.arquivado ? <ArchiveRestore size={16} /> : <Archive size={16} />,
      aoSelecionar: aoAlternarArquivamento,
    },
    {
      chave: 'editar',
      rotulo: 'Editar chat',
      icone: <Pencil size={16} />,
      aoSelecionar: aoEditar,
    },
  ]

  return (
    <Box
      px={{ base: '4', md: '6' }}
      py="3.5"
      bg={tokens.suave}
      borderBottomWidth="1px"
      borderColor={tokens.borda}
      flexShrink={0}
    >
      <HStack justify="space-between" gap="3" maxW="4xl" mx="auto">
        <HStack gap="3" minW="0" flex="1">
          <IconButton
            asChild
            variant="ghost"
            size="sm"
            color={tokens.destaque}
            aria-label="Voltar para o início"
          >
            <RouterLink to="/app">
              <ArrowLeft size={18} />
            </RouterLink>
          </IconButton>

          <Center
            boxSize="10"
            rounded="xl"
            bg={tokens.escuro}
            borderWidth="1px"
            borderColor={tokens.borda}
            fontSize="xl"
            flexShrink={0}
          >
            <Text as="span" aria-hidden="true">
              {chat.emoji}
            </Text>
          </Center>

          <VStack align="start" gap="0.5" minW="0" flex="1">
            <HStack gap="2" maxW="full">
              <Heading as="h1" size="md" color="fg" lineClamp={1} fontFamily="heading">
                {chat.titulo}
              </Heading>
              {chat.arquivado && (
                <Badge size="sm" variant="subtle" colorPalette="brand" flexShrink={0}>
                  <Archive size={11} />
                  Arquivado
                </Badge>
              )}
            </HStack>

            <Text fontSize="xs" color={tokens.destaque} fontWeight="medium">
              {formatarContagemNotas(chat.totalMensagens)}
            </Text>
          </VStack>
        </HStack>

        <HStack gap="1" flexShrink={0}>
          {aoAbrirPictureInPicture && (
            <IconButton
              type="button"
              variant="ghost"
              size="sm"
              color={tokens.destaque}
              aria-label="Abrir chat em janela flutuante"
              onClick={aoAbrirPictureInPicture}
            >
              <PictureInPicture2 size={16} />
            </IconButton>
          )}

          <HStack gap="1" display={{ base: 'none', md: 'flex' }}>
            {acoes.map((acao) => (
              <IconButton
                key={acao.chave}
                type="button"
                variant={acao.ativa ? 'subtle' : 'ghost'}
                bg={acao.ativa ? tokens.escuro : undefined}
                size="sm"
                color={tokens.destaque}
                aria-label={acao.rotulo}
                aria-pressed={acao.ativa}
                loading={acao.carregando}
                onClick={acao.aoSelecionar}
              >
                {acao.icone}
              </IconButton>
            ))}
          </HStack>

          <Menu.Root>
            <Menu.Trigger asChild>
              <IconButton
                type="button"
                variant="ghost"
                size="sm"
                color={tokens.destaque}
                aria-label="Mais ações do chat"
                display={{ base: 'inline-flex', md: 'none' }}
              >
                <EllipsisVertical size={16} />
              </IconButton>
            </Menu.Trigger>
            <Portal>
              <Menu.Positioner>
                <Menu.Content>
                  {acoes.map((acao) => (
                    <Menu.Item
                      key={acao.chave}
                      value={acao.chave}
                      disabled={acao.carregando}
                      onClick={acao.aoSelecionar}
                    >
                      {acao.icone}
                      {acao.rotulo}
                    </Menu.Item>
                  ))}
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>
        </HStack>
      </HStack>
    </Box>
  )
})
