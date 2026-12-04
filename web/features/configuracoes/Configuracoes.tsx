import { useTheme } from '@/contexts'
import { AppContainer } from '@/layouts'
import { useExportarTudo, useSEO } from '@/shared/hooks'
import { useAuthStore } from '@/stores'
import { Box, Button, Container, HStack, Heading, Text, VStack } from '@chakra-ui/react'
import { Download, Moon, Sun, Upload } from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'

export function Component() {
  const usuario = useAuthStore((s) => s.usuario)
  const { theme, toggleTheme } = useTheme()
  const exportarTudo = useExportarTudo()

  useSEO({
    title: 'Configurações — PipChat',
    description: 'Preferências da sua conta e aparência do PipChat.',
    keywords: 'pipchat, configuracoes, conta, tema',
    noindex: true,
  })

  return (
    <AppContainer>
      <Container maxW="3xl">
        <VStack align="stretch" gap="6">
          <VStack align="start" gap="1">
            <Heading as="h1" size="2xl">
              Configurações
            </Heading>
            <Text color="fg.muted" fontSize="sm">
              Gerencie sua conta e a aparência do aplicativo.
            </Text>
          </VStack>

          <Box p="6" rounded="xl" borderWidth="1px" borderColor="border" bg="bg.panel">
            <VStack align="stretch" gap="3">
              <Heading as="h2" size="md">
                Conta
              </Heading>
              <VStack align="start" gap="1">
                <Text fontSize="sm" fontWeight="medium">
                  {usuario?.nomeCompleto}
                </Text>
                <Text fontSize="xs" color="fg.muted">
                  @{usuario?.username}
                </Text>
              </VStack>
            </VStack>
          </Box>

          <Box p="6" rounded="xl" borderWidth="1px" borderColor="border" bg="bg.panel">
            <HStack justify="space-between" gap="4">
              <VStack align="start" gap="0.5">
                <Heading as="h2" size="md">
                  Aparência
                </Heading>
                <Text fontSize="sm" color="fg.muted">
                  Tema atual: {theme === 'dark' ? 'Escuro' : 'Claro'}
                </Text>
              </VStack>
              <Button type="button" variant="outline" size="sm" onClick={toggleTheme}>
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                Alternar tema
              </Button>
            </HStack>
          </Box>

          <Box p="6" rounded="xl" borderWidth="1px" borderColor="border" bg="bg.panel">
            <HStack justify="space-between" gap="4" flexWrap="wrap">
              <VStack align="start" gap="0.5">
                <Heading as="h2" size="md">
                  Dados e backup
                </Heading>
                <Text fontSize="sm" color="fg.muted">
                  Exporte seus dados em JSON versão 2 ou importe backups antigos com prévia.
                </Text>
              </VStack>
              <HStack gap="2" flexWrap="wrap">
                <Button asChild variant="outline" size="sm">
                  <RouterLink to="/app/importacao">
                    <Upload size={15} />
                    Importar backup
                  </RouterLink>
                </Button>
                <Button
                  type="button"
                  colorPalette="brand"
                  size="sm"
                  loading={exportarTudo.isPending}
                  onClick={() => exportarTudo.mutate()}
                >
                  <Download size={15} />
                  Exportar backup
                </Button>
              </HStack>
            </HStack>
          </Box>
        </VStack>
      </Container>
    </AppContainer>
  )
}
