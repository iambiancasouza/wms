import { describe, expect, it } from 'vitest'
import { normalizeCategoryKey, PRODUCT_CATEGORIES } from '@/lib/category'

describe('normalizeCategoryKey', () => {
  it('ignora maiúsculas, acentos e espaços', () => {
    expect(normalizeCategoryKey(' Hidratação ')).toBe('hidratacao')
    expect(normalizeCategoryKey(null)).toBe('')
  })
})

describe('PRODUCT_CATEGORIES', () => {
  it('tem ids únicos e já normalizados (o valor salvo no banco)', () => {
    const ids = PRODUCT_CATEGORIES.map(category => category.id)

    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(normalizeCategoryKey(id)).toBe(id)
  })
})
