import { createClient } from '@/lib/supabase/client'
import { Product } from '@/types/db'
import {
  openProductsIfClosed,
  resumePausedProducts
} from '@/services/product.service'
import { clearHomeDataCache } from '@/lib/home-data-cache'
import { format } from 'date-fns'

function throwRoutineError(error: {
  code?: string
  message?: string
  details?: string | null
  hint?: string | null
}) {
  const parts = [
    error.code,
    error.message,
    error.details,
    error.hint
  ].filter(Boolean)

  throw new Error(parts.join(' | ') || 'Erro ao salvar rotina')
}

export async function createRoutine(
  userId: string,
  period: 'diurna' | 'noturna',
  products: Product[],
  date: Date,
  notes?: string
) {
  const supabase = createClient()

  const routineDate = format(date, 'yyyy-MM-dd')

  const { error } = await supabase
    .from('user_routines')
  .insert({
      user_id: userId,
      period,
      routine_date: routineDate,
      products,
      notes: notes?.trim() || null
    })

  if (error) throwRoutineError(error)

  try {
    await openProductsIfClosed(supabase, products, routineDate)
    await resumePausedProducts(supabase, products)
  } finally {
    clearHomeDataCache(userId)
  }
}

export async function updateRoutine(
  routineId: string,
  products: Product[],
  date: Date,
  notes?: string
) {
  const supabase = createClient()

  const routineDate = format(date, 'yyyy-MM-dd')

  const { error } = await supabase
    .from('user_routines')
  .update({
      products,
      notes: notes?.trim() || null
    })
    .eq('id', routineId)

  if (error) throwRoutineError(error)

  try {
    await openProductsIfClosed(supabase, products, routineDate)
    await resumePausedProducts(supabase, products)
  } finally {
    clearHomeDataCache()
  }
}

export async function deleteRoutine(routineId: string) {
  const supabase = createClient()

  const { error } = await supabase
    .from('user_routines')
    .delete()
    .eq('id', routineId)

  if (error) throwRoutineError(error)

  clearHomeDataCache()
}
