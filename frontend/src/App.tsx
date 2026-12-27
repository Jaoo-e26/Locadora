import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import Veiculos from './pages/Veiculos'
import Locacoes from './pages/Locacoes'
import RotaPrivada from './components/RotaPrivada'
import Menu from './components/Menu'

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="nav-brand">
            <img src="/logo.svg" alt="Locadora" width={36} height={36} />
            <span>Locadora</span>
          </div>
          <Menu />
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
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