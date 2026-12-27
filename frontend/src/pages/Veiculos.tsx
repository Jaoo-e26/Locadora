import { useEffect, useMemo, useState, type FormEvent } from 'react'
import api from '../services/api'
import { mensagemDeErro } from '../services/erros'
import type { Veiculo } from '../services/tipos'

const STATUS_LABEL: Record<string, string> = {
  DISPONIVEL: 'Disponível',
  ALUGADO: 'Alugado'
}

const PLACA_REGEX = /^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$/
const ANO_MINIMO = 1950
const ANO_MAXIMO = new Date().getFullYear() + 1

type FiltroStatus = 'TODOS' | 'DISPONIVEL' | 'ALUGADO'

const FILTROS: { valor: FiltroStatus; rotulo: string }[] = [
  { valor: 'TODOS', rotulo: 'Todos' },
  { valor: 'DISPONIVEL', rotulo: 'Disponíveis' },
  { valor: 'ALUGADO', rotulo: 'Alugados' }
]

function Veiculos() {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([])
  const [placa, setPlaca] = useState('')
  const [marca, setMarca] = useState('')
  const [modelo, setModelo] = useState('')
  const [ano, setAno] = useState('')
  const [valorDiaria, setValorDiaria] = useState('')
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [erroForm, setErroForm] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editandoId, setEditandoId] = useState<number | null>(null)
  const [busca, setBusca] = useState('')
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>('TODOS')
  const [confirmarExclusao, setConfirmarExclusao] = useState<Veiculo | null>(null)
  const [excluindo, setExcluindo] = useState(false)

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

  const veiculosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()

    return veiculos.filter((veiculo) => {
      const correspondeStatus = filtroStatus === 'TODOS' || veiculo.status === filtroStatus
      const correspondeBusca =
        !termo ||
        veiculo.placa.toLowerCase().includes(termo) ||
        veiculo.marca.toLowerCase().includes(termo) ||
        veiculo.modelo.toLowerCase().includes(termo)

      return correspondeStatus && correspondeBusca
    })
  }, [veiculos, busca, filtroStatus])

  function limparFormulario() {
    setPlaca('')
    setMarca('')
    setModelo('')
    setAno('')
    setValorDiaria('')
    setErroForm('')
  }

  function abrirNovo() {
    limparFormulario()
    setEditandoId(null)
    setMostrarForm(true)
    setSucesso('')
  }

  function abrirEdicao(veiculo: Veiculo) {
    setPlaca(veiculo.placa)
    setMarca(veiculo.marca)
    setModelo(veiculo.modelo)
    setAno(String(veiculo.ano))
    setValorDiaria(String(veiculo.valorDiaria))
    setErroForm('')
    setEditandoId(veiculo.id)
    setMostrarForm(true)
    setSucesso('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function fecharFormulario() {
    limparFormulario()
    setEditandoId(null)
    setMostrarForm(false)
  }

  function validarFormulario(): string | null {
    const placaNormalizada = placa.trim().toUpperCase()

    if (!placaNormalizada) return 'Informe a placa do veículo'
    if (!PLACA_REGEX.test(placaNormalizada)) {
      return 'Placa inválida. Use o formato ABC-1234 ou ABC1D23'
    }

    const marcaNormalizada = marca.trim()
    if (!marcaNormalizada) return 'Informe a marca do veículo'
    if (marcaNormalizada.length < 2) return 'A marca deve ter pelo menos 2 caracteres'

    const modeloNormalizado = modelo.trim()
    if (!modeloNormalizado) return 'Informe o modelo do veículo'
    if (modeloNormalizado.length < 2) return 'O modelo deve ter pelo menos 2 caracteres'

    if (!ano) return 'Informe o ano do veículo'
    const anoNumero = Number(ano)
    if (!Number.isInteger(anoNumero) || anoNumero < ANO_MINIMO || anoNumero > ANO_MAXIMO) {
      return `Ano inválido. Informe um ano entre ${ANO_MINIMO} e ${ANO_MAXIMO}`
    }

    if (!valorDiaria) return 'Informe o valor da diária'
    const valorNumero = Number(valorDiaria)
    if (!Number.isFinite(valorNumero) || valorNumero <= 0) {
      return 'O valor da diária deve ser maior que zero'
    }

    return null
  }

  async function salvar(evento: FormEvent) {
    evento.preventDefault()
    setErro('')
    setSucesso('')

    const erroValidacao = validarFormulario()
    if (erroValidacao) {
      setErroForm(erroValidacao)
      return
    }

    setErroForm('')
    setCarregando(true)

    const dados = {
      placa: placa.trim().toUpperCase(),
      marca: marca.trim(),
      modelo: modelo.trim(),
      ano: Number(ano),
      valorDiaria: Number(valorDiaria)
    }

    try {
      if (editandoId !== null) {
        await api.put(`/veiculos/${editandoId}`, dados)
        setSucesso('Veículo atualizado com sucesso!')
      } else {
        await api.post('/veiculos', dados)
        setSucesso('Veículo cadastrado com sucesso!')
      }
      fecharFormulario()
      await carregar()
    } catch (e) {
      setErroForm(mensagemDeErro(e))
    } finally {
      setCarregando(false)
    }
  }

  async function excluir() {
    if (!confirmarExclusao) return

    setErro('')
    setSucesso('')
    setExcluindo(true)

    try {
      await api.delete(`/veiculos/${confirmarExclusao.id}`)
      setSucesso(
        `Veículo ${confirmarExclusao.marca} ${confirmarExclusao.modelo} (${confirmarExclusao.placa}) excluído com sucesso!`
      )
      setConfirmarExclusao(null)
      await carregar()
    } catch (e) {
      setErro(mensagemDeErro(e))
      setConfirmarExclusao(null)
    } finally {
      setExcluindo(false)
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
          onClick={() => (mostrarForm ? fecharFormulario() : abrirNovo())}
        >
          {mostrarForm ? 'Cancelar' : '+ Novo veículo'}
        </button>
      </div>

      {sucesso && (
        <div className="alert alert-success">
          <span>{sucesso}</span>
          <button className="alert-close" onClick={() => setSucesso('')} aria-label="Fechar mensagem">
            &times;
          </button>
        </div>
      )}

      {erro && (
        <div className="alert alert-error">
          <span>{erro}</span>
          <button className="alert-close" onClick={() => setErro('')} aria-label="Fechar mensagem">
            &times;
          </button>
        </div>
      )}

      {mostrarForm && (
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="card-header">
            <h2 className="card-title">{editandoId !== null ? 'Editar veículo' : 'Cadastrar veículo'}</h2>
          </div>

          {erroForm && <div className="alert alert-error">{erroForm}</div>}

          <form onSubmit={salvar} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="placa">Placa</label>
                <input
                  id="placa"
                  className="form-input"
                  placeholder="ABC-1234"
                  value={placa}
                  onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                  maxLength={8}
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
                  min={ANO_MINIMO}
                  max={ANO_MAXIMO}
                  step="1"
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
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary" onClick={fecharFormulario}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={carregando}>
                {carregando ? 'Salvando...' : editandoId !== null ? 'Salvar alterações' : 'Cadastrar veículo'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="toolbar">
        <div className="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="form-input search-input"
            type="search"
            placeholder="Buscar por placa, marca ou modelo..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            aria-label="Buscar veículos"
          />
        </div>
        <div className="filter-group">
          {FILTROS.map((filtro) => (
            <button
              key={filtro.valor}
              type="button"
              className={`filter-btn ${filtroStatus === filtro.valor ? 'active' : ''}`}
              onClick={() => setFiltroStatus(filtro.valor)}
            >
              {filtro.rotulo}
            </button>
          ))}
        </div>
      </div>

      {veiculos.length > 0 && (
        <p className="results-count">
          Mostrando {veiculosFiltrados.length} de {veiculos.length} veículo{veiculos.length === 1 ? '' : 's'}
        </p>
      )}

      {veiculos.length === 0 ? (
        <div className="empty-state">
          <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M8 17h.01M16 17h.01M3 11l1.5-6h15L21 11M3 11v6a1 1 0 001 1h1a1 1 0 001-1v-1h12v1a1 1 0 001 1h1a1 1 0 001-1v-6M3 11h18" />
          </svg>
          <h3 className="empty-state-title">Nenhum veículo cadastrado</h3>
          <p className="empty-state-text">Clique em "Novo veículo" para adicionar o primeiro.</p>
        </div>
      ) : veiculosFiltrados.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-state-title">Nenhum veículo encontrado</h3>
          <p className="empty-state-text">Tente ajustar a busca ou o filtro selecionado.</p>
        </div>
      ) : (
        <div className="veiculos-grid">
          {veiculosFiltrados.map((veiculo) => (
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
              <div className="veiculo-card-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => abrirEdicao(veiculo)}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => setConfirmarExclusao(veiculo)}
                  disabled={veiculo.status === 'ALUGADO'}
                  title={veiculo.status === 'ALUGADO' ? 'Não é possível excluir um veículo alugado' : undefined}
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmarExclusao && (
        <div className="modal-overlay" role="dialog" aria-modal="true" onClick={() => setConfirmarExclusao(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Excluir veículo</h2>
            <p className="modal-text">
              Tem certeza que deseja excluir o veículo{' '}
              <strong>
                {confirmarExclusao.marca} {confirmarExclusao.modelo}
              </strong>{' '}
              ({confirmarExclusao.placa})? Esta ação não pode ser desfeita.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmarExclusao(null)}
                disabled={excluindo}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={excluir}
                disabled={excluindo}
              >
                {excluindo ? 'Excluindo...' : 'Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Veiculos
