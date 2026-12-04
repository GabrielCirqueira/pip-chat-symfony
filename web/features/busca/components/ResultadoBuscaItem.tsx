import { atrasoEntradaEmCascata } from '@/config/theme/movimento'
import { formatarData } from '@/shared/utils'
import { Box, HStack, Text, VStack } from '@chakra-ui/react'
import type { ResultadoBusca } from '../types'
import { dividirTrechoParaDestaque } from '../utils'

interface ResultadoBuscaItemProps {
  resultado: ResultadoBusca
  consulta: string
  indice?: number
  aoSelecionar: (resultado: ResultadoBusca) => void
}

export function ResultadoBuscaItem({
  resultado,
  consulta,
  indice = 0,
  aoSelecionar,
}: ResultadoBuscaItemProps) {
  const partes = dividirTrechoParaDestaque(resultado.trecho, consulta)

  return (
    <Box
      w="full"
      textAlign="start"
      p="4"
      rounded="xl"
      borderWidth="1px"
      borderColor="border.muted"
      bg="bg.panel"
      animationStyle="entrada-secao"
      animationDelay={atrasoEntradaEmCascata(indice)}
      transitionProperty="background-color, border-color"
      transitionDuration="fast"
      _hover={{ borderColor: 'brand.solid', bg: 'bg.subtle' }}
      _focusVisible={{ outlineWidth: '2px', outlineColor: 'brand.focusRing' }}
      cursor="pointer"
      role="button"
      tabIndex={0}
      onClick={() => aoSelecionar(resultado)}
      onKeyDown={(evento) => {
        if (evento.key === 'Enter' || evento.key === ' ') {
          evento.preventDefault()
          aoSelecionar(resultado)
        }
      }}
    >
      <VStack align="stretch" gap="2">
        <HStack gap="2" justify="space-between">
          <HStack gap="2" minW="0">
            <Text as="span" fontSize="sm" flexShrink={0}>
              {resultado.chat.emoji}
            </Text>
            <Text fontSize="sm" fontWeight="semibold" truncate>
              {resultado.chat.titulo}
            </Text>
            {resultado.fixada && (
              <Text as="span" fontSize="xs" color="fg.subtle">
                Fixada
              </Text>
            )}
          </HStack>
          <Text as="span" fontSize="xs" color="fg.subtle" flexShrink={0}>
            {formatarData(resultado.criadoEm)}
          </Text>
        </HStack>

        <Text fontSize="sm" color="fg.muted" overflow="hidden" textOverflow="ellipsis" maxH="3.5em">
          {partes.map((parte, indice) =>
            parte.destacado ? (
              <Text as="mark" key={indice} bg="brand.subtle" color="brand.fg" px="0.5" rounded="xs">
                {parte.texto}
              </Text>
            ) : (
              <Text as="span" key={indice}>
                {parte.texto}
              </Text>
            )
          )}
        </Text>

        {resultado.etiquetas.length > 0 && (
          <HStack gap="1.5" flexWrap="wrap">
            {resultado.etiquetas.map((etiqueta) => (
              <Text
                as="span"
                key={etiqueta.uuid}
                fontSize="xs"
                color="fg.subtle"
                bg="bg.subtle"
                px="1.5"
                py="0.5"
                rounded="full"
                borderWidth="1px"
                borderColor="border.muted"
              >
                #{etiqueta.nome}
              </Text>
            ))}
          </HStack>
        )}
      </VStack>
    </Box>
  )
}
