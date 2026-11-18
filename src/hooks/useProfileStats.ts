'use client'

import { useCallback, useEffect, useState } from 'react'
import { getProfileStats } from '@/services/profile.service'
import type { ProfileStats } from '@/types/profile'

export function useProfileStats(userId?: string) {
  const [stats, setStats] = useState<ProfileStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!userId) return

    try {
      setStats(await getProfileStats(userId))
    } catch (error) {
      console.error('Erro ao buscar números do perfil:', error)
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    let cancelled = false
    if (!userId) return

    getProfileStats(userId)
      .then(data => {
        if (!cancelled) setStats(data)
      })
      .catch(error => console.error('Erro ao buscar números do perfil:', error))
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  return {
    stats,
    isLoading: Boolean(userId) && isLoading,
    refresh
  }
}
