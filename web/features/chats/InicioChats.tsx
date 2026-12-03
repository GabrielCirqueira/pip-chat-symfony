import { AppContainer } from '@/layouts'
import { useSEO } from '@/shared/hooks'
import { Box, Container, Heading, Text, VStack } from '@chakra-ui/react'

export function Component() {
  useSEO({
    title: 'Início — PipChat',
    description: 'Seus chats e anotações rápidas no PipChat.',
    keywords: 'pipchat, notas, chats',
    noindex: true,
  })

  return (
    <AppContainer>
      <Container maxW="5xl">
        <VStack align="stretch" gap="6">
          <VStack align="start" gap="1">
            <Heading as="h1" size="2xl">
              Início
            </Heading>
            <Text color="fg.muted" fontSize="sm">
              Seus chats fixados e recentes ficarão organizados aqui.
            </Text>
          </VStack>

          <Box
            p="8"
            rounded="xl"
            borderWidth="1px"
            borderStyle="dashed"
            borderColor="border"
            bg="bg.subtle"
          >
            <VStack align="start" gap="2">
              <Heading as="h2" size="md">
                Nenhum chat carregado ainda
              </Heading>
              <Text fontSize="sm" color="fg.muted">
                Os cards coloridos e o botão de criação entram nos próximos passos.
              </Text>
            </VStack>
          </Box>
        </VStack>
      </Container>
    </AppContainer>
  )
}

