import { useEffect, type ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import Veiculos from './pages/Veiculos'
import Locacoes from './pages/Locacoes'
import RotaPrivada from './components/RotaPrivada'
import Menu from './components/Menu'

function RolarAoTopo() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return null
}

function Layout({ children }: { children: ReactNode }) {
  const location = useLocation()
  const titulo = location.pathname === '/locacoes' ? 'Locações' : 'Veículos'

  return (
    <div className="app-layout">
      <a className="skip-link" href="#conteudo-principal">Pular para o conteúdo</a>
      <header className="app-header">
        <div className="app-header-inner">
          <Link className="nav-brand" to="/veiculos" aria-label="Locadora — ir para veículos">
            <img src="/logo.svg" alt="" width={36} height={36} />
            <span>Locadora</span>
          </Link>
          <Menu />
        </div>
      </header>
      <main id="conteudo-principal" className="app-main" tabIndex={-1}>
        <div className="sr-only" aria-live="polite" aria-atomic="true">Página {titulo}</div>
        {children}
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <RolarAoTopo />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route
          path="/veiculos"
          element={
            <RotaPrivada>
              <Layout>
                <Veiculos />
              </Layout>
            </RotaPrivada>
          }
        />
        <Route
          path="/locacoes"
          element={
            <RotaPrivada>
              <Layout>
                <Locacoes />
              </Layout>
            </RotaPrivada>
          }
        />
        <Route path="*" element={<Navigate to="/veiculos" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
