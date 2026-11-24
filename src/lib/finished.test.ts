import { describe, expect, it } from 'vitest'
import { getAverageDays, getYearSummary, groupFinishedByMonth } from '@/lib/finished'
import type { FinishedProduct } from '@/types/db'

function finished(overrides: Partial<FinishedProduct>): FinishedProduct {
  return {
    id: 'f1',
    user_id: 'u1',
    name: 'Protetor',
    brand: null,
    category: null,
    image_url: null,
    started_at: null,
    finished_at: '2026-11-20',
    duration_days: null,
    rating: null,
    would_rebuy: null,
    review: null,
    created_at: null,
    ...overrides
  }
}

describe('getAverageDays', () => {
  it('faz a média só das durações válidas', () => {
    const items = [
      { duration_days: 10 },
      { duration_days: 20 },
      { duration_days: null },
      { duration_days: 0 }
    ]

    expect(getAverageDays(items)).toBe(15)
  })

  it('devolve null sem durações', () => {
    expect(getAverageDays([])).toBeNull()
  })
})

describe('getYearSummary', () => {
  it('resume só os terminados do ano atual', () => {
    const summary = getYearSummary(
      [
        finished({ id: 'a', finished_at: '2026-11-20', duration_days: 30, would_rebuy: true }),
        finished({ id: 'b', finished_at: '2026-01-05', duration_days: 60, would_rebuy: false }),
        finished({ id: 'c', finished_at: '2025-12-31', duration_days: 10, would_rebuy: true })
      ],
      new Date(2026, 10, 24)
    )

    expect(summary).toEqual({ year: 2026, total: 2, averageDays: 45, wouldRebuy: 1 })
  })
})

describe('groupFinishedByMonth', () => {
  it('agrupa por mês e separa os que não têm data', () => {
    const groups = groupFinishedByMonth([
      finished({ id: 'a', finished_at: '2026-11-20' }),
      finished({ id: 'b', finished_at: '2026-11-02' }),
      finished({ id: 'c', finished_at: null, created_at: null })
    ])

    expect(groups.map(group => [group.label, group.items.length])).toEqual([
      ['novembro de 2026', 2],
      ['Sem data', 1]
    ])
  })
})
