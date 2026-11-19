import { createClient } from '@/lib/supabase/client'
import { parsePrice } from '@/lib/price'
import type { Procedure } from '@/types/db'
import type { ProcedureFormData } from '@/types/procedure'

function toRow(data: ProcedureFormData) {
  return {
    name: data.name.trim(),
    professional: data.professional.trim() || null,
    date: data.date || null,
    next_session: data.nextSession || null,
    price: parsePrice(data.price),
    notes: data.notes.trim() || null
  }
}

export async function getProcedures(userId: string): Promise<Procedure[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('procedures')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function createProcedure(userId: string, data: ProcedureFormData) {
  const supabase = createClient()

  const { error } = await supabase
    .from('procedures')
    .insert({ ...toRow(data), user_id: userId })

  if (error) throw error
}

export async function updateProcedure(
  userId: string,
  procedureId: string,
  data: ProcedureFormData
) {
  const supabase = createClient()

  const { error } = await supabase
    .from('procedures')
    .update(toRow(data))
    .eq('id', procedureId)
    .eq('user_id', userId)

  if (error) throw error
}

export async function deleteProcedure(userId: string, procedureId: string) {
  const supabase = createClient()

  const { error } = await supabase
    .from('procedures')
    .delete()
    .eq('id', procedureId)
    .eq('user_id', userId)

  if (error) throw error
}
