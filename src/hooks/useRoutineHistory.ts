import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Routine } from '@/types/db'
import { getRoutineHistory } from '@/services/routineHistory.service'
import { formatDateKey } from '@/lib/date'

/**
 * Busca as rotinas de um dia no Supabase.
 * Passe `enabled: false` quando as rotinas já estiverem em memória
 * (ex.: vindas do HomeDataProvider) para evitar a requisição.
 */
export function useRoutineHistory(date: Date, { enabled = true }: { enabled?: boolean } = {}) {
  const [routines, setRoutines] = useState<Routine[]>([])
  const [loading, setLoading] = useState(enabled)

  useEffect(() => {
    if (!enabled || !date) return

    let cancelled = false
    const supabase = createClient()

    async function fetchHistory() {
      setLoading(true)

      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const data = await getRoutineHistory(user.id, formatDateKey(date))
        if (!cancelled) setRoutines(data)
      } catch (error) {
        console.error('Erro ao buscar histórico:', error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchHistory()

    return () => {
      cancelled = true
    }
  }, [date, enabled])

  return { routines, loading: enabled && loading }
}
