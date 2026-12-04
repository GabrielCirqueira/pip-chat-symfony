import { Box, Button, Heading, Text, VStack } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import { IlustracaoEstado } from './IlustracaoEstado'

interface EstadoVazioProps {
  icone: ReactNode
  titulo: string
  descricao: string
  textoBotao?: string
  iconeBotao?: ReactNode
  aoClicar?: () => void
}

export function EstadoVazio({
  icone,
  titulo,
  descricao,
  textoBotao,
  iconeBotao,
  aoClicar,
}: EstadoVazioProps) {
  return (
    <Box
      p={{ base: '8', md: '12' }}
      rounded="2xl"
      borderWidth="1px"
      borderStyle="dashed"
      borderColor="border"
      bg="bg.subtle"
      animationStyle="entrada-secao"
    >
      <VStack gap="4" textAlign="center" maxW="md" mx="auto">
        <IlustracaoEstado icone={icone} />

        <VStack gap="1.5">
          <Heading as="h2" size="lg" fontFamily="heading">
            {titulo}
          </Heading>
          <Text fontSize="sm" color="fg.muted">
            {descricao}
          </Text>
        </VStack>

        {textoBotao && aoClicar && (
          <Button type="button" colorPalette="brand" size="md" onClick={aoClicar}>
            {iconeBotao}
            {textoBotao}
          </Button>
        )}
      </VStack>
    </Box>
  )
}
