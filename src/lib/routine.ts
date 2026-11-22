import { Product, Routine } from '@/types/db'
import { normalizeDateKey } from '@/lib/date'

export type RoutinePeriod = 'diurna' | 'noturna'

export interface DayRoutineStatus {
  diurna: boolean
  noturna: boolean
}

/**
 * Lê a lista de produtos de uma rotina com segurança.
 * O campo pode vir como array (jsonb) ou como string JSON em registros antigos;
 * qualquer formato inválido vira lista vazia em vez de quebrar a tela.
 */
export function parseRoutineProducts(products: Routine['products'] | unknown): Product[] {
  if (Array.isArray(products)) return products as unknown as Product[]

  if (typeof products === 'string') {
    try {
      const parsed: unknown = JSON.parse(products)
      return Array.isArray(parsed) ? (parsed as Product[]) : []
    } catch {
      return []
    }
  }

  return []
}

/** Mapa `yyyy-MM-dd` → quais períodos foram registrados naquele dia. */
export function buildRoutinesByDate(routines: Routine[]): Map<string, DayRoutineStatus> {
  const map = new Map<string, DayRoutineStatus>()

  routines.forEach(routine => {
    if (!routine.routine_date) return
    const key = normalizeDateKey(routine.routine_date)
    const status = map.get(key) ?? { diurna: false, noturna: false }

    if (routine.period === 'diurna') status.diurna = true
    if (routine.period === 'noturna') status.noturna = true

    map.set(key, status)
  })

  return map
}

export function findRoutine(
  routines: Routine[],
  dateKey: string,
  period: RoutinePeriod
): Routine | undefined {
  return routines.find(
    r =>
      r.routine_date &&
      normalizeDateKey(r.routine_date) === dateKey &&
      r.period === period
  )
}
