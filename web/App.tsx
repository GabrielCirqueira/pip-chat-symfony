import { AppLayout, MainLayout } from '@/layouts'
import {
  Route,
  RouterProvider,
  createBrowserRouter,
  createRoutesFromElements,
} from 'react-router-dom'

import { RotaProtegida } from '@/routes'
import { lazyWithRetry } from '@/shared/utils/lazyWithRetry'

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/">
      <Route element={<MainLayout />}>
        <Route index lazy={() => lazyWithRetry(() => import('@/features/home/Home'))} />
        <Route path="login" lazy={() => lazyWithRetry(() => import('@/features/auth/Login'))} />
        <Route
          path="cadastro"
          lazy={() => lazyWithRetry(() => import('@/features/cadastro/Cadastro'))}
        />
        <Route path="*" lazy={() => lazyWithRetry(() => import('@/features/not-found/NotFound'))} />
      </Route>

      <Route path="app" element={<RotaProtegida />}>
        <Route element={<AppLayout />}>
          <Route index lazy={() => lazyWithRetry(() => import('@/features/chats/InicioChats'))} />
          <Route
            path="chats/:uuid"
            lazy={() => lazyWithRetry(() => import('@/features/chats/TelaChat'))}
          />
          <Route path="busca" lazy={() => lazyWithRetry(() => import('@/features/busca/Busca'))} />
          <Route
            path="configuracoes"
            lazy={() => lazyWithRetry(() => import('@/features/configuracoes/Configuracoes'))}
          />
          <Route
            path="importacao"
            lazy={() => lazyWithRetry(() => import('@/features/importacao/Importacao'))}
          />
          <Route
            path="*"
            lazy={() => lazyWithRetry(() => import('@/features/not-found/NotFound'))}
          />
        </Route>
      </Route>
    </Route>
  )
)

export default function App() {
  return <RouterProvider router={router} />
}
