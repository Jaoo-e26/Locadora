import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { limparSessao, obterUsuario } from '../services/sessao'

function Menu() {
  const navigate = useNavigate()
  const location = useLocation()
  const [menuAberto, setMenuAberto] = useState(false)
  const usuario = obterUsuario()

  useEffect(() => {
    setMenuAberto(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuAberto) return

    function fecharComEsc(evento: KeyboardEvent) {
      if (evento.key === 'Escape') setMenuAberto(false)
    }

    window.addEventListener('keydown', fecharComEsc)
    return () => window.removeEventListener('keydown', fecharComEsc)
  }, [menuAberto])

  function sair() {
    limparSessao()
    navigate('/login', { replace: true })
  }

  return (
    <div className="nav-area">
      <button
        className="nav-toggle"
        type="button"
        onClick={() => setMenuAberto((aberto) => !aberto)}
        aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
        aria-expanded={menuAberto}
        aria-controls="navegacao-principal"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
      <nav id="navegacao-principal" className={`nav-links ${menuAberto ? 'open' : ''}`} aria-label="Navegação principal">
        {usuario && <span className="nav-user" title={usuario.email}>Olá, {usuario.nome.split(' ')[0]}</span>}
        <Link to="/veiculos" className={location.pathname === '/veiculos' ? 'active' : ''} aria-current={location.pathname === '/veiculos' ? 'page' : undefined}>
          Veículos
        </Link>
        <Link to="/locacoes" className={location.pathname === '/locacoes' ? 'active' : ''} aria-current={location.pathname === '/locacoes' ? 'page' : undefined}>
          Locações
        </Link>
        <button type="button" onClick={sair}>Sair</button>
      </nav>
    </div>
  )
}

export default Menu
