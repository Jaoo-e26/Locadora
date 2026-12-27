import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { limparSessao } from '../services/sessao'

function Menu() {
  const navigate = useNavigate()
  const location = useLocation()
  const [menuAberto, setMenuAberto] = useState(false)

  function sair() {
    limparSessao()
    navigate('/login')
  }

  function isActive(path: string) {
    return location.pathname === path
  }

  return (
    <>
      <button
        className="nav-toggle"
        onClick={() => setMenuAberto(!menuAberto)}
        aria-label="Menu"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {menuAberto ? (
            <path d="M18 6L6 18M6 6l12 12" />
          ) : (
            <>
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </>
          )}
        </svg>
      </button>
      <nav className={`nav-links ${menuAberto ? 'open' : ''}`}>
        <Link to="/veiculos" className={isActive('/veiculos') ? 'active' : ''} onClick={() => setMenuAberto(false)}>
          Veículos
        </Link>
        <Link to="/locacoes" className={isActive('/locacoes') ? 'active' : ''} onClick={() => setMenuAberto(false)}>
          Locações
        </Link>
        <button onClick={sair}>Sair</button>
      </nav>
    </>
  )
}

export default Menu