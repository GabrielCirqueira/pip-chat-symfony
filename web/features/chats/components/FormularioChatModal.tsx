import { DialogOuDrawer } from '@/shared/components/responsive'
import { corDoChat } from '@/shared/utils'
import {
  Box,
  Button,
  Center,
  Field,
  HStack,
  Input,
  SimpleGrid,
  Text,
  VStack,
} from '@chakra-ui/react'
import { Check } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { COR_CHAT_PADRAO, EMOJIS_CURADOS, EMOJI_CHAT_PADRAO, OPCOES_CORES_CHAT } from '../constants'
import { useCriarChat, useEditarChat } from '../hooks'
import { esquemaFormularioChat } from '../schemas'
import type { Chat, CorChat } from '../types'

interface FormularioChatModalProps {
  aberto: boolean
  aoFechar: () => void
  chatParaEditar?: Chat | null
}

interface ErrosFormulario {
  titulo?: string
  cor?: string
  emoji?: string
}

interface ConteudoFormularioChatProps {
  chatParaEditar?: Chat | null
  aoEnviarValido: (dados: { titulo: string; cor: CorChat; emoji: string }) => void
  idFormulario: string
}

function ConteudoFormularioChat({
  chatParaEditar,
  aoEnviarValido,
  idFormulario,
}: ConteudoFormularioChatProps) {
  const [titulo, setTitulo] = useState(chatParaEditar?.titulo ?? '')
  const [cor, setCor] = useState<CorChat>(chatParaEditar?.cor ?? COR_CHAT_PADRAO)
  const [emoji, setEmoji] = useState(chatParaEditar?.emoji ?? EMOJI_CHAT_PADRAO)
  const [erros, setErros] = useState<ErrosFormulario>({})

  const tokensPreview = corDoChat(cor)

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault()

    const validacao = esquemaFormularioChat.safeParse({ titulo, cor, emoji })

    if (!validacao.success) {
      const novosErros: ErrosFormulario = {}
      for (const issue of validacao.error.issues) {
        const campo = issue.path[0]
        if (campo === 'titulo' || campo === 'cor' || campo === 'emoji') {
          novosErros[campo] = issue.message
        }
      }
      setErros(novosErros)
      return
    }

    setErros({})
    aoEnviarValido(validacao.data)
  }

  return (
    <Box as="form" id={idFormulario} onSubmit={aoEnviar}>
      <VStack align="stretch" gap="5">
        <Box
          p="3.5"
          rounded="xl"
          bg={tokensPreview.suave}
          borderWidth="1px"
          borderColor={tokensPreview.borda}
          transition="all 0.15s ease"
        >
          <HStack gap="3">
            <Center
              boxSize="10"
              rounded="xl"
              bg={tokensPreview.escuro}
              borderWidth="1px"
              borderColor={tokensPreview.borda}
              fontSize="xl"
              flexShrink={0}
            >
              <Text as="span" aria-hidden="true">
                {emoji}
              </Text>
            </Center>
            <VStack align="start" gap="0" minW="0">
              <Text fontSize="xs" color={tokensPreview.destaque} fontWeight="semibold">
                Prévia do card
              </Text>
              <Text fontSize="md" fontWeight="bold" color="fg" truncate maxW="full">
                {titulo.trim() || 'Nome do chat'}
              </Text>
            </VStack>
          </HStack>
        </Box>

        <Field.Root invalid={Boolean(erros.titulo)}>
          <Field.Label>Título</Field.Label>
          <Input
            value={titulo}
            onChange={(evento) => {
              setTitulo(evento.target.value)
              if (erros.titulo) {
                setErros((anterior) => ({ ...anterior, titulo: undefined }))
              }
            }}
            placeholder="Ex.: Ideias de projetos, Compras, Estudos..."
            maxLength={255}
            autoFocus
          />
          {erros.titulo && <Field.ErrorText>{erros.titulo}</Field.ErrorText>}
        </Field.Root>

        <Field.Root invalid={Boolean(erros.cor)}>
          <Field.Label>Cor</Field.Label>
          <SimpleGrid columns={4} gap="2" width="full">
            {OPCOES_CORES_CHAT.map((opcao) => {
              const tokens = corDoChat(opcao.valor)
              const selecionada = cor === opcao.valor

              return (
                <Button
                  key={opcao.valor}
                  type="button"
                  size="sm"
                  variant="plain"
                  aria-pressed={selecionada}
                  onClick={() => setCor(opcao.valor)}
                  px="2.5"
                  py="2"
                  h="auto"
                  rounded="xl"
                  bg={tokens.suave}
                  color="fg"
                  borderWidth="2px"
                  borderColor={selecionada ? tokens.destaque : tokens.borda}
                  transition="all 0.15s ease"
                  _hover={{ borderColor: tokens.destaque }}
                >
                  <HStack gap="1.5" justify="center" w="full">
                    <Center
                      boxSize="4"
                      rounded="full"
                      bg={tokens.destaque}
                      color="bg"
                      flexShrink={0}
                    >
                      {selecionada && <Check size={11} strokeWidth={3} />}
                    </Center>
                    <Text as="span" fontSize="xs" fontWeight="medium" truncate>
                      {opcao.nome}
                    </Text>
                  </HStack>
                </Button>
              )
            })}
          </SimpleGrid>
          {erros.cor && <Field.ErrorText>{erros.cor}</Field.ErrorText>}
        </Field.Root>

        <Field.Root invalid={Boolean(erros.emoji)}>
          <Field.Label>Emoji</Field.Label>
          <SimpleGrid columns={{ base: 6, sm: 8 }} gap="1.5" width="full">
            {EMOJIS_CURADOS.map((item) => {
              const selecionado = emoji === item

              return (
                <Button
                  key={item}
                  type="button"
                  variant="plain"
                  aria-label={`Selecionar emoji ${item}`}
                  aria-pressed={selecionado}
                  onClick={() => setEmoji(item)}
                  h="10"
                  minW="0"
                  p="0"
                  rounded="xl"
                  fontSize="lg"
                  bg={selecionado ? tokensPreview.suave : 'bg.subtle'}
                  borderWidth="2px"
                  borderColor={selecionado ? tokensPreview.destaque : 'border.muted'}
                  transition="all 0.12s ease"
                  _hover={{ borderColor: tokensPreview.destaque, bg: tokensPreview.suave }}
                >
                  {item}
                </Button>
              )
            })}
          </SimpleGrid>
          {erros.emoji && <Field.ErrorText>{erros.emoji}</Field.ErrorText>}
        </Field.Root>
      </VStack>
    </Box>
  )
}

