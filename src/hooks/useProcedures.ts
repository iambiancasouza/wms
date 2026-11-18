'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  createProcedure,
  deleteProcedure,
  getProcedures,
  updateProcedure
} from '@/services/procedure.service'
import type { Procedure } from '@/types/db'
import type { ProcedureFormData } from '@/types/procedure'

export function useProcedures(userId?: string) {
  const [procedures, setProcedures] = useState<Procedure[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const refresh = useCallback(async () => {
    if (!userId) return
    try {
      setProcedures(await getProcedures(userId))
    } catch (error) {
      console.error('Erro ao buscar procedimentos:', error)
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    let cancelled = false
    if (!userId) return

    getProcedures(userId)
      .then(data => {
        if (!cancelled) setProcedures(data)
      })
      .catch(error => console.error('Erro ao buscar procedimentos:', error))
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  const save = useCallback(
    async (data: ProcedureFormData, procedureId?: string) => {
      if (!userId) throw new Error('Usuário não autenticado')
      setIsSaving(true)
      try {
        if (procedureId) await updateProcedure(userId, procedureId, data)
        else await createProcedure(userId, data)
        await refresh()
      } finally {
        setIsSaving(false)
      }
    },
    [refresh, userId]
  )

  const remove = useCallback(
    async (procedureId: string) => {
      if (!userId) throw new Error('Usuário não autenticado')
      setIsSaving(true)
      try {
        await deleteProcedure(userId, procedureId)
        setProcedures(current => current.filter(p => p.id !== procedureId))
      } finally {
        setIsSaving(false)
      }
    },
    [userId]
  )

  return {
    procedures,
    isLoading: Boolean(userId) && isLoading,
    isSaving,
    save,
    remove
  }
}
