import { DialogOuDrawer } from '@/shared/components/responsive/DialogOuDrawer'
import { errosPorCampo } from '@/shared/utils'
import { Button, Center, Field, Input, Stack, Tabs } from '@chakra-ui/react'
import { MessageCircle } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useCadastro, useLogin } from './hooks'
import { esquemaCadastro, esquemaLogin } from './schemas'
import type { CadastroInput, LoginInput } from './types'

interface ModalAuthProps {
  isOpen: boolean
  onClose: () => void
}

const FORMULARIO_LOGIN_VAZIO: LoginInput = { username: '', senha: '' }

const FORMULARIO_CADASTRO_VAZIO: CadastroInput = {
  nomeCompleto: '',
  username: '',
  senha: '',
  confirmacaoSenha: '',
}

export function ModalAuth({ isOpen, onClose }: ModalAuthProps) {
  const login = useLogin()
  const cadastro = useCadastro()

  const [formularioLogin, setFormularioLogin] = useState(FORMULARIO_LOGIN_VAZIO)
  const [errosLogin, setErrosLogin] = useState<Record<string, string>>({})
  const [formularioCadastro, setFormularioCadastro] = useState(FORMULARIO_CADASTRO_VAZIO)
  const [errosCadastro, setErrosCadastro] = useState<Record<string, string>>({})

  function alterarLogin(campo: keyof LoginInput, valor: string) {
    setFormularioLogin((anterior) => ({ ...anterior, [campo]: valor }))
    setErrosLogin((anterior) => ({ ...anterior, [campo]: '' }))
  }

  function alterarCadastro(campo: keyof CadastroInput, valor: string) {
    setFormularioCadastro((anterior) => ({ ...anterior, [campo]: valor }))
    setErrosCadastro((anterior) => ({ ...anterior, [campo]: '' }))
  }

  function enviarLogin(evento: FormEvent) {
    evento.preventDefault()
    const resultado = esquemaLogin.safeParse(formularioLogin)
    if (!resultado.success) {
      setErrosLogin(errosPorCampo(resultado.error.issues))
      return
    }
    login.mutate(resultado.data, { onSuccess: onClose })
  }

  function enviarCadastro(evento: FormEvent) {
    evento.preventDefault()
    const resultado = esquemaCadastro.safeParse(formularioCadastro)
    if (!resultado.success) {
      setErrosCadastro(errosPorCampo(resultado.error.issues))
      return
    }
    cadastro.mutate(resultado.data, { onSuccess: onClose })
  }

  return (
    <DialogOuDrawer
      aberto={isOpen}
      aoFechar={onClose}
      titulo="PipChat"
      tamanho="sm"
      icone={
        <Center boxSize="7" rounded="lg" bg="brand.solid" color="brand.contrast">
          <MessageCircle size={16} color="currentColor" strokeWidth={2.5} aria-hidden="true" />
        </Center>
      }
    >
      <Tabs.Root defaultValue="login" pb="2">
        <Tabs.List>
          <Tabs.Trigger value="login">Entrar</Tabs.Trigger>
          <Tabs.Trigger value="cadastro">Criar conta</Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="login">
          <Stack as="form" gap="3" pt="2" onSubmit={enviarLogin}>
            <Field.Root invalid={!!errosLogin.username}>
              <Field.Label>Usuário</Field.Label>
              <Input
                value={formularioLogin.username}
                onChange={(e) => alterarLogin('username', e.target.value)}
                autoComplete="username"
                autoFocus
              />
              <Field.ErrorText>{errosLogin.username}</Field.ErrorText>
            </Field.Root>

            <Field.Root invalid={!!errosLogin.senha}>
              <Field.Label>Senha</Field.Label>
              <Input
                type="password"
                value={formularioLogin.senha}
                onChange={(e) => alterarLogin('senha', e.target.value)}
                autoComplete="current-password"
              />
              <Field.ErrorText>{errosLogin.senha}</Field.ErrorText>
            </Field.Root>

            <Button
              type="submit"
              colorPalette="brand"
              width="full"
              loading={login.isPending}
              mt="1"
            >
              Entrar
            </Button>
          </Stack>
        </Tabs.Content>

        <Tabs.Content value="cadastro">
          <Stack as="form" gap="3" pt="2" onSubmit={enviarCadastro}>
            <Field.Root invalid={!!errosCadastro.nomeCompleto}>
              <Field.Label>Nome completo</Field.Label>
              <Input
                value={formularioCadastro.nomeCompleto}
                onChange={(e) => alterarCadastro('nomeCompleto', e.target.value)}
                autoComplete="name"
              />
              <Field.ErrorText>{errosCadastro.nomeCompleto}</Field.ErrorText>
            </Field.Root>

            <Field.Root invalid={!!errosCadastro.username}>
              <Field.Label>Usuário</Field.Label>
              <Input
                value={formularioCadastro.username}
                onChange={(e) => alterarCadastro('username', e.target.value)}
                autoComplete="username"
              />
              <Field.ErrorText>{errosCadastro.username}</Field.ErrorText>
            </Field.Root>

            <Field.Root invalid={!!errosCadastro.senha}>
              <Field.Label>Senha</Field.Label>
              <Input
                type="password"
                value={formularioCadastro.senha}
                onChange={(e) => alterarCadastro('senha', e.target.value)}
                autoComplete="new-password"
              />
              <Field.ErrorText>{errosCadastro.senha}</Field.ErrorText>
            </Field.Root>

            <Field.Root invalid={!!errosCadastro.confirmacaoSenha}>
              <Field.Label>Confirmar senha</Field.Label>
              <Input
                type="password"
                value={formularioCadastro.confirmacaoSenha}
                onChange={(e) => alterarCadastro('confirmacaoSenha', e.target.value)}
                autoComplete="new-password"
              />
              <Field.ErrorText>{errosCadastro.confirmacaoSenha}</Field.ErrorText>
            </Field.Root>

            <Button
              type="submit"
              colorPalette="brand"
              width="full"
              loading={cadastro.isPending}
              mt="1"
            >
              Criar conta
            </Button>
          </Stack>
        </Tabs.Content>
      </Tabs.Root>
    </DialogOuDrawer>
  )
}
