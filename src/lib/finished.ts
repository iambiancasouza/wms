import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { normalizeDateKey, parseDateKey } from '@/lib/date'
import type { FinishedProduct } from '@/types/db'

export const FINISHED_PATH = '/profile/finished'

export interface FinishedGroup {
  key: string
  label: string
  items: FinishedProduct[]
}

export interface FinishedSummary {
  year: number
  total: number
  averageDays: number | null
  wouldRebuy: number
}

export function groupFinishedByMonth(items: FinishedProduct[]) {
  const groups = new Map<string, FinishedGroup>()

  for (const item of items) {
    const reference = item.finished_at ?? item.created_at
    const key = reference ? normalizeDateKey(reference).slice(0, 7) : 'sem-data'
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        label:
          key === 'sem-data'
            ? 'Sem data'
            : format(parseDateKey(`${key}-01`), "MMMM 'de' yyyy", { locale: ptBR }),
        items: []
      })
    }
    groups.get(key)!.items.push(item)
  }

  return [...groups.values()]
}

export function getAverageDays(items: Pick<FinishedProduct, 'duration_days'>[]) {
  const durations = items
    .map(item => item.duration_days)
    .filter((days): days is number => typeof days === 'number' && days > 0)
  if (durations.length === 0) return null
  return Math.round(durations.reduce((sum, days) => sum + days, 0) / durations.length)
}

export function getYearSummary(items: FinishedProduct[], today = new Date()) {
  const year = today.getFullYear()
  const inYear = items.filter(item => {
    const reference = item.finished_at ?? item.created_at
    return reference ? normalizeDateKey(reference).startsWith(`${year}-`) : false
  })

  return {
    year,
    total: inYear.length,
    averageDays: getAverageDays(inYear),
    wouldRebuy: inYear.filter(item => item.would_rebuy === true).length
  } satisfies FinishedSummary
}
