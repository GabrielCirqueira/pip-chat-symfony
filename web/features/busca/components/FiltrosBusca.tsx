import { Button, HStack, Input, Text } from '@chakra-ui/react'
import { Calendar, Pin, X } from 'lucide-react'

interface FiltrosBuscaProps {
  de: string
  ate: string
  fixadas: string
  etiqueta: string
  chat: string
  aoAlterar: (novos: Record<string, string | number | undefined>) => void
}

export function FiltrosBusca({ de, ate, fixadas, etiqueta, chat, aoAlterar }: FiltrosBuscaProps) {
  return (
    <HStack gap="3" flexWrap="wrap">
      <HStack gap="1.5">
        <Text as="span" fontSize="xs" color="fg.muted" aria-hidden="true">
          <Calendar size={13} />
        </Text>
        <Input
          type="date"
          size="sm"
          w="auto"
          value={de}
          aria-label="Data inicial"
          onChange={(evento) => aoAlterar({ de: evento.target.value })}
        />
        <Text as="span" fontSize="xs" color="fg.subtle">
          até
        </Text>
        <Input
          type="date"
          size="sm"
          w="auto"
          value={ate}
          aria-label="Data final"
          onChange={(evento) => aoAlterar({ ate: evento.target.value })}
        />
      </HStack>

      <Button
        type="button"
        size="sm"
        variant={fixadas === 'true' ? 'subtle' : 'ghost'}
        colorPalette={fixadas === 'true' ? 'brand' : undefined}
        onClick={() => aoAlterar({ fixadas: fixadas === 'true' ? undefined : 'true' })}
      >
        <Pin size={13} />
        Fixadas
      </Button>

      {etiqueta && (
        <Button
          type="button"
          size="sm"
          variant="subtle"
          colorPalette="brand"
          onClick={() => aoAlterar({ etiqueta: undefined })}
        >
          #{etiqueta}
          <X size={13} />
        </Button>
      )}

      {chat && (
        <Button
          type="button"
          size="sm"
          variant="subtle"
          colorPalette="brand"
          onClick={() => aoAlterar({ chat: undefined })}
        >
          Chat específico
          <X size={13} />
        </Button>
      )}
    </HStack>
  )
}
