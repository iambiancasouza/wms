// Máscara de moeda estilo caixa eletrônico
const MAX_DIGITS = 9

const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
})

function toCents(value: string) {
  return value.replace(/\D/g, '').slice(-MAX_DIGITS)
}

export function maskPrice(value: string) {
  const cents = toCents(value)
  if (!cents || Number(cents) === 0) return ''
  return brl.format(Number(cents) / 100)
}

export function parsePrice(value: string) {
  const cents = toCents(value)
  return cents ? Number(cents) / 100 : null
}

export function formatPriceInput(price: number | string | null | undefined) {
  if (price == null || price === '') return ''
  return brl.format(Number(price))
}
