import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import api from './api'
import type { Usuario } from './sessao'

interface AuthContextValue {
  usuario: Usuario | null
  carregando: boolean
  entrar: (email: string, senha: string) => Promise<Usuario>
  sair: () => Promise<void>
  atualizarUsuario: (usuario: Usuario | null) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [carregando, setCarregando] = useState(true)

  const atualizarUsuario = useCallback((proximo: Usuario | null) => setUsuario(proximo), [])

  useEffect(() => {
    let ativo = true
    api.get<{ usuario: Usuario }>('/auth/sessao')
      .then((resposta) => { if (ativo) setUsuario(resposta.data.usuario) })
      .catch(() => { if (ativo) setUsuario(null) })
      .finally(() => { if (ativo) setCarregando(false) })
    return () => { ativo = false }
  }, [])

  const entrar = useCallback(async (email: string, senha: string) => {
    const resposta = await api.post<{ usuario: Usuario }>('/auth/login', { email, senha })
    setUsuario(resposta.data.usuario)
    return resposta.data.usuario
  }, [])

  const sair = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setUsuario(null)
    }
  }, [])

  const valor = useMemo(() => ({ usuario, carregando, entrar, sair, atualizarUsuario }), [usuario, carregando, entrar, sair, atualizarUsuario])
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth precisa ser usado dentro de AuthProvider')
  return contexto
}
