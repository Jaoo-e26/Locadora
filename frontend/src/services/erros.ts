import axios from 'axios'

export const CODIGO_API_NAO_CONFIGURADA = 'ERR_API_NAO_CONFIGURADA'

export function mensagemDeErro(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    if (erro.code === CODIGO_API_NAO_CONFIGURADA) {
      return 'A API não está configurada neste ambiente. Defina VITE_API_URL.'
    }

    if (erro.response?.data?.erro) {
      return erro.response.data.erro
    }
  }

  return 'Não foi possível conectar ao servidor'
}
