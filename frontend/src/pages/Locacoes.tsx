import { useEffect, useState, type FormEvent } from 'react'
import api from '../services/api'
import { mensagemDeErro } from '../services/erros'
import type { Locacao, Veiculo } from '../services/tipos'

function formatarData(data: string, utc = false): string {
  return new Date(data).toLocaleDateString('pt-BR', utc ? { timeZone: 'UTC' } : undefined)
}

function Locacoes() {
  const [locacoes, setLocacoes] = useState<Locacao[]>([])
  const [disponiveis, setDisponiveis] = useState<Veiculo[]>([])
  const [veiculoId, setVeiculoId] = useState('')
  const [dataPrevista, setDataPrevista] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [mostrarForm, setMostrarForm] = useState(false)

  const amanha = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

  async function carregar() {
    try {
      const [respostaLocacoes, respostaVeiculos] = await Promise.all([
        api.get<Locacao[]>('/locacoes'),
        api.get<Veiculo[]>('/veiculos', { params: { status: 'DISPONIVEL' } })
      ])
      setLocacoes(respostaLocacoes.data)
      setDisponiveis(respostaVeiculos.data)
    } catch (e) {
      setErro(mensagemDeErro(e))
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  async function alugar(evento: FormEvent) {
    evento.preventDefault()
    setErro('')
    setCarregando(true)

    try {
      await api.post('/locacoes', {
        veiculoId: Number(veiculoId),
        dataPrevistaDevolucao: dataPrevista
      })
      setVeiculoId('')
      setDataPrevista('')
      setMostrarForm(false)
      await carregar()
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setCarregando(false)
    }
  }

  async function devolver(id: number) {
    setErro('')

    try {
      await api.patch(`/locacoes/${id}/devolucao`)
      await carregar()
    } catch (e) {
      setErro(mensagemDeErro(e))
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Locações</h1>
          <p className="page-subtitle">Gerencie as locações e devoluções de veículos</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setMostrarForm(!mostrarForm)}
          disabled={disponiveis.length === 0}
        >
          {mostrarForm ? 'Cancelar' : '+ Nova locação'}
        </button>
      </div>

      {erro && <div className="alert alert-error">{erro}</div>}

      {mostrarForm && (
        <div className="card rental-form-card">
          <div className="card-header">
            <h2 className="card-title">Nova locação</h2>
          </div>
          <form onSubmit={alugar}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="veiculo">Veículo disponível</label>
                <select
                  id="veiculo"
                  className="form-input"
                  value={veiculoId}
                  onChange={(e) => setVeiculoId(e.target.value)}
                  required
                >
                  <option value="">Selecione um veículo</option>
                  {disponiveis.map((veiculo) => (
                    <option key={veiculo.id} value={veiculo.id}>
                      {veiculo.marca} {veiculo.modelo} — {veiculo.placa} (R$ {Number(veiculo.valorDiaria).toFixed(2)}/dia)
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="dataPrevista">Data prevista de devolução</label>
                <input
                  id="dataPrevista"
                  className="form-input"
                  type="date"
                  min={amanha}
                  value={dataPrevista}
                  onChange={(e) => setDataPrevista(e.target.value)}
                  required
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setMostrarForm(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={carregando}>
                {carregando ? 'Alugando...' : 'Confirmar locação'}
              </button>
            </div>
          </form>
        </div>
      )}

      {locacoes.length === 0 ? (
        <div className="empty-state">
          <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3 className="empty-state-title">Nenhuma locação registrada</h3>
          <p className="empty-state-text">Clique em "Nova locação" para registrar a primeira.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Veículo</th>
                <th>Retirada</th>
                <th>Devolução prevista</th>
                <th>Devolvido em</th>
                <th>Total</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {locacoes.map((locacao) => (
                <tr key={locacao.id}>
                  <td>
                    <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>
                      {locacao.veiculo.marca} {locacao.veiculo.modelo}
                    </div>
                    <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                      {locacao.veiculo.placa}
                    </div>
                  </td>
                  <td>{formatarData(locacao.dataRetirada)}</td>
                  <td>{formatarData(locacao.dataPrevistaDevolucao, true)}</td>
                  <td>{locacao.dataDevolucao ? formatarData(locacao.dataDevolucao) : '—'}</td>
                  <td>{locacao.valorTotal ? `R$ ${Number(locacao.valorTotal).toFixed(2)}` : '—'}</td>
                  <td>
                    {locacao.dataDevolucao ? (
                      <span className="badge badge-devolvido">Devolvido</span>
                    ) : (
                      <span className="badge badge-aberto">Em aberto</span>
                    )}
                  </td>
                  <td>
                    {!locacao.dataDevolucao && (
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => devolver(locacao.id)}
                      >
                        Devolver
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default Locacoes