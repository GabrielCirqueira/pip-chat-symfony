import { AppContainer } from '@/layouts'
import { useSEO } from '@/shared/hooks'
import { Container, Heading, Tabs, Text, VStack } from '@chakra-ui/react'
import { Database, Palette, ShieldAlert, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AbaAparencia, AbaConta, AbaDados, FormularioPerfil, FormularioSenha } from './components'
import type { AbaConfiguracoes } from './types'

const ABAS: { valor: AbaConfiguracoes; rotulo: string; icone: ReactNode }[] = [
  { valor: 'perfil', rotulo: 'Perfil', icone: <UserRound size={15} /> },
  { valor: 'aparencia', rotulo: 'Aparência', icone: <Palette size={15} /> },
  { valor: 'dados', rotulo: 'Dados', icone: <Database size={15} /> },
  { valor: 'conta', rotulo: 'Conta', icone: <ShieldAlert size={15} /> },
]

const ABA_PADRAO: AbaConfiguracoes = 'perfil'

function isAbaConfiguracoes(valor: string | null): valor is AbaConfiguracoes {
  return ABAS.some((aba) => aba.valor === valor)
}

export function Component() {
  const [parametros, setParametros] = useSearchParams()
  const abaDaUrl = parametros.get('aba')
  const abaAtiva = isAbaConfiguracoes(abaDaUrl) ? abaDaUrl : ABA_PADRAO

  useSEO({
    title: 'Configurações — PipChat',
    description: 'Perfil, aparência, dados e conta do PipChat.',
    keywords: 'pipchat, configuracoes, conta, tema, backup',
    noindex: true,
  })

  function aoTrocarAba(valor: string) {
    setParametros({ aba: valor }, { replace: true })
  }

  return (
    <AppContainer>
      <Container maxW="3xl">
        <VStack align="stretch" gap="6">
          <VStack align="start" gap="1">
            <Heading as="h1" size="2xl">
              Configurações
            </Heading>
            <Text color="fg.muted" fontSize="sm">
              Gerencie seu perfil, a aparência do aplicativo, seus dados e sua conta.
            </Text>
          </VStack>

          <Tabs.Root
            value={abaAtiva}
            onValueChange={(detalhes) => aoTrocarAba(detalhes.value)}
            variant="line"
            colorPalette="brand"
            lazyMount
          >
            <Tabs.List overflowX="auto">
              {ABAS.map((aba) => (
                <Tabs.Trigger key={aba.valor} value={aba.valor}>
                  {aba.icone}
                  {aba.rotulo}
                </Tabs.Trigger>
              ))}
            </Tabs.List>

            <Tabs.Content value="perfil">
              <VStack align="stretch" gap="4">
                <FormularioPerfil />
                <FormularioSenha />
              </VStack>
            </Tabs.Content>
            <Tabs.Content value="aparencia">
              <AbaAparencia />
            </Tabs.Content>
            <Tabs.Content value="dados">
              <VStack align="stretch" gap="4">
                <AbaDados />
              </VStack>
            </Tabs.Content>
            <Tabs.Content value="conta">
              <VStack align="stretch" gap="4">
                <AbaConta />
              </VStack>
            </Tabs.Content>
          </Tabs.Root>
        </VStack>
      </Container>
    </AppContainer>
  )
}
