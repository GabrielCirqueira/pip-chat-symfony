import { useExportarTudo } from '@/shared/hooks'
import { Button, HStack } from '@chakra-ui/react'
import { Download, History, Upload } from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'
import { SecaoConfiguracao } from './SecaoConfiguracao'

export function AbaDados() {
  const exportarTudo = useExportarTudo()

  return (
    <>
      <SecaoConfiguracao
        titulo="Backup"
        descricao="Baixe todos os seus chats e mensagens em um arquivo JSON (versão 2) ou restaure um backup."
      >
        <HStack gap="2" flexWrap="wrap">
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
          <Button asChild variant="outline" size="sm">
            <RouterLink to="/app/importacao">
              <Upload size={15} />
              Importar backup
            </RouterLink>
          </Button>
        </HStack>
      </SecaoConfiguracao>

      <SecaoConfiguracao
        titulo="Histórico do PipChat antigo"
        descricao="Traga as anotações do PipChat antigo: aceita o arquivo de backup 1.0.0 ou o conteúdo copiado do navegador. Reimportar não duplica nada."
      >
        <HStack>
          <Button asChild variant="outline" size="sm">
            <RouterLink to="/app/importacao">
              <History size={15} />
              Trazer meu histórico antigo
            </RouterLink>
          </Button>
        </HStack>
      </SecaoConfiguracao>
    </>
  )
}
