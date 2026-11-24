export const RESET_PASSWORD_PATH = '/auth/reset-password'

// Mesmo mínimo configurado no Supabase (minimum_password_length)
export const MIN_PASSWORD_LENGTH = 6

// Destino depois do login: só caminhos do próprio app. "//site.com" seria
// lido pelo navegador como outro domínio
export function getSafeNextPath(next: string | null) {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return '/'
  return next
}
