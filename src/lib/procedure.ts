import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { formatDateKey, normalizeDateKey, parseDateKey } from '@/lib/date'
import { formatPriceInput } from '@/lib/price'
import type { Procedure } from '@/types/db'
import type {
  ProcedureFilter,
  ProcedureFormData,
  ProcedureGroup,
  ProcedureItem,
  ProcedureStatus
} from '@/types/procedure'

// Parâmetro da URL com o filtro escolhido no painel de filtro da coleção
export const PROCEDURE_STATUS_PARAM = 'status'

const PROCEDURE_FILTERS: ProcedureFilter[] = ['all', 'upcoming', 'done']

export function toProcedureFilter(value: string | null): ProcedureFilter {
  return PROCEDURE_FILTERS.includes(value as ProcedureFilter)
    ? (value as ProcedureFilter)
    : 'all'
}

export const OTHER_PROCEDURE = 'Outros'

export const PROCEDURE_TYPES = [
  'Botox',
  'Preenchimento labial',
  'Harmonização facial',
  'Bioestimulador de colágeno',
  'Limpeza de pele',
  'Peeling químico',
  'Microagulhamento',
  'Laser',
  'Depilação a laser',
  'Drenagem linfática',
  'Massagem modeladora',
  'Criolipólise',
  'Radiofrequência',
  'Ultrassom microfocado',
  OTHER_PROCEDURE
]

export function getProcedureType(name: string) {
  if (!name) return ''
  return PROCEDURE_TYPES.includes(name) ? name : OTHER_PROCEDURE
}

export const EMPTY_PROCEDURE_FORM: ProcedureFormData = {
  name: '',
  professional: '',
  date: '',
  nextSession: '',
  price: '',
  notes: ''
}

export function toProcedureForm(procedure: Procedure): ProcedureFormData {
  return {
    name: procedure.name,
    professional: procedure.professional ?? '',
    date: procedure.date ? normalizeDateKey(procedure.date) : '',
    nextSession: procedure.next_session
      ? normalizeDateKey(procedure.next_session)
      : '',
    price: formatPriceInput(procedure.price),
    notes: procedure.notes ?? ''
  }
}

export function getProcedureStatus(
  procedure: Procedure,
  todayKey: string
): ProcedureStatus {
  const date = procedure.date ? normalizeDateKey(procedure.date) : null
  const next = procedure.next_session
    ? normalizeDateKey(procedure.next_session)
    : null

  if (date && date > todayKey) return 'scheduled'
  if (next && next >= todayKey) return 'ongoing'
  return 'done'
}

export function withStatus(procedures: Procedure[], today = new Date()) {
  const todayKey = formatDateKey(today)
  return procedures.map(procedure => ({
    ...procedure,
    status: getProcedureStatus(procedure, todayKey)
  }))
}

export function groupByMonth(items: ProcedureItem[]): ProcedureGroup[] {
  const groups = new Map<string, ProcedureGroup>()

  for (const item of items) {
    const reference = item.date ?? item.created_at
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
