import type { EtiquetaResumo } from '@/shared/types'
import { Button, HStack } from '@chakra-ui/react'
import { useNavigate } from 'react-router-dom'

interface ChipsEtiquetaProps {
  etiquetas: EtiquetaResumo[]
  aoSelecionar?: (nome: string) => void
}

export function ChipsEtiqueta({ etiquetas, aoSelecionar }: ChipsEtiquetaProps) {
  const navigate = useNavigate()

  function selecionar(nome: string) {
    if (aoSelecionar) {
      aoSelecionar(nome)
      return
    }

    navigate(`/app/busca?etiqueta=${encodeURIComponent(nome)}`)
  }

  if (etiquetas.length === 0) {
    return null
  }

  return (
    <HStack gap="1.5" flexWrap="wrap">
      {etiquetas.map((etiqueta) => (
        <Button
          key={etiqueta.uuid}
          type="button"
          size="xs"
          variant="outline"
          rounded="full"
          px="2.5"
          h="6"
          fontSize="xs"
          color="fg.muted"
          bg="bg.subtle"
          borderColor="border.muted"
          _hover={{ bg: 'bg.emphasized' }}
          aria-label={`Buscar mensagens com a etiqueta ${etiqueta.nome}`}
          onClick={() => selecionar(etiqueta.nome)}
        >
          #{etiqueta.nome}
        </Button>
      ))}
    </HStack>
  )
}
