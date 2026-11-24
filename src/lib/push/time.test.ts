import { describe, expect, it } from 'vitest'
import {
  addDaysToDateKey,
  daysBetweenDateKeys,
  getLocalTime,
  timeToMinutes
} from '@/lib/push/time'

// 24/11 às 01:30 UTC
const now = new Date('2026-11-24T01:30:00Z')

describe('getLocalTime', () => {
  it('usa o dia e o horário do fuso da pessoa', () => {
    expect(getLocalTime(now, 'America/Sao_Paulo')).toEqual({
      dateKey: '2026-11-23',
      minutes: 22 * 60 + 30
    })
    expect(getLocalTime(now, 'America/Manaus')).toEqual({
      dateKey: '2026-11-23',
      minutes: 21 * 60 + 30
    })
    expect(getLocalTime(now, 'Europe/Lisbon')).toEqual({
      dateKey: '2026-11-24',
      minutes: 60 + 30
    })
  })

  it('cai no horário de Brasília quando o fuso salvo é inválido', () => {
    expect(getLocalTime(now, 'Fuso/Inexistente')).toEqual(
      getLocalTime(now, 'America/Sao_Paulo')
    )
  })
})

describe('timeToMinutes', () => {
  it('aceita HH:mm e HH:mm:ss', () => {
    expect(timeToMinutes('08:00')).toBe(480)
    expect(timeToMinutes('21:30:00')).toBe(1290)
  })
})

describe('addDaysToDateKey', () => {
  it('atravessa meses, anos e anos bissextos', () => {
    expect(addDaysToDateKey('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDaysToDateKey('2026-03-01', -1)).toBe('2026-02-28')
    expect(addDaysToDateKey('2028-02-28', 1)).toBe('2028-02-29')
  })
})

describe('daysBetweenDateKeys', () => {
  it('conta dias de calendário nos dois sentidos', () => {
    expect(daysBetweenDateKeys('2026-11-20', '2026-11-24')).toBe(4)
    expect(daysBetweenDateKeys('2026-11-24', '2026-11-20')).toBe(-4)
  })
})
