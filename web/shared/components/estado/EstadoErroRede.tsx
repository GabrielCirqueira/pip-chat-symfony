import { Box, Button, Center, Heading, Text, VStack } from '@chakra-ui/react'
import { AlertCircle, RotateCw } from 'lucide-react'

interface EstadoErroRedeProps {
  titulo?: string
  descricao?: string
  aoTentarNovamente: () => void
  compacto?: boolean
}

export function EstadoErroRede({
  titulo = 'Não foi possível carregar os dados',
  descricao = 'Verifique sua conexão e tente novamente.',
  aoTentarNovamente,
  compacto = false,
}: EstadoErroRedeProps) {
  return (
    <Box
      p={compacto ? '4' : '8'}
      rounded="2xl"
      borderWidth="1px"
      borderColor="border"
      bg="bg.panel"
      textAlign="center"
      animationStyle="entrada-secao"
    >
      <VStack gap={compacto ? '2' : '3'} maxW="sm" mx="auto">
        <Center boxSize={compacto ? '9' : '12'} rounded="xl" bg="red.subtle" color="red.fg">
          <AlertCircle size={compacto ? 18 : 22} />
        </Center>
        <VStack gap="1">
          <Heading as="h2" size={compacto ? 'xs' : 'md'} fontFamily="heading">
            {titulo}
          </Heading>
          <Text fontSize={compacto ? 'xs' : 'sm'} color="fg.muted">
            {descricao}
          </Text>
        </VStack>
        <Button
          type="button"
          size={compacto ? 'xs' : 'sm'}
          variant="outline"
          onClick={aoTentarNovamente}
        >
          <RotateCw size={14} />
          Tentar novamente
        </Button>
      </VStack>
    </Box>
  )
}
