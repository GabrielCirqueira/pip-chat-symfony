import { useEtiquetas } from '@/shared/hooks'
import { HStack, Text } from '@chakra-ui/react'
import { ChipsEtiqueta } from './ChipsEtiqueta'

interface BarraEtiquetasProps {
  limite?: number
}

export function BarraEtiquetas({ limite = 12 }: BarraEtiquetasProps) {
  const { data: etiquetas } = useEtiquetas()

  if (!etiquetas || etiquetas.length === 0) {
    return null
  }

  return (
    <HStack gap="3" align="center" flexWrap="wrap">
      <Text
        as="span"
        fontSize="xs"
        color="fg.subtle"
        textTransform="uppercase"
        letterSpacing="wider"
        fontWeight="semibold"
      >
        Etiquetas
      </Text>
      <ChipsEtiqueta etiquetas={etiquetas.slice(0, limite)} />
    </HStack>
  )
}
