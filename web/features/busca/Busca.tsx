import { AppContainer } from '@/layouts'
import { useSEO } from '@/shared/hooks'
import { Box, Container, Heading, Text, VStack } from '@chakra-ui/react'

export function Component() {
  useSEO({
    title: 'Busca — PipChat',
    description: 'Busque mensagens e chats no PipChat.',
    keywords: 'pipchat, busca, mensagens',
    noindex: true,
  })

  return (
    <AppContainer>
      <Container maxW="4xl">
        <VStack align="stretch" gap="6">
          <VStack align="start" gap="1">
            <Heading as="h1" size="2xl">
              Busca
            </Heading>
            <Text color="fg.muted" fontSize="sm">
              Encontre rapidamente qualquer anotação nos seus chats.
            </Text>
          </VStack>

          <Box p="8" rounded="xl" borderWidth="1px" borderColor="border" bg="bg.subtle">
            <Text fontSize="sm" color="fg.muted">
              A busca completa em mensagens e chats será habilitada no próximo lote.
            </Text>
          </Box>
        </VStack>
      </Container>
    </AppContainer>
  )
}

