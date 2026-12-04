import { Box, Heading, Text, VStack } from '@chakra-ui/react'
import type { ReactNode } from 'react'

interface SecaoConfiguracaoProps {
  titulo: string
  descricao?: string
  children: ReactNode
}

export function SecaoConfiguracao({ titulo, descricao, children }: SecaoConfiguracaoProps) {
  return (
    <Box
      as="section"
      p={{ base: '4', md: '6' }}
      rounded="xl"
      borderWidth="1px"
      borderColor="border"
      bg="bg.panel"
      animationStyle="entrada-secao"
    >
      <VStack align="stretch" gap="4">
        <VStack align="start" gap="0.5">
          <Heading as="h2" size="md">
            {titulo}
          </Heading>
          {descricao && (
            <Text fontSize="sm" color="fg.muted">
              {descricao}
            </Text>
          )}
        </VStack>
        {children}
      </VStack>
    </Box>
  )
}
