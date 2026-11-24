import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  formatDateKey,
  getNextLocalMidnightDelay,
  normalizeDateKey,
  parseDateKey
} from '@/lib/date'

afterEach(() => {
  vi.useRealTimers()
})

describe('formatDateKey', () => {
  it('usa o dia local, não o dia UTC', () => {
    // 23/11 às 22h em Brasília já é 24/11 em UTC
    const lateNight = new Date(2026, 10, 23, 22, 0)

    expect(formatDateKey(lateNight)).toBe('2026-11-23')
    expect(lateNight.toISOString().slice(0, 10)).toBe('2026-11-24')
  })
})

describe('parseDateKey', () => {
  it('devolve a meia-noite local do dia', () => {
    const date = parseDateKey('2026-11-23')

    expect(date.getFullYear()).toBe(2026)
    expect(date.getMonth()).toBe(10)
    expect(date.getDate()).toBe(23)
    expect(date.getHours()).toBe(0)
  })

  it('ignora a parte de hora vinda do banco', () => {
    expect(parseDateKey('2026-11-23T23:30:00+00:00').getDate()).toBe(23)
  })

  it('faz o caminho de volta com formatDateKey sem mudar o dia', () => {
    expect(formatDateKey(parseDateKey('2026-02-28'))).toBe('2026-02-28')
  })

  it('lança erro para um valor que não é data', () => {
    expect(() => parseDateKey('sem-data')).toThrow()
  })
})

describe('normalizeDateKey', () => {
  it('mantém só o yyyy-MM-dd', () => {
    expect(normalizeDateKey('2026-11-23T10:00:00+00:00')).toBe('2026-11-23')
    expect(normalizeDateKey('2026-11-23')).toBe('2026-11-23')
  })
})

describe('getNextLocalMidnightDelay', () => {
  it('conta o tempo até a próxima meia-noite local', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 23, 23, 30))

    expect(getNextLocalMidnightDelay()).toBe(30 * 60 * 1000)
  })
})