export function FormularioChatModal({
  aberto,
  aoFechar,
  chatParaEditar = null,
}: FormularioChatModalProps) {
  const navigate = useNavigate()
  const criarChat = useCriarChat()
  const editarChat = useEditarChat()

  const modoEdicao = Boolean(chatParaEditar)
  const salvando = criarChat.isPending || editarChat.isPending
  const idFormulario = modoEdicao ? 'formulario-editar-chat' : 'formulario-criar-chat'

  function aoEnviarValido(dados: { titulo: string; cor: CorChat; emoji: string }) {
    if (chatParaEditar) {
      editarChat.mutate(
        { uuid: chatParaEditar.uuid, input: dados },
        {
          onSuccess: () => {
            aoFechar()
          },
        }
      )
      return
    }

    criarChat.mutate(dados, {
      onSuccess: (novoChat) => {
        aoFechar()
        navigate(`/app/chats/${novoChat.uuid}`)
      },
    })
  }

  return (
    <DialogOuDrawer
      aberto={aberto}
      aoFechar={aoFechar}
      titulo={modoEdicao ? 'Editar chat' : 'Novo chat'}
      descricao={
        modoEdicao
          ? 'Ajuste o nome, a cor ou o emoji deste chat.'
          : 'Escolha um nome, uma cor e um emoji para organizar suas notas.'
      }
      footer={
        <HStack justify="flex-end" gap="2" w="full">
          <Button type="button" variant="ghost" onClick={aoFechar} disabled={salvando}>
            Cancelar
          </Button>
          <Button type="submit" form={idFormulario} colorPalette="brand" loading={salvando}>
            {modoEdicao ? 'Salvar alterações' : 'Criar chat'}
          </Button>
        </HStack>
      }
    >
      {aberto && (
        <ConteudoFormularioChat
          key={chatParaEditar?.uuid ?? 'novo'}
          chatParaEditar={chatParaEditar}
          aoEnviarValido={aoEnviarValido}
          idFormulario={idFormulario}
        />
      )}
    </DialogOuDrawer>
  )
}
