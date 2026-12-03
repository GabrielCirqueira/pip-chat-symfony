import type { MainLayoutContext } from '@/layouts'
import { useSEO } from '@/shared/hooks/useSEO'
import { useAuthStore } from '@/stores/useAuthStore'
import {
  Box,
  Button,
  Card,
  Center,
  Container,
  HStack,
  Heading,
  SimpleGrid,
  Text,
  VStack,
} from '@chakra-ui/react'
import { ArrowRight, MessageCircle, Palette, Smartphone, Sparkles } from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'

const beneficios = [
  {
    icone: MessageCircle,
    titulo: 'Conversas sem atrito',
    descricao:
      'Crie uma nota, escreva e continue depois. O importante fica guardado e fácil de achar.',
  },
  {
    icone: Palette,
    titulo: 'Organização visual',
    descricao:
      'Cada conversa tem cor e emoji próprios. Você reconhece tudo de relance, sem criar pastas.',
  },
  {
    icone: Smartphone,
    titulo: 'No computador e no celular',
    descricao:
      'A mesma experiência em qualquer tela, com tema claro e escuro e suas preferências salvas.',
  },
]

export function Component() {
  useSEO({
    title: 'PipChat — conversas simples e organizadas',
    description:
      'O PipChat guarda suas conversas em um só lugar, com cores, emojis e busca rápida. Simples de começar, fácil de continuar.',
    keywords: 'pipchat, chat, conversas, notas, organização, mensagens',
  })

  const { abrirModal } = useOutletContext<MainLayoutContext>()

  return <HomeContent onAbrirModal={abrirModal} />
}

function HomeContent({ onAbrirModal }: { onAbrirModal: () => void }) {
  const autenticado = useAuthStore((s) => s.autenticado)

  return (
    <Box flex="1">
      <Container maxW="6xl" px="6" pt={{ base: '16', md: '24' }} pb="16">
        <VStack align="center" textAlign="center" gap="8">
          <HStack px="3" py="1" rounded="full" borderWidth="1px" borderColor="catalist.brand.200">
            <Sparkles size={14} color="currentColor" />
            <Text as="span" fontSize="sm" fontWeight="medium">
              PipChat
            </Text>
          </HStack>

          <VStack gap="4">
            <Heading
              as="h1"
              fontSize={{ base: '4xl', md: '6xl' }}
              fontWeight="black"
              letterSpacing="tight"
              lineHeight="1.05"
            >
              Conversas simples,{' '}
              <Text as="span" color="catalist.brand.700">
                do seu jeito
              </Text>
            </Heading>
            <Text fontSize={{ base: 'md', md: 'lg' }} color="catalist.grey.600" maxW="2xl">
              Um lugar tranquilo para guardar ideias, organizar conversas e continuar exatamente de
              onde parou.
            </Text>
          </VStack>

          <HStack gap="3" wrap="wrap" justify="center">
            {autenticado ? (
              <Button asChild colorPalette="brand" size="lg">
                <Link to="/app">
                  Abrir minhas conversas
                  <ArrowRight size={16} />
                </Link>
              </Button>
            ) : (
              <>
                <Button type="button" onClick={onAbrirModal} colorPalette="brand" size="lg">
                  Entrar
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/cadastro">Criar conta</Link>
                </Button>
              </>
            )}
          </HStack>

          <Text fontSize="sm" color="catalist.grey.600">
            Grátis para começar. Sem complicação.
          </Text>
        </VStack>

        <SimpleGrid columns={{ base: 1, md: 3 }} gap="4" mt={{ base: '14', md: '20' }}>
          {beneficios.map((beneficio) => (
            <Card.Root key={beneficio.titulo}>
              <Card.Body gap="3" p="6">
                <Center
                  boxSize="10"
                  rounded="xl"
                  bg="catalist.brand.100"
                  color="catalist.brand.700"
                >
                  <beneficio.icone size={20} />
                </Center>
                <Card.Title fontSize="md" fontFamily="heading">
                  {beneficio.titulo}
                </Card.Title>
                <Text fontSize="sm" color="catalist.grey.600" lineHeight="relaxed">
                  {beneficio.descricao}
                </Text>
              </Card.Body>
            </Card.Root>
          ))}
        </SimpleGrid>
      </Container>
    </Box>
  )
}
