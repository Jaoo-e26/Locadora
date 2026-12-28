export const PLACA_REGEX = /^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$/
export const ANO_MINIMO = 1950
export const ANO_MAXIMO = new Date().getFullYear() + 1

export interface DadosVeiculoFormulario {
  placa: string
  marca: string
  modelo: string
  ano: string
  valorDiaria: string
}

export function validarVeiculo(dados: DadosVeiculoFormulario): string | null {
  const placaNormalizada = dados.placa.trim().toUpperCase()

  if (!placaNormalizada) return 'Informe a placa do veículo'
  if (!PLACA_REGEX.test(placaNormalizada)) return 'Placa inválida. Use ABC-1234 ou ABC1D23'

  if (!dados.marca.trim()) return 'Informe a marca do veículo'
  if (dados.marca.trim().length < 2) return 'A marca deve ter pelo menos 2 caracteres'

  if (!dados.modelo.trim()) return 'Informe o modelo do veículo'
  if (dados.modelo.trim().length < 2) return 'O modelo deve ter pelo menos 2 caracteres'

  if (!dados.ano) return 'Informe o ano do veículo'
  const anoNumero = Number(dados.ano)
  if (!Number.isInteger(anoNumero) || anoNumero < ANO_MINIMO || anoNumero > ANO_MAXIMO) {
    return `Ano inválido. Informe um ano entre ${ANO_MINIMO} e ${ANO_MAXIMO}`
  }

  if (!dados.valorDiaria) return 'Informe o valor da diária'
  const valorNumero = Number(dados.valorDiaria)
  if (!Number.isFinite(valorNumero) || valorNumero <= 0) {
    return 'O valor da diária deve ser maior que zero'
  }

  return null
}

/** Date for <input type="date" min> based on the user's local calendar. */
export function dataMinimaDevolucao(agora: Date = new Date()): string {
  const amanha = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1)
  const ano = amanha.getFullYear()
  const mes = String(amanha.getMonth() + 1).padStart(2, '0')
  const dia = String(amanha.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

export function validarLocacao(veiculoId: string, dataPrevista: string, hoje: Date = new Date()): string | null {
  if (!veiculoId || !Number.isInteger(Number(veiculoId)) || Number(veiculoId) <= 0) {
    return 'Selecione um veículo disponível'
  }
  if (!dataPrevista) return 'Informe a data prevista de devolução'

  // Compare ISO calendar dates without parsing through UTC; input type=date is local-date based.
  const ano = hoje.getFullYear()
  const mes = String(hoje.getMonth() + 1).padStart(2, '0')
  const dia = String(hoje.getDate()).padStart(2, '0')
  const hojeLocal = `${ano}-${mes}-${dia}`
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataPrevista) || dataPrevista <= hojeLocal) {
    return 'A devolução prevista precisa ser depois de hoje'
  }

  return null
}
