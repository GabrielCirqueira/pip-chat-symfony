import { usePreferenciaLocal } from '@/shared/hooks'
import { useAuthStore } from '@/stores'
import {
  Box,
  Button,
  HStack,
  Heading,
  IconButton,
  SimpleGrid,
  Stack,
  Text,
  VStack,
} from '@chakra-ui/react'
import { History, MessageSquarePlus, PenLine, PictureInPicture2, Sparkles, X } from 'lucide-react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useConcluirOnboarding, useCriarChatExemplo } from '../hooks'
import { CHAVE_PIP_EXPERIMENTADO } from '../progressoLocal'
import { PassoOnboarding } from './PassoOnboarding'

interface BoasVindasProps {
  totalChats: number
  totalNotas: number
  uuidChatParaAbrir: string | null
  aoCriarChat: () => void
}

export function BoasVindas({
  totalChats,
  totalNotas,
  uuidChatParaAbrir,
  aoCriarChat,
}: BoasVindasProps) {
  const navigate = useNavigate()
  const primeiroNome = useAuthStore((s) => s.usuario?.nomeCompleto.split(' ')[0] ?? '')
  const [pipExperimentado] = usePreferenciaLocal(CHAVE_PIP_EXPERIMENTADO, false)
  const concluirOnboarding = useConcluirOnboarding()
  const criarChatExemplo = useCriarChatExemplo()

  const passos = [
    {
      titulo: 'Crie seu primeiro chat',
      descricao: 'Um chat por assunto, com cor e emoji.',
      concluido: totalChats > 0,
      textoAcao: 'Criar chat',
      iconeAcao: <MessageSquarePlus size={13} />,
      aoAgir: aoCriarChat,
      acaoDesabilitada: false,
    },
    {
      titulo: 'Escreva uma nota',
      descricao: 'Use markdown, checklists e #etiquetas.',
      concluido: totalNotas > 0,
      textoAcao: 'Abrir chat',
      iconeAcao: <PenLine size={13} />,
      aoAgir: () => uuidChatParaAbrir && navigate(`/app/chats/${uuidChatParaAbrir}`),
      acaoDesabilitada: !uuidChatParaAbrir,
    },
    {
      titulo: 'Experimente o PiP',
      descricao: 'Abra um chat em janela flutuante pelo botão no topo dele.',
      concluido: pipExperimentado,
      textoAcao: 'Abrir chat',
      iconeAcao: <PictureInPicture2 size={13} />,
      aoAgir: () => uuidChatParaAbrir && navigate(`/app/chats/${uuidChatParaAbrir}`),
      acaoDesabilitada: !uuidChatParaAbrir,
    },
  ]

  const totalConcluidos = passos.filter((passo) => passo.concluido).length
  const tudoPronto = totalConcluidos === passos.length

  return (
    <Box
      as="section"
      aria-labelledby="titulo-boas-vindas"
      position="relative"
      p={{ base: '5', md: '6' }}
      rounded="2xl"
      borderWidth="1px"
      borderColor="brand.muted"
      bg="brand.subtle"
      animationStyle="entrada-secao"
    >
      <IconButton
        type="button"
        size="sm"
        variant="ghost"
        position="absolute"
        top="3"
        right="3"
        aria-label="Dispensar boas-vindas"
        loading={concluirOnboarding.isPending}
        onClick={() => concluirOnboarding.mutate()}
      >
        <X size={16} />
      </IconButton>

      <VStack align="stretch" gap="5">
        <VStack align="start" gap="1" pr="10">
          <HStack gap="2" color="brand.fg">
            <Sparkles size={16} />
            <Text
              fontSize="xs"
              fontWeight="semibold"
              textTransform="uppercase"
              letterSpacing="wider"
            >
              {tudoPronto ? 'Tudo pronto' : `${totalConcluidos} de ${passos.length} passos`}
            </Text>
          </HStack>
          <Heading as="h2" id="titulo-boas-vindas" size="lg" fontFamily="heading">
            {primeiroNome ? `Boas-vindas, ${primeiroNome}!` : 'Boas-vindas ao PipChat!'}
          </Heading>
          <Text fontSize="sm" color="fg.muted">
            {tudoPronto
              ? 'Você já conhece o essencial. Pode fechar este quadro quando quiser.'
              : 'Três passos rápidos para aproveitar o PipChat.'}
          </Text>
        </VStack>

        <SimpleGrid as="ol" columns={{ base: 1, md: 3 }} gap="3" m="0" p="0">
          {passos.map((passo, indice) => (
            <PassoOnboarding key={passo.titulo} numero={indice + 1} {...passo} />
          ))}
        </SimpleGrid>

        <Stack
          direction={{ base: 'column', sm: 'row' }}
          gap="3"
          p="4"
          rounded="xl"
          bg="bg.panel"
          borderWidth="1px"
          borderColor="border.muted"
          justify="space-between"
          align={{ base: 'stretch', sm: 'center' }}
        >
          <HStack gap="3" minW="0" flex="1" align="start">
            <Box flexShrink={0} pt="0.5" color="brand.fg">
              <History size={20} aria-hidden="true" />
            </Box>
            <VStack align="start" gap="0" minW="0" flex="1">
              <Text fontSize="sm" fontWeight="semibold">
                Trazer meu histórico do PipChat antigo
              </Text>
              <Text fontSize="xs" color="fg.muted">
                Importe o backup ou o conteúdo copiado do navegador. Nada é duplicado.
              </Text>
            </VStack>
          </HStack>
          <Button asChild size="sm" colorPalette="brand">
            <RouterLink to="/app/importacao">Importar histórico</RouterLink>
          </Button>
        </Stack>

        <HStack gap="2" flexWrap="wrap" justify="space-between">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            colorPalette="brand"
            loading={criarChatExemplo.isPending}
            onClick={() => criarChatExemplo.mutate()}
          >
            <Sparkles size={14} />
            Criar um chat de exemplo
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            color="fg.muted"
            loading={concluirOnboarding.isPending}
            onClick={() => concluirOnboarding.mutate()}
          >
            {tudoPronto ? 'Fechar' : 'Agora não, obrigado'}
          </Button>
        </HStack>
      </VStack>
    </Box>
  )
}
