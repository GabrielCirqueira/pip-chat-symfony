import { AppContainer } from '@/layouts'
import { useSEO } from '@/shared/hooks'
import { Box, Container, Heading, Text, VStack } from '@chakra-ui/react'
import { useParams } from 'react-router-dom'

export function Component() {
  const { uuid } = useParams<{ uuid: string }>()

  useSEO({
    title: 'Chat — PipChat',
    description: 'Conversa e anotações no PipChat.',
    keywords: 'pipchat, chat, mensagens',
    noindex: true,
  })

  return (
    <AppContainer>
      <Container maxW="4xl">
        <VStack align="stretch" gap="6">
          <VStack align="start" gap="1">
            <Heading as="h1" size="xl">
              Chat
            </Heading>
            <Text fontSize="xs" color="fg.subtle">
              {uuid}
            </Text>
          </VStack>

          <Box p="8" rounded="xl" borderWidth="1px" borderColor="border" bg="bg.subtle">
            <Text fontSize="sm" color="fg.muted">
              A lista de mensagens e o composer serão montados nesta tela.
            </Text>
          </Box>
        </VStack>
      </Container>
    </AppContainer>
  )
}

