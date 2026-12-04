import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import { CloseButton, Dialog, Drawer, HStack, Portal } from '@chakra-ui/react'
import type { ReactNode } from 'react'

export interface DialogOuDrawerProps {
  aberto: boolean
  aoFechar: () => void
  titulo: string
  descricao?: string
  icone?: ReactNode
  tamanho?: 'sm' | 'md' | 'lg'
  children: ReactNode
  footer?: ReactNode
}

export function DialogOuDrawer({
  aberto,
  aoFechar,
  titulo,
  descricao,
  icone,
  tamanho = 'md',
  children,
  footer,
}: DialogOuDrawerProps) {
  const isMobile = useMediaQuery('(max-width: 767px)')

  function aoMudarAbertura(detalhes: { open: boolean }) {
    if (!detalhes.open) aoFechar()
  }

  if (isMobile) {
    return (
      <Drawer.Root open={aberto} onOpenChange={aoMudarAbertura} placement="bottom">
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content>
              <Drawer.Header>
                <HStack gap="2.5">
                  {icone}
                  <Drawer.Title>{titulo}</Drawer.Title>
                </HStack>
                {descricao && <Drawer.Description>{descricao}</Drawer.Description>}
              </Drawer.Header>
              <Drawer.Body>{children}</Drawer.Body>
              {footer && <Drawer.Footer>{footer}</Drawer.Footer>}
              <Drawer.CloseTrigger asChild>
                <CloseButton size="sm" aria-label="Fechar" />
              </Drawer.CloseTrigger>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    )
  }

  return (
    <Dialog.Root open={aberto} onOpenChange={aoMudarAbertura} placement="center" size={tamanho}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <HStack gap="2.5">
                {icone}
                <Dialog.Title>{titulo}</Dialog.Title>
              </HStack>
              {descricao && <Dialog.Description>{descricao}</Dialog.Description>}
            </Dialog.Header>
            <Dialog.Body>{children}</Dialog.Body>
            {footer && <Dialog.Footer>{footer}</Dialog.Footer>}
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" aria-label="Fechar" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
