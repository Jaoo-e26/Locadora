import axios from 'axios'
import { CODIGO_API_NAO_CONFIGURADA } from './erros'

const apiUrl = import.meta.env.VITE_API_URL

export const apiConfigurada = Boolean(apiUrl) || import.meta.env.DEV

const api = axios.create({
  baseURL: apiUrl || 'http://localhost:3333',
  withCredentials: true
})

api.interceptors.request.use((config) => {
  if (!apiConfigurada) {
    return Promise.reject(
      new axios.AxiosError('A API não está configurada neste ambiente', CODIGO_API_NAO_CONFIGURADA, config)
    )
  }
  return config
})

api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const status = erro?.response?.status
    const caminho = window.location.pathname
    if (status === 401 && caminho !== '/login' && caminho !== '/cadastro') {
      window.location.href = '/login'
    }
    return Promise.reject(erro)
  }
)

export default api
