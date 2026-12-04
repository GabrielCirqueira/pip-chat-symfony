import { DialogOuDrawer } from '@/shared/components/responsive'
import { errosPorCampo } from '@/shared/utils'
import { Button, Field, HStack, Input, Stack, Text } from '@chakra-ui/react'
import { type FormEvent, useState } from 'react'
import { useExcluirConta } from '../hooks'
import { TEXTO_CONFIRMACAO_EXCLUSAO, esquemaExclusaoConta } from '../schemas'

interface DialogoExcluirContaProps {
  aberto: boolean
  aoFechar: () => void
}

const ID_FORMULARIO = 'formulario-excluir-conta'

export function DialogoExcluirConta({ aberto, aoFechar }: DialogoExcluirContaProps) {
  const excluirConta = useExcluirConta()
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erros, setErros] = useState<Record<string, string>>({})

  function fechar() {
    setSenha('')
    setConfirmacao('')
    setErros({})
    aoFechar()
  }

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault()
    const validacao = esquemaExclusaoConta.safeParse({ senha, confirmacao })
    if (!validacao.success) {
      setErros(errosPorCampo(validacao.error.issues))
      return
    }
    excluirConta.mutate({ senha: validacao.data.senha })
  }

  return (
    <DialogOuDrawer
      aberto={aberto}
      aoFechar={fechar}
      titulo="Excluir conta"
      descricao="Esta ação apaga a conta, todos os chats, mensagens e etiquetas. Não há como desfazer."
      footer={
        <HStack gap="2" justify="flex-end" w="full">
          <Button type="button" variant="ghost" size="sm" onClick={fechar}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form={ID_FORMULARIO}
            colorPalette="red"
            size="sm"
            loading={excluirConta.isPending}
          >
            Excluir definitivamente
          </Button>
        </HStack>
      }
    >
      <Stack as="form" id={ID_FORMULARIO} gap="4" onSubmit={aoEnviar}>
        <Text fontSize="sm" color="fg.muted">
          Se quiser guardar suas anotações, exporte um backup antes de continuar.
        </Text>

        <Field.Root invalid={Boolean(erros.senha)}>
          <Field.Label>Sua senha</Field.Label>
          <Input
            type="password"
            value={senha}
            autoComplete="current-password"
            onChange={(evento) => {
              setSenha(evento.target.value)
              setErros((anterior) => ({ ...anterior, senha: '' }))
            }}
          />
          <Field.ErrorText>{erros.senha}</Field.ErrorText>
        </Field.Root>

        <Field.Root invalid={Boolean(erros.confirmacao)}>
          <Field.Label>Digite {TEXTO_CONFIRMACAO_EXCLUSAO} para confirmar</Field.Label>
          <Input
            value={confirmacao}
            autoComplete="off"
            onChange={(evento) => {
              setConfirmacao(evento.target.value)
              setErros((anterior) => ({ ...anterior, confirmacao: '' }))
            }}
          />
          <Field.ErrorText>{erros.confirmacao}</Field.ErrorText>
        </Field.Root>
      </Stack>
    </DialogOuDrawer>
  )
}
