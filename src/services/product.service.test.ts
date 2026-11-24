import { afterEach, describe, expect, it, vi } from 'vitest'
import { getUsageDays } from '@/services/product.service'
import type { Product } from '@/types/db'

afterEach(() => {
  vi.useRealTimers()
})

const product = (opened_at: string | null) => ({ opened_at }) as Product

describe('getUsageDays', () => {
  it('conta dias de calendário, mesmo tarde da noite', () => {
    vi.useFakeTimers()
    // 23h em Brasília: em UTC já é o dia seguinte
    vi.setSystemTime(new Date(2026, 10, 24, 23, 0))

    expect(getUsageDays(product('2026-11-23'))).toBe(1)
    expect(getUsageDays(product('2026-11-01'))).toBe(23)
  })

  it('conta no mínimo 1 dia', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 24, 10, 0))

    expect(getUsageDays(product('2026-11-24'))).toBe(1)
  })

  it('devolve null para produto nunca aberto', () => {
    expect(getUsageDays(product(null))).toBeNull()
  })
})
