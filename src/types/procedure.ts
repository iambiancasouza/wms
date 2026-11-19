import type { Procedure } from '@/types/db'

export interface ProcedureFormData {
  name: string
  professional: string
  date: string
  nextSession: string
  price: string
  notes: string
}

// scheduled: a data ainda não chegou | ongoing: já fez e tem próxima sessão
// marcada | done: já fez e não há sessão futura
export type ProcedureStatus = 'scheduled' | 'ongoing' | 'done'

export type ProcedureFilter = 'all' | 'upcoming' | 'done'

export interface ProcedureItem extends Procedure {
  status: ProcedureStatus
}

export interface ProcedureGroup {
  key: string
  label: string
  items: ProcedureItem[]
}
