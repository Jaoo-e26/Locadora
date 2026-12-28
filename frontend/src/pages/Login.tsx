import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../services/AuthContext'
import { mensagemDeErro } from '../services/erros'

function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { entrar } = useAuth()
  const mensagem = (location.state as { mensagem?: string } | null)?.mensagem

  async function submeter(evento: FormEvent) {
    evento.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      await entrar(email.trim(), senha)
      navigate('/veiculos', { replace: true })
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setCarregando(false)
    }
  }

  return <div className="auth-container"><div className="auth-card">
    <div className="auth-logo"><img src="/logo.svg" alt="Locadora" width={64} height={64} /><h1 className="auth-title">Bem-vindo de volta</h1><p className="auth-subtitle">Entre na sua conta para continuar</p></div>
    {mensagem && <div className="alert alert-success" role="status">{mensagem}</div>}
    {erro && <div className="alert alert-error" role="alert">{erro}</div>}
    <form onSubmit={submeter}>
      <div className="form-group"><label className="form-label" htmlFor="email">Email</label><input id="email" className="form-input" type="email" autoComplete="email" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={carregando} /></div>
      <div className="form-group"><label className="form-label" htmlFor="senha">Senha</label><input id="senha" className="form-input" type="password" autoComplete="current-password" placeholder="Digite sua senha" value={senha} onChange={(e) => setSenha(e.target.value)} required disabled={carregando} /></div>
      <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={carregando} aria-busy={carregando}>{carregando && <span className="button-spinner" aria-hidden="true" />}{carregando ? 'Entrando...' : 'Entrar'}</button>
    </form>
    <div className="auth-footer">Não tem conta? <Link to="/cadastro">Cadastre-se</Link></div>
  </div></div>
}

export default Login
