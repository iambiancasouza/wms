import { describe, expect, it } from 'vitest'
import {
  getProcedureType,
  groupByMonth,
  OTHER_PROCEDURE,
  toProcedureFilter,
  withStatus
} from '@/lib/procedure'
import type { Procedure } from '@/types/db'

function procedure(overrides: Partial<Procedure>): Procedure {
  return {
    id: 'p1',
    user_id: 'u1',
    name: 'Limpeza de pele',
    professional: null,
    date: null,
    next_session: null,
    price: null,
    notes: null,
    created_at: '2026-11-01T12:00:00+00:00',
    ...overrides
  }
}

const today = new Date(2026, 10, 23, 10, 0)

function statusOf(overrides: Partial<Procedure>) {
  return withStatus([procedure(overrides)], today)[0].status
}

describe('status do procedimento', () => {
  it('é agendado quando a data ainda não chegou', () => {
    expect(statusOf({ date: '2026-11-30' })).toBe('scheduled')
  })

  it('está em andamento quando já aconteceu e tem sessão a partir de hoje', () => {
    expect(statusOf({ date: '2026-11-10', next_session: '2026-11-23' })).toBe('ongoing')
  })

  it('está realizado quando a próxima sessão já passou', () => {
    expect(statusOf({ date: '2026-11-10', next_session: '2026-11-20' })).toBe('done')
  })

  it('está realizado quando é hoje e não há próxima sessão', () => {
    expect(statusOf({ date: '2026-11-23' })).toBe('done')
  })
})

describe('toProcedureFilter', () => {
  it('aceita só os filtros conhecidos', () => {
    expect(toProcedureFilter('upcoming')).toBe('upcoming')
    expect(toProcedureFilter('done')).toBe('done')
    expect(toProcedureFilter('qualquer')).toBe('all')
    expect(toProcedureFilter(null)).toBe('all')
  })
})

describe('getProcedureType', () => {
  it('reconhece os tipos da lista e manda o resto para Outros', () => {
    expect(getProcedureType('Botox')).toBe('Botox')
    expect(getProcedureType('Peeling de diamante')).toBe(OTHER_PROCEDURE)
    expect(getProcedureType('')).toBe('')
  })
})

describe('groupByMonth', () => {
  it('agrupa pela data ou, sem data, pela criação', () => {
    const items = withStatus(
      [
        procedure({ id: 'a', date: '2026-11-10' }),
        procedure({ id: 'b', date: '2026-10-05' }),
        procedure({ id: 'c', date: null, created_at: '2026-11-02T12:00:00+00:00' })
      ],
      today
    )

    const groups = groupByMonth(items)

    expect(groups.map(group => group.label)).toEqual([
      'novembro de 2026',
      'outubro de 2026'
    ])
    expect(groups[0].items.map(item => item.id)).toEqual(['a', 'c'])
  })
})
