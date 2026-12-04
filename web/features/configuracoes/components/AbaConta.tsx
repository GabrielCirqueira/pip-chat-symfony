import { useSair } from '@/features/auth'
import { formatarData } from '@/shared/utils'
import { useAuthStore } from '@/stores'
import { Button, HStack, Text } from '@chakra-ui/react'
import { LogOut, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { DialogoExcluirConta } from './DialogoExcluirConta'
import { SecaoConfiguracao } from './SecaoConfiguracao'

export function AbaConta() {
  const usuario = useAuthStore((s) => s.usuario)
  const sair = useSair()
  const [exclusaoAberta, setExclusaoAberta] = useState(false)

  return (
    <>
      <SecaoConfiguracao titulo="Sessão" descricao="Encerre o acesso neste aparelho.">
        {usuario?.criadoEm && (
          <Text fontSize="sm" color="fg.muted">
            Conta criada em {formatarData(usuario.criadoEm)}.
          </Text>
        )}
        <HStack>
          <Button type="button" variant="outline" size="sm" onClick={() => sair()}>
            <LogOut size={15} />
            Sair da conta
          </Button>
        </HStack>
      </SecaoConfiguracao>

      <SecaoConfiguracao
        titulo="Excluir conta"
        descricao="Apaga sua conta e todos os seus dados de forma permanente."
      >
        <HStack>
          <Button
            type="button"
            variant="outline"
            colorPalette="red"
            size="sm"
            onClick={() => setExclusaoAberta(true)}
          >
            <Trash2 size={15} />
            Excluir minha conta
          </Button>
        </HStack>
      </SecaoConfiguracao>

      <DialogoExcluirConta aberto={exclusaoAberta} aoFechar={() => setExclusaoAberta(false)} />
    </>
  )
}
