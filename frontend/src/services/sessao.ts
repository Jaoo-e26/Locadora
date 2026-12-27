export interface Usuario {
  id: number
  nome: string
  email: string
}

export function salvarSessao(token: string, usuario: Usuario): void {
  localStorage.setItem('token', token)
  localStorage.setItem('usuario', JSON.stringify(usuario))
}

export function limparSessao(): void {
  localStorage.removeItem('token')
  localStorage.removeItem('usuario')
}

export function obterUsuario(): Usuario | null {
  const valor = localStorage.getItem('usuario')
  if (!valor) return null

  try {
    const usuario: unknown = JSON.parse(valor)
    if (
      typeof usuario === 'object' &&
      usuario !== null &&
      'id' in usuario &&
      'nome' in usuario &&
      'email' in usuario &&
      typeof usuario.id === 'number' &&
      typeof usuario.nome === 'string' &&
      typeof usuario.email === 'string'
    ) {
      return { id: usuario.id, nome: usuario.nome, email: usuario.email }
    }
  } catch {
    limparSessao()
  }

  return null
}

export function estaLogado(): boolean {
  return Boolean(localStorage.getItem('token'))
}
