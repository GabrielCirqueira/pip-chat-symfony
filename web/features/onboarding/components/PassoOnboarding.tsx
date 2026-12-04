import { Box, Button, Center, HStack, Text, VStack } from '@chakra-ui/react'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'

interface PassoOnboardingProps {
  numero: number
  titulo: string
  descricao: string
  concluido: boolean
  textoAcao: string
  iconeAcao: ReactNode
  aoAgir: () => void
  acaoDesabilitada?: boolean
}

export function PassoOnboarding({
  numero,
  titulo,
  descricao,
  concluido,
  textoAcao,
  iconeAcao,
  aoAgir,
  acaoDesabilitada = false,
}: PassoOnboardingProps) {
  return (
    <Box
      as="li"
      listStyleType="none"
      p="4"
      rounded="xl"
      borderWidth="1px"
      borderColor={concluido ? 'green.muted' : 'border.muted'}
      bg={concluido ? 'green.subtle' : 'bg.panel'}
      transitionProperty="background-color, border-color"
      transitionDuration="moderate"
    >
      <VStack align="stretch" gap="3" h="full">
        <HStack gap="3" align="start">
          <Center
            boxSize="7"
            flexShrink={0}
            rounded="full"
            fontSize="sm"
            fontWeight="bold"
            bg={concluido ? 'green.solid' : 'brand.subtle'}
            color={concluido ? 'green.contrast' : 'brand.fg'}
          >
            {concluido ? <Check size={15} aria-label="Concluído" /> : numero}
          </Center>
          <VStack align="start" gap="0.5">
            <Text fontWeight="semibold" fontSize="sm">
              {titulo}
            </Text>
            <Text fontSize="xs" color="fg.muted">
              {descricao}
            </Text>
          </VStack>
        </HStack>

        {!concluido && (
          <Button
            type="button"
            size="xs"
            variant="outline"
            alignSelf="start"
            mt="auto"
            disabled={acaoDesabilitada}
            onClick={aoAgir}
          >
            {iconeAcao}
            {textoAcao}
          </Button>
        )}
      </VStack>
    </Box>
  )
}
