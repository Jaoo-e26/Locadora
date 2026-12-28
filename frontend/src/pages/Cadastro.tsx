import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { mensagemDeErro } from '../services/erros'

function Cadastro() {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const navigate = useNavigate()

  async function cadastrar(evento: FormEvent) {
    evento.preventDefault(); setErro('')
    const nomeNormalizado = nome.trim()
    const emailNormalizado = email.trim()
    if (nomeNormalizado.length < 2) { setErro('Informe seu nome com pelo menos 2 caracteres.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) { setErro('Informe um email válido.'); return }
    if (senha.length < 6) { setErro('A senha precisa ter pelo menos 6 caracteres.'); return }
    setCarregando(true)
    try {
      await api.post('/auth/registro', { nome: nomeNormalizado, email: emailNormalizado, senha })
      navigate('/login', { replace: true, state: { mensagem: 'Conta criada com sucesso. Entre com seus dados.' } })
    } catch (e) { setErro(mensagemDeErro(e)) } finally { setCarregando(false) }
  }

  return <div className="auth-container"><div className="auth-card">
    <div className="auth-logo"><img src="/logo.svg" alt="Locadora" width={64} height={64} /><h1 className="auth-title">Criar conta</h1><p className="auth-subtitle">Cadastre-se para começar a usar a locadora</p></div>
    {erro && <div className="alert alert-error" role="alert">{erro}</div>}
    <form onSubmit={cadastrar} noValidate>
      <div className="form-group"><label className="form-label" htmlFor="nome">Nome completo</label><input id="nome" className="form-input" type="text" autoComplete="name" placeholder="Seu nome" value={nome} onChange={(e) => setNome(e.target.value)} required disabled={carregando} /></div>
      <div className="form-group"><label className="form-label" htmlFor="email">Email</label><input id="email" className="form-input" type="email" autoComplete="email" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={carregando} /></div>
      <div className="form-group"><label className="form-label" htmlFor="senha">Senha</label><input id="senha" className="form-input" type="password" autoComplete="new-password" minLength={6} placeholder="Mínimo de 6 caracteres" value={senha} onChange={(e) => setSenha(e.target.value)} required disabled={carregando} /></div>
      <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={carregando} aria-busy={carregando}>{carregando && <span className="button-spinner" aria-hidden="true" />}{carregando ? 'Criando conta...' : 'Criar conta'}</button>
    </form>
    <div className="auth-footer">Já tem conta? <Link to="/login">Entrar</Link></div>
  </div></div>
}
export default Cadastro
