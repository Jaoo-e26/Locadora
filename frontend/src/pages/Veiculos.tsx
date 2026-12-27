import { useEffect, useState, type FormEvent } from 'react'
import api from '../services/api'
import { mensagemDeErro } from '../services/erros'
import type { Veiculo } from '../services/tipos'

const STATUS_LABEL: Record<string, string> = {
  DISPONIVEL: 'Disponível',
  ALUGADO: 'Alugado'
}

function Veiculos() {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([])
  const [placa, setPlaca] = useState('')
  const [marca, setMarca] = useState('')
  const [modelo, setModelo] = useState('')
  const [ano, setAno] = useState('')
  const [valorDiaria, setValorDiaria] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [mostrarForm, setMostrarForm] = useState(false)

  async function carregar() {
    try {
      const resposta = await api.get<Veiculo[]>('/veiculos')
      setVeiculos(resposta.data)
    } catch (e) {
      setErro(mensagemDeErro(e))
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  async function cadastrar(evento: FormEvent) {
    evento.preventDefault()
    setErro('')
    setCarregando(true)

    try {
      await api.post('/veiculos', {
        placa,
        marca,
        modelo,
        ano: Number(ano),
        valorDiaria: Number(valorDiaria)
      })
      setPlaca('')
      setMarca('')
      setModelo('')
      setAno('')
      setValorDiaria('')
      setMostrarForm(false)
      await carregar()
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Veículos</h1>
          <p className="page-subtitle">Gerencie a frota de veículos da locadora</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setMostrarForm(!mostrarForm)}
        >
          {mostrarForm ? 'Cancelar' : '+ Novo veículo'}
        </button>
      </div>

      {erro && <div className="alert alert-error">{erro}</div>}

      {mostrarForm && (
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="card-header">
            <h2 className="card-title">Cadastrar veículo</h2>
          </div>
          <form onSubmit={cadastrar}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="placa">Placa</label>
                <input
                  id="placa"
                  className="form-input"
                  placeholder="ABC-1234"
                  value={placa}
                  onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="marca">Marca</label>
                <input
                  id="marca"
                  className="form-input"
                  placeholder="Ex: Toyota"
                  value={marca}
                  onChange={(e) => setMarca(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="modelo">Modelo</label>
                <input
                  id="modelo"
                  className="form-input"
                  placeholder="Ex: Corolla"
                  value={modelo}
                  onChange={(e) => setModelo(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ano">Ano</label>
                <input
                  id="ano"
                  className="form-input"
                  type="number"
                  placeholder="2024"
                  value={ano}
                  onChange={(e) => setAno(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="valorDiaria">Valor da diária (R$)</label>
                <input
                  id="valorDiaria"
                  className="form-input"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="150.00"
                  value={valorDiaria}
                  onChange={(e) => setValorDiaria(e.target.value)}
                  required
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setMostrarForm(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={carregando}>
                {carregando ? 'Cadastrando...' : 'Cadastrar veículo'}
              </button>
            </div>
          </form>
        </div>
      )}

      {veiculos.length === 0 ? (
        <div className="empty-state">
          <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M8 17h.01M16 17h.01M3 11l1.5-6h15L21 11M3 11v6a1 1 0 001 1h1a1 1 0 001-1v-1h12v1a1 1 0 001 1h1a1 1 0 001-1v-6M3 11h18" />
          </svg>
          <h3 className="empty-state-title">Nenhum veículo cadastrado</h3>
          <p className="empty-state-text">Clique em "Novo veículo" para adicionar o primeiro.</p>
        </div>
      ) : (
        <div className="veiculos-grid">
          {veiculos.map((veiculo) => (
            <div className="veiculo-card" key={veiculo.id}>
              <div className="veiculo-card-header">
                <span className="veiculo-card-title">
                  {veiculo.marca} {veiculo.modelo}
                </span>
                <span className={`badge badge-${veiculo.status.toLowerCase()}`}>
                  {STATUS_LABEL[veiculo.status] || veiculo.status}
                </span>
              </div>
              <div className="veiculo-card-body">
                <div className="veiculo-info-row">
                  <span className="veiculo-info-label">Placa</span>
                  <span className="veiculo-info-value">{veiculo.placa}</span>
                </div>
                <div className="veiculo-info-row">
                  <span className="veiculo-info-label">Ano</span>
                  <span className="veiculo-info-value">{veiculo.ano}</span>
                </div>
                <div className="veiculo-info-row">
                  <span className="veiculo-info-label">Diária</span>
                  <span className="veiculo-info-value">R$ {Number(veiculo.valorDiaria).toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Veiculos