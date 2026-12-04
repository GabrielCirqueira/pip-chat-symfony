import { lazyWithRetry } from '@/shared/utils/lazyWithRetry'
import { Box, Flex } from '@chakra-ui/react'
import { Suspense, lazy, useCallback, useMemo, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Footer } from './Footer'
import { Header } from './Header'

const ModalAuth = lazy(() =>
  lazyWithRetry(() => import('@/features/auth/ModalAuth')).then((modulo) => ({
    default: modulo.ModalAuth,
  }))
)

export interface MainLayoutContext {
  abrirModal: () => void
}

export function MainLayout() {
  const [modalAberto, setModalAberto] = useState(false)
  const abrirModal = useCallback(() => setModalAberto(true), [])
  const ctx = useMemo<MainLayoutContext>(() => ({ abrirModal }), [abrirModal])

  return (
    <Flex minH="100dvh" direction="column" gap="0" bg="bg" color="fg">
      <Header onAbrirModal={abrirModal} />
      <Box as="main" flex="1" display="flex" flexDirection="column">
        <Outlet context={ctx} />
      </Box>
      <Footer />
      {modalAberto && (
        <Suspense fallback={null}>
          <ModalAuth isOpen={true} onClose={() => setModalAberto(false)} />
        </Suspense>
      )}
    </Flex>
  )
}
