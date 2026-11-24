import { describe, expect, it } from 'vitest'
import { formatPriceInput, maskPrice, parsePrice } from '@/lib/price'

// O Intl usa espaço não separável entre "R$" e o valor
const plain = (value: string) => value.replace(/\s/g, ' ')

describe('maskPrice', () => {
  it('trata os dígitos como centavos, como num caixa eletrônico', () => {
    expect(plain(maskPrice('1'))).toBe('R$ 0,01')
    expect(plain(maskPrice('1234'))).toBe('R$ 12,34')
  })

  it('ignora o que não é dígito', () => {
    expect(plain(maskPrice('R$ 12,345'))).toBe('R$ 123,45')
  })

  it('fica vazio sem valor', () => {
    expect(maskPrice('')).toBe('')
    expect(maskPrice('000')).toBe('')
  })

  it('limita a 9 dígitos, mantendo os últimos digitados', () => {
    expect(plain(maskPrice('1234567890'))).toBe('R$ 2.345.678,90')
  })
})

describe('parsePrice', () => {
  it('converte o texto da máscara em número', () => {
    expect(parsePrice('R$ 12,34')).toBe(12.34)
  })

  it('devolve null sem valor', () => {
    expect(parsePrice('')).toBeNull()
  })
})

describe('formatPriceInput', () => {
  it('formata o valor do banco para o campo', () => {
    expect(plain(formatPriceInput(15.5))).toBe('R$ 15,50')
    expect(plain(formatPriceInput('15.5'))).toBe('R$ 15,50')
  })

  it('fica vazio sem valor', () => {
    expect(formatPriceInput(null)).toBe('')
    expect(formatPriceInput('')).toBe('')
  })
})
