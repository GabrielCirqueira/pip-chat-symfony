import { Box, Center } from '@chakra-ui/react'
import type { ReactNode } from 'react'

interface IlustracaoEstadoProps {
  icone: ReactNode
  tom?: 'brand' | 'red'
}

const BOLHAS_DECORATIVAS = [
  { top: '2', left: '0', boxSize: '3', bg: 'chat.azul.borda' },
  { top: '0', right: '3', boxSize: '2', bg: 'chat.rosa.borda' },
  { bottom: '3', right: '0', boxSize: '3.5', bg: 'chat.verde.borda' },
  { bottom: '0', left: '5', boxSize: '2', bg: 'chat.amarelo.borda' },
] as const

export function IlustracaoEstado({ icone, tom = 'brand' }: IlustracaoEstadoProps) {
  return (
    <Box position="relative" boxSize="28" aria-hidden="true">
      <Center position="absolute" inset="0" rounded="full" bg={`${tom}.subtle`} opacity="0.55" />
      <Center position="absolute" inset="4" rounded="full" bg={`${tom}.subtle`} />
      {BOLHAS_DECORATIVAS.map((bolha) => (
        <Box key={`${bolha.bg}`} position="absolute" rounded="full" {...bolha} />
      ))}
      <Center position="absolute" inset="0" animationStyle="flutuar">
        <Center
          boxSize="14"
          rounded="2xl"
          bg="bg.panel"
          color={`${tom}.fg`}
          borderWidth="1px"
          borderColor={`${tom}.muted`}
          shadow="sm"
        >
          {icone}
        </Center>
      </Center>
    </Box>
  )
}
