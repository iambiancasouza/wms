import { describe, expect, it } from 'vitest'
import { buildRoutinesByDate, findRoutine, parseRoutineProducts } from '@/lib/routine'
import type { Routine } from '@/types/db'

function routine(overrides: Partial<Routine>): Routine {
  return {
    id: 'r1',
    user_id: 'u1',
    period: 'diurna',
    routine_date: '2026-11-23',
    products: [],
    notes: null,
    created_at: '2026-11-23T12:00:00+00:00',
    ...overrides
  }
}

describe('parseRoutineProducts', () => {
  it('aceita a lista em array ou em texto JSON (registros antigos)', () => {
    expect(parseRoutineProducts([{ id: 'a' }])).toEqual([{ id: 'a' }])
    expect(parseRoutineProducts('[{"id":"a"}]')).toEqual([{ id: 'a' }])
  })

  it('vira lista vazia com qualquer formato inválido', () => {
    expect(parseRoutineProducts('não é json')).toEqual([])
    expect(parseRoutineProducts('{"id":"a"}')).toEqual([])
    expect(parseRoutineProducts(null)).toEqual([])
  })
})

describe('buildRoutinesByDate', () => {
  it('marca os períodos registrados em cada dia', () => {
    const map = buildRoutinesByDate([
      routine({ id: 'a', period: 'diurna', routine_date: '2026-11-23' }),
      routine({ id: 'b', period: 'noturna', routine_date: '2026-11-23T00:00:00' }),
      routine({ id: 'c', period: 'noturna', routine_date: '2026-11-22' }),
      routine({ id: 'd', routine_date: null })
    ])

    expect(map.get('2026-11-23')).toEqual({ diurna: true, noturna: true })
    expect(map.get('2026-11-22')).toEqual({ diurna: false, noturna: true })
    expect(map.size).toBe(2)
  })
})

describe('findRoutine', () => {
  it('encontra a rotina pelo dia e pelo período', () => {
    const routines = [
      routine({ id: 'manha', period: 'diurna' }),
      routine({ id: 'noite', period: 'noturna' })
    ]

    expect(findRoutine(routines, '2026-11-23', 'noturna')?.id).toBe('noite')
    expect(findRoutine(routines, '2026-11-24', 'diurna')).toBeUndefined()
  })
})
