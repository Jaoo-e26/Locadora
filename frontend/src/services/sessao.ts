export interface Usuario {
  id: number
  nome: string
  email: string
}

// Authentication now lives in an HttpOnly cookie; user data is kept in React memory.
// These compatibility helpers intentionally do not persist credentials in browser storage.
export function salvarSessao(_token: string, _usuario: Usuario): void {}

export function limparSessao(): void {}

export function obterUsuario(): Usuario | null {
  return null
}

export function estaLogado(): boolean {
  return false
}
