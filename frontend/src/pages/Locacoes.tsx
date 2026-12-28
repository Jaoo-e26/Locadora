import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import api from '../services/api'
import { mensagemDeErro } from '../services/erros'
import { dataMinimaDevolucao, validarLocacao } from '../services/validacao'
import type { Locacao, Veiculo } from '../services/tipos'

function formatarData(data: string, utc = false): string {
  return new Date(data).toLocaleDateString('pt-BR', utc ? { timeZone: 'UTC' } : undefined)
}
type FiltroLocacao = 'TODAS' | 'ABERTAS' | 'DEVOLVIDAS'

function Locacoes() {
  const [locacoes, setLocacoes] = useState<Locacao[]>([])
  const [disponiveis, setDisponiveis] = useState<Veiculo[]>([])
  const [veiculoId, setVeiculoId] = useState('')
  const [dataPrevista, setDataPrevista] = useState('')
  const [erro, setErro] = useState('')
  const [erroCarga, setErroCarga] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [erroForm, setErroForm] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [devolvendoId, setDevolvendoId] = useState<number | null>(null)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [filtro, setFiltro] = useState<FiltroLocacao>('TODAS')
  const [confirmarDevolucao, setConfirmarDevolucao] = useState<Locacao | null>(null)
  const acionadorModalRef = useRef<HTMLButtonElement | null>(null)
  const cancelarModalRef = useRef<HTMLButtonElement | null>(null)
  const amanha = dataMinimaDevolucao()

  const carregar = useCallback(async (mostrarSpinner = false) => {
    if (mostrarSpinner) setCarregando(true)
    setErroCarga('')
    try {
      const [respostaLocacoes, respostaVeiculos] = await Promise.all([api.get<Locacao[]>('/locacoes'), api.get<Veiculo[]>('/veiculos', { params: { status: 'DISPONIVEL' } })])
      setLocacoes(respostaLocacoes.data); setDisponiveis(respostaVeiculos.data); return true
    } catch (e) { setErroCarga(mensagemDeErro(e)); return false } finally { setCarregando(false) }
  }, [])
  useEffect(() => { void carregar(true) }, [carregar])

  useEffect(() => {
    if (!confirmarDevolucao) return
    const anterior = document.activeElement instanceof HTMLElement ? document.activeElement : null
    cancelarModalRef.current?.focus()
    function tecla(evento: KeyboardEvent) {
      if (evento.key === 'Escape' && devolvendoId === null) { evento.preventDefault(); setConfirmarDevolucao(null); return }
      if (evento.key !== 'Tab') return
      const botoes = Array.from(document.querySelectorAll<HTMLButtonElement>('.modal button:not([disabled])'))
      const primeiro = botoes[0]; const ultimo = botoes[botoes.length - 1]
      if (!primeiro || !ultimo) return
      if (evento.shiftKey && document.activeElement === primeiro) { evento.preventDefault(); ultimo.focus() }
      else if (!evento.shiftKey && document.activeElement === ultimo) { evento.preventDefault(); primeiro.focus() }
    }
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('keydown', tecla)
      requestAnimationFrame(() => (anterior ?? acionadorModalRef.current)?.focus())
    }
  }, [confirmarDevolucao, devolvendoId])

  const locacoesFiltradas = useMemo(() => locacoes.filter((locacao) => filtro === 'ABERTAS' ? !locacao.dataDevolucao : filtro === 'DEVOLVIDAS' ? Boolean(locacao.dataDevolucao) : true), [locacoes, filtro])

  async function alugar(evento: FormEvent) {
    evento.preventDefault(); setErro(''); setSucesso('')
    const erroValidacao = validarLocacao(veiculoId, dataPrevista)
    if (erroValidacao) { setErroForm(erroValidacao); return }
    setErroForm(''); setSalvando(true)
    try {
      await api.post('/locacoes', { veiculoId: Number(veiculoId), dataPrevistaDevolucao: dataPrevista })
      setVeiculoId(''); setDataPrevista(''); setMostrarForm(false); setSucesso('Locação registrada com sucesso!'); await carregar()
    } catch (e) { setErroForm(mensagemDeErro(e)) } finally { setSalvando(false) }
  }

  async function devolver() {
    if (!confirmarDevolucao) return
    const locacao = confirmarDevolucao; setErro(''); setSucesso(''); setDevolvendoId(locacao.id)
    try {
      await api.patch(`/locacoes/${locacao.id}/devolucao`)
      setConfirmarDevolucao(null); setSucesso(`Devolução de ${locacao.veiculo.marca} ${locacao.veiculo.modelo} registrada com sucesso!`); await carregar()
    } catch (e) { setErro(mensagemDeErro(e)); setConfirmarDevolucao(null) } finally { setDevolvendoId(null) }
  }

  return <div>
    <div className="page-header"><div><h1 className="page-title">Locações</h1><p className="page-subtitle">Gerencie as locações e devoluções de veículos</p></div><button type="button" className="btn btn-primary" disabled={carregando} onClick={() => { setMostrarForm((atual) => !atual); setErroForm('') }}>{mostrarForm ? 'Cancelar' : '+ Nova locação'}</button></div>
    {sucesso && <div className="alert alert-success" role="status"><span>{sucesso}</span><button className="alert-close" type="button" onClick={() => setSucesso('')} aria-label="Fechar mensagem">&times;</button></div>}
    {erro && <div className="alert alert-error" role="alert"><span>{erro}</span><button className="alert-close" type="button" onClick={() => setErro('')} aria-label="Fechar mensagem">&times;</button></div>}
    {mostrarForm && <section className="card rental-form-card" aria-labelledby="form-locacao-titulo"><div className="card-header"><h2 className="card-title" id="form-locacao-titulo">Nova locação</h2></div>{erroForm && <div className="alert alert-error" role="alert">{erroForm}</div>}{disponiveis.length === 0 ? <div className="empty-inline"><p>Não há veículos disponíveis para alugar no momento.</p><p>Cadastre um veículo ou aguarde uma devolução para continuar.</p></div> : <form onSubmit={alugar} noValidate><div className="form-row"><div className="form-group"><label className="form-label" htmlFor="veiculo">Veículo disponível</label><select id="veiculo" className="form-input" value={veiculoId} onChange={(e) => setVeiculoId(e.target.value)} required disabled={salvando}><option value="">Selecione um veículo</option>{disponiveis.map((veiculo) => <option key={veiculo.id} value={veiculo.id}>{veiculo.marca} {veiculo.modelo} — {veiculo.placa} (R$ {Number(veiculo.valorDiaria).toFixed(2)}/dia)</option>)}</select></div><div className="form-group"><label className="form-label" htmlFor="dataPrevista">Data prevista de devolução</label><input id="dataPrevista" className="form-input" type="date" min={amanha} value={dataPrevista} onChange={(e) => setDataPrevista(e.target.value)} required disabled={salvando} /></div></div><div className="form-actions"><button type="button" className="btn btn-secondary" onClick={() => { setMostrarForm(false); setErroForm('') }} disabled={salvando}>Cancelar</button><button type="submit" className="btn btn-primary" disabled={salvando} aria-busy={salvando}>{salvando && <span className="button-spinner" aria-hidden="true" />}{salvando ? 'Registrando...' : 'Confirmar locação'}</button></div></form>}</section>}
    <div className="filter-group filter-group-spaced" role="group" aria-label="Filtrar locações">{([{ valor: 'TODAS', rotulo: 'Todas' }, { valor: 'ABERTAS', rotulo: 'Em aberto' }, { valor: 'DEVOLVIDAS', rotulo: 'Devolvidas' }] as const).map((opcao) => <button key={opcao.valor} type="button" className={`filter-btn ${filtro === opcao.valor ? 'active' : ''}`} aria-pressed={filtro === opcao.valor} onClick={() => setFiltro(opcao.valor)} disabled={carregando || Boolean(erroCarga)}>{opcao.rotulo}</button>)}</div>
    {carregando ? <div className="loading-state" role="status" aria-live="polite"><span className="spinner" aria-hidden="true" /><span>Carregando locações...</span></div> : erroCarga ? <section className="empty-state"><div className="empty-state-symbol empty-state-symbol-error" aria-hidden="true">!</div><h2 className="empty-state-title">Não foi possível carregar as locações</h2><p className="empty-state-text">{erroCarga}</p><button className="btn btn-secondary" type="button" onClick={() => void carregar(true)}>Tentar novamente</button></section> : locacoes.length === 0 ? <section className="empty-state"><svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg><h2 className="empty-state-title">Nenhuma locação registrada</h2><p className="empty-state-text">Quando você criar a primeira locação, ela aparecerá aqui.</p>{disponiveis.length > 0 && <button type="button" className="btn btn-primary" onClick={() => setMostrarForm(true)}>Criar primeira locação</button>}</section> : locacoesFiltradas.length === 0 ? <section className="empty-state"><h2 className="empty-state-title">Nenhuma locação neste filtro</h2><p className="empty-state-text">Experimente outra opção para ver mais registros.</p><button type="button" className="btn btn-secondary" onClick={() => setFiltro('TODAS')}>Mostrar todas as locações</button></section> : <><p className="results-count" aria-live="polite">Mostrando {locacoesFiltradas.length} de {locacoes.length} locaç{locacoes.length === 1 ? 'ão' : 'ões'}</p><div className="table-container"><table className="table"><thead><tr><th>Veículo</th><th>Retirada</th><th>Devolução prevista</th><th>Devolvido em</th><th>Total</th><th>Status</th><th>Ação</th></tr></thead><tbody>{locacoesFiltradas.map((locacao) => <tr key={locacao.id}><td><div className="table-primary-text">{locacao.veiculo.marca} {locacao.veiculo.modelo}</div><div className="table-secondary-text">{locacao.veiculo.placa}</div></td><td>{formatarData(locacao.dataRetirada)}</td><td>{formatarData(locacao.dataPrevistaDevolucao, true)}</td><td>{locacao.dataDevolucao ? formatarData(locacao.dataDevolucao) : '—'}</td><td>{locacao.valorTotal ? `R$ ${Number(locacao.valorTotal).toFixed(2)}` : '—'}</td><td>{locacao.dataDevolucao ? <span className="badge badge-devolvido">Devolvido</span> : <span className="badge badge-aberto">Em aberto</span>}</td><td>{!locacao.dataDevolucao && <button className="btn btn-success btn-sm" type="button" onClick={(evento) => { acionadorModalRef.current = evento.currentTarget; setConfirmarDevolucao(locacao) }} disabled={devolvendoId !== null}>Devolver</button>}</td></tr>)}</tbody></table></div></>}
    {confirmarDevolucao && <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-devolver-titulo" aria-describedby="modal-devolver-texto" onClick={(evento) => { if (evento.target === evento.currentTarget && devolvendoId === null) setConfirmarDevolucao(null) }}><div className="modal"><h2 id="modal-devolver-titulo" className="modal-title">Confirmar devolução</h2><p id="modal-devolver-texto" className="modal-text">Registrar a devolução de <strong>{confirmarDevolucao.veiculo.marca} {confirmarDevolucao.veiculo.modelo}</strong> ({confirmarDevolucao.veiculo.placa}) agora?</p><div className="modal-actions"><button ref={cancelarModalRef} type="button" className="btn btn-secondary" onClick={() => setConfirmarDevolucao(null)} disabled={devolvendoId !== null}>Manter locação</button><button type="button" className="btn btn-success" onClick={() => void devolver()} disabled={devolvendoId !== null} aria-busy={devolvendoId !== null}>{devolvendoId !== null && <span className="button-spinner" aria-hidden="true" />}{devolvendoId !== null ? 'Registrando...' : 'Confirmar devolução'}</button></div></div></div>}
  </div>
}

export default Locacoes
