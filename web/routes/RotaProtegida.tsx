import { useAuthStore } from '@/stores'
import { Navigate, Outlet } from 'react-router-dom'

export function RotaProtegida() {
  const { autenticado } = useAuthStore()

  if (!autenticado) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
