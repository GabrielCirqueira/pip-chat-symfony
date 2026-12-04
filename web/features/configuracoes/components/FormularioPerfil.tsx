import { errosPorCampo } from '@/shared/utils'
import { useAuthStore } from '@/stores'
import { Button, Field, HStack, Input, Stack } from '@chakra-ui/react'
import { type FormEvent, useState } from 'react'
import { useAtualizarPerfil } from '../hooks'
import { esquemaPerfil } from '../schemas'
import { SecaoConfiguracao } from './SecaoConfiguracao'

export function FormularioPerfil() {
  const usuario = useAuthStore((s) => s.usuario)
  const atualizarPerfil = useAtualizarPerfil()
  const [nomeCompleto, setNomeCompleto] = useState(usuario?.nomeCompleto ?? '')
  const [erros, setErros] = useState<Record<string, string>>({})
  const semAlteracao = nomeCompleto.trim() === (usuario?.nomeCompleto ?? '')

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault()
    const validacao = esquemaPerfil.safeParse({ nomeCompleto })
    if (!validacao.success) {
      setErros(errosPorCampo(validacao.error.issues))
      return
    }
    atualizarPerfil.mutate(validacao.data)
  }

  return (
    <SecaoConfiguracao titulo="Perfil" descricao="Como o seu nome aparece no PipChat.">
      <Stack as="form" gap="4" onSubmit={aoEnviar} maxW="md">
        <Field.Root invalid={Boolean(erros.nomeCompleto)}>
          <Field.Label>Nome completo</Field.Label>
          <Input
            value={nomeCompleto}
            autoComplete="name"
            onChange={(evento) => {
              setNomeCompleto(evento.target.value)
              setErros({})
            }}
          />
          <Field.ErrorText>{erros.nomeCompleto}</Field.ErrorText>
        </Field.Root>

        <Field.Root disabled>
          <Field.Label>Nome de usuário</Field.Label>
          <Input value={usuario?.username ?? ''} readOnly />
          <Field.HelperText>
            O nome de usuário é usado para entrar e não pode ser alterado.
          </Field.HelperText>
        </Field.Root>

        <HStack>
          <Button
            type="submit"
            colorPalette="brand"
            size="sm"
            loading={atualizarPerfil.isPending}
            disabled={semAlteracao}
          >
            Salvar perfil
          </Button>
        </HStack>
      </Stack>
    </SecaoConfiguracao>
  )
}
