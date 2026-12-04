import { PaletaComandos } from '@/shared/components/paleta'
import { Box, CloseButton, Drawer, Flex, Portal } from '@chakra-ui/react'
import { useCallback, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { HeaderApp } from './HeaderApp'
import { SidebarApp } from './SidebarApp'

export function AppLayout() {
  const { pathname } = useLocation()
  const [drawerAberto, setDrawerAberto] = useState(false)

  const abrirDrawer = useCallback(() => setDrawerAberto(true), [])
  const fecharDrawer = useCallback(() => setDrawerAberto(false), [])

  function aoMudarAbertura(detalhes: { open: boolean }) {
    setDrawerAberto(detalhes.open)
  }

  return (
    <Flex minH="100dvh" bg="bg" color="fg">
      <Box
        as="aside"
        display={{ base: 'none', lg: 'flex' }}
        w="64"
        flexShrink={0}
        borderRightWidth="1px"
        borderColor="border"
        position="sticky"
        top="0"
        h="100dvh"
      >
        <SidebarApp />
      </Box>

      <Drawer.Root open={drawerAberto} onOpenChange={aoMudarAbertura} placement="start">
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content maxW="72" p="0" bg="bg.subtle">
              <Drawer.Body p="0">
                <SidebarApp aoNavegar={fecharDrawer} />
              </Drawer.Body>
              <Drawer.CloseTrigger asChild>
                <CloseButton size="sm" aria-label="Fechar navegação" />
              </Drawer.CloseTrigger>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>

      <Flex direction="column" flex="1" minW="0">
        <HeaderApp aoAbrirMenu={abrirDrawer} />
        <Box
          as="main"
          key={pathname}
          flex="1"
          display="flex"
          flexDirection="column"
          animationStyle="entrada-pagina"
        >
          <Outlet />
        </Box>
      </Flex>

      <PaletaComandos />
    </Flex>
  )
}
