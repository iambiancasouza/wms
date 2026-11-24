import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  formatSkinTypes,
  getAge,
  getCurrentStreak,
  getLongestStreak
} from '@/lib/profile'

afterEach(() => {
  vi.useRealTimers()
})

const today = new Date(2026, 10, 23, 10, 0)

describe('getCurrentStreak', () => {
  it('conta os dias seguidos terminando hoje', () => {
    expect(getCurrentStreak(['2026-11-21', '2026-11-22', '2026-11-23'], today)).toBe(3)
  })

  it('conta a partir de ontem quando hoje ainda não teve rotina', () => {
    expect(getCurrentStreak(['2026-11-21', '2026-11-22'], today)).toBe(2)
  })

  it('para no primeiro dia sem rotina', () => {
    expect(getCurrentStreak(['2026-11-20', '2026-11-22'], today)).toBe(1)
  })

  it('zera quando nem hoje nem ontem tiveram rotina', () => {
    expect(getCurrentStreak(['2026-11-20'], today)).toBe(0)
    expect(getCurrentStreak([], today)).toBe(0)
  })
})

describe('getLongestStreak', () => {
  it('encontra a maior sequência do histórico', () => {
    const keys = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-10', '2026-11-11']
    expect(getLongestStreak(keys)).toBe(3)
  })

  it('ignora dias repetidos e atravessa a virada do mês', () => {
    expect(getLongestStreak(['2026-10-31', '2026-10-31', '2026-11-01'])).toBe(2)
  })

  it('é zero sem histórico', () => {
    expect(getLongestStreak([])).toBe(0)
  })
})

describe('getAge', () => {
  it('só soma o ano no dia do aniversário', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 24, 12, 0))

    expect(getAge('2000-11-25')).toBe(25)
    expect(getAge('2000-11-24')).toBe(26)
  })

  it('devolve null sem data ou com data inválida', () => {
    expect(getAge(null)).toBeNull()
    expect(getAge('sem-data')).toBeNull()
  })
})

describe('formatSkinTypes', () => {
  it('junta os tipos de pele', () => {
    expect(formatSkinTypes(['oleosa', 'mista'])).toBe('Pele oleosa e mista')
  })

  it('devolve null sem tipos', () => {
    expect(formatSkinTypes([])).toBeNull()
    expect(formatSkinTypes(null)).toBeNull()
  })
})
