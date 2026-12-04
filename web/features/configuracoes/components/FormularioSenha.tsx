import { errosPorCampo } from '@/shared/utils'
import { Button, Field, HStack, Input, Stack } from '@chakra-ui/react'
import { type FormEvent, useState } from 'react'
import { useAlterarSenha } from '../hooks'
import { type DadosFormularioSenha, esquemaSenha } from '../schemas'
import { SecaoConfiguracao } from './SecaoConfiguracao'

const FORMULARIO_VAZIO: DadosFormularioSenha = {
  senhaAtual: '',
  novaSenha: '',
  confirmacaoSenha: '',
}

const CAMPOS_SENHA: { campo: keyof DadosFormularioSenha; rotulo: string; autoComplete: string }[] =
  [
    { campo: 'senhaAtual', rotulo: 'Senha atual', autoComplete: 'current-password' },
    { campo: 'novaSenha', rotulo: 'Nova senha', autoComplete: 'new-password' },
    { campo: 'confirmacaoSenha', rotulo: 'Repita a nova senha', autoComplete: 'new-password' },
  ]

export function FormularioSenha() {
  const alterarSenha = useAlterarSenha()
  const [formulario, setFormulario] = useState<DadosFormularioSenha>(FORMULARIO_VAZIO)
  const [erros, setErros] = useState<Record<string, string>>({})

  function aoAlterarCampo(campo: keyof DadosFormularioSenha, valor: string) {
    setFormulario((anterior) => ({ ...anterior, [campo]: valor }))
    setErros((anterior) => ({ ...anterior, [campo]: '' }))
  }

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault()
    const validacao = esquemaSenha.safeParse(formulario)
    if (!validacao.success) {
      setErros(errosPorCampo(validacao.error.issues))
      return
    }
    alterarSenha.mutate(
      { senhaAtual: validacao.data.senhaAtual, novaSenha: validacao.data.novaSenha },
      { onSuccess: () => setFormulario(FORMULARIO_VAZIO) }
    )
  }

  return (
    <SecaoConfiguracao
      titulo="Senha"
      descricao="Ao trocar a senha, as sessões abertas em outros aparelhos são encerradas."
    >
      <Stack as="form" gap="4" onSubmit={aoEnviar} maxW="md">
        {CAMPOS_SENHA.map(({ campo, rotulo, autoComplete }) => (
          <Field.Root key={campo} invalid={Boolean(erros[campo])}>
            <Field.Label>{rotulo}</Field.Label>
            <Input
              type="password"
              value={formulario[campo]}
              autoComplete={autoComplete}
              onChange={(evento) => aoAlterarCampo(campo, evento.target.value)}
            />
            <Field.ErrorText>{erros[campo]}</Field.ErrorText>
          </Field.Root>
        ))}

        <HStack>
          <Button type="submit" colorPalette="brand" size="sm" loading={alterarSenha.isPending}>
            Alterar senha
          </Button>
        </HStack>
      </Stack>
    </SecaoConfiguracao>
  )
}
