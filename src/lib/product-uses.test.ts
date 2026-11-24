import { describe, expect, it } from 'vitest'
import { countProductUses } from '@/lib/product-uses'

describe('countProductUses', () => {
  it('conta cada produto uma vez por rotina', () => {
    const uses = countProductUses([
      [{ id: 'a' }, { id: 'a' }, { id: 'b' }],
      [{ id: 'a' }]
    ])

    expect(uses.get('a')).toBe(2)
    expect(uses.get('b')).toBe(1)
  })

  it('ignora rotinas e itens em formato inválido', () => {
    const uses = countProductUses([null, 'texto', [{ name: 'sem id' }], [{ id: 'a' }]])

    expect([...uses.entries()]).toEqual([['a', 1]])
  })
})
