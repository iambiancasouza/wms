import { createClient } from '@/lib/supabase/client'
import { formatDateKey, getTodayLocal } from '@/lib/date'
import { normalizeSkinMood, SkinMood } from '@/types/skin'

interface SaveSkinMoodResult {
  action: 'created' | 'updated'
}

async function getAuthenticatedUser() {
  const supabase = createClient()

  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser()

  if (userError || !user) {
    throw new Error('Usuário não autenticado')
  }

  return { supabase, user }
}

function getTodayKey() {
  return formatDateKey(getTodayLocal())
}

export async function getTodaySkinMood() {
  const { supabase, user } = await getAuthenticatedUser()

  const { data, error } = await supabase
    .from('skin_moods')
    .select('id, moods')
    .eq('user_id', user.id)
    .eq('mood_date', getTodayKey())
    .maybeSingle()

  if (error) {
    throw error
  }

  if (!data) {
    return null
  }

  return {
    ...data,
    moods: (data.moods ?? [])
      .map(normalizeSkinMood)
      .filter((mood): mood is SkinMood => mood !== null)
  }
}

// Um registro por dia: atualiza o de hoje e, se ainda não existir, cria.
// Buscar pelo dia (e não por um id guardado) evita editar o registro de
// ontem quando o app fica aberto depois da meia-noite
export async function saveSkinMood(moods: SkinMood[]): Promise<SaveSkinMoodResult> {
  const { supabase, user } = await getAuthenticatedUser()
  const moodDate = getTodayKey()

  const { data: updated, error: updateError } = await supabase
    .from('skin_moods')
    .update({ moods })
    .eq('user_id', user.id)
    .eq('mood_date', moodDate)
    .select('id')

  if (updateError) {
    if (updateError.code === '42501') {
      throw new Error('RLS_BLOCKED')
    }

    throw updateError
  }

  if (updated && updated.length > 0) {
    return { action: 'updated' }
  }

  const { error } = await supabase.from('skin_moods').insert({
    user_id: user.id,
    mood_date: moodDate,
    moods
  })

  if (error) {
    if (error.code === '42501') {
      throw new Error('RLS_BLOCKED')
    }

    if (error.code === '23505') {
      throw new Error('DAILY_MOOD_ALREADY_EXISTS')
    }

    throw error
  }

  return { action: 'created' }
}
