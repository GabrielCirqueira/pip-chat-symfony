import { Box, Button, Center, Heading, Text, VStack } from '@chakra-ui/react'
import { MessageCirclePlus, Plus } from 'lucide-react'

interface EstadoVazioChatsProps {
  aoCriar: () => void
}

export function EstadoVazioChats({ aoCriar }: EstadoVazioChatsProps) {
  return (
    <Box
      p={{ base: '8', md: '12' }}
      rounded="2xl"
      borderWidth="1px"
      borderStyle="dashed"
      borderColor="border"
      bg="bg.subtle"
    >
      <VStack gap="4" textAlign="center" maxW="md" mx="auto">
        <Center boxSize="14" rounded="2xl" bg="brand.subtle" color="brand.fg">
          <MessageCirclePlus size={28} />
        </Center>

        <VStack gap="1.5">
          <Heading as="h2" size="lg" fontFamily="heading">
            Crie seu primeiro chat
          </Heading>
          <Text fontSize="sm" color="fg.muted">
            Separe ideias, tarefas e lembretes por assunto usando cores e emojis. Tudo em um só
            lugar.
          </Text>
        </VStack>

        <Button
          type="button"
          colorPalette="brand"
          size="md"
          onClick={aoCriar}
          transition="all 0.15s ease"
        >
          <Plus size={16} />
          Criar primeiro chat
        </Button>
      </VStack>
    </Box>
  )
}

