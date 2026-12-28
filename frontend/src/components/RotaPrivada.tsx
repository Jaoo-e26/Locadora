import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../services/AuthContext'

function RotaPrivada({ children }: { children: ReactNode }) {
  const { usuario, carregando } = useAuth()

  if (carregando) {
    return <div className="loading-state" role="status" aria-live="polite"><span className="spinner" aria-hidden="true" /><span>Verificando sessão...</span></div>
  }
  if (!usuario) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default RotaPrivada
