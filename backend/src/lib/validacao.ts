export const PLACA_REGEX = /^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$/
export const ANO_MINIMO = 1950

export interface DadosVeiculo {
  placa: string
  marca: string
  modelo: string
  ano: number
  valorDiaria: number
}

export function normalizarDados(body: Record<string, unknown>): DadosVeiculo {
  return {
    placa: typeof body.placa === 'string' ? body.placa.trim().toUpperCase() : '',
    marca: typeof body.marca === 'string' ? body.marca.trim() : '',
    modelo: typeof body.modelo === 'string' ? body.modelo.trim() : '',
    ano: Number(body.ano),
    valorDiaria: Number(body.valorDiaria)
  }
}

export function validarDados(dados: DadosVeiculo): string | null {
  const anoMaximo = new Date().getFullYear() + 1

  if (!dados.placa) return 'A placa é obrigatória'
  if (!PLACA_REGEX.test(dados.placa)) return 'Placa inválida. Use o formato ABC-1234 ou ABC1D23'

  if (!dados.marca) return 'A marca é obrigatória'
  if (dados.marca.length < 2) return 'A marca deve ter pelo menos 2 caracteres'

  if (!dados.modelo) return 'O modelo é obrigatório'
  if (dados.modelo.length < 2) return 'O modelo deve ter pelo menos 2 caracteres'

  if (!Number.isInteger(dados.ano)) return 'Informe um ano válido'
  if (dados.ano < ANO_MINIMO || dados.ano > anoMaximo) {
    return `O ano deve estar entre ${ANO_MINIMO} e ${anoMaximo}`
  }

  if (!Number.isFinite(dados.valorDiaria) || dados.valorDiaria <= 0) {
    return 'O valor da diária deve ser um número maior que zero'
  }

  return null
}
