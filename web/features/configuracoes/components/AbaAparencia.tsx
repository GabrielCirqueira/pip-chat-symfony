import { type PreferenciaTema, useTheme } from '@/contexts'
import { Button, HStack, Text } from '@chakra-ui/react'
import { Monitor, Moon, Sun } from 'lucide-react'
import type { ReactNode } from 'react'
import { SecaoConfiguracao } from './SecaoConfiguracao'

const OPCOES_TEMA: { valor: PreferenciaTema; rotulo: string; icone: ReactNode }[] = [
  { valor: 'light', rotulo: 'Claro', icone: <Sun size={15} /> },
  { valor: 'dark', rotulo: 'Escuro', icone: <Moon size={15} /> },
  { valor: 'system', rotulo: 'Do sistema', icone: <Monitor size={15} /> },
]

export function AbaAparencia() {
  const { preferencia, definirPreferencia, theme } = useTheme()

  return (
    <SecaoConfiguracao
      titulo="Tema"
      descricao="Escolha o tema do PipChat. “Do sistema” acompanha a configuração do seu aparelho."
    >
      <HStack gap="2" flexWrap="wrap" role="radiogroup" aria-label="Tema do aplicativo">
        {OPCOES_TEMA.map((opcao) => {
          const selecionado = preferencia === opcao.valor
          return (
            <Button
              key={opcao.valor}
              type="button"
              role="radio"
              aria-checked={selecionado}
              size="sm"
              variant={selecionado ? 'solid' : 'outline'}
              colorPalette={selecionado ? 'brand' : undefined}
              onClick={() => definirPreferencia(opcao.valor)}
            >
              {opcao.icone}
              {opcao.rotulo}
            </Button>
          )
        })}
      </HStack>
      {preferencia === 'system' && (
        <Text fontSize="xs" color="fg.muted">
          No momento, o sistema está no tema {theme === 'dark' ? 'escuro' : 'claro'}.
        </Text>
      )}
    </SecaoConfiguracao>
  )
}
