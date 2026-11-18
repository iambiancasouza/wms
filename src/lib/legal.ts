export const LEGAL_CONTACT_EMAIL = 'contato@wheresmyskincare.app'

export const LEGAL_UPDATED_AT = '18 de novembro de 2026'

// Ano em que o app foi lançado; o aviso vira "2026–<ano atual>" com o tempo
const LAUNCH_YEAR = 2026

export function getCopyrightText(siteName: string) {
  const year = new Date().getFullYear()
  const years = year > LAUNCH_YEAR ? `${LAUNCH_YEAR}–${year}` : `${LAUNCH_YEAR}`
  return `© ${years} ${siteName}. Todos os direitos reservados.`
}

export const PRIVACY_PATH = '/privacidade'
export const TERMS_PATH = '/termos'
