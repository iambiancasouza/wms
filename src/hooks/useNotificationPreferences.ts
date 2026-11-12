'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  getNotificationPreferences,
  saveNotificationPreferences
} from '@/services/notificationPreferences.service'
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  NotificationPreferencesUpdate
} from '@/types/notifications'

type Preferences = typeof DEFAULT_NOTIFICATION_PREFERENCES

function getBrowserTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}

export function useNotificationPreferences(userId?: string) {
  const [preferences, setPreferences] = useState<Preferences>(
    DEFAULT_NOTIFICATION_PREFERENCES
  )
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!userId) return

    let cancelled = false

    getNotificationPreferences(userId)
      .then(stored => {
        if (cancelled || !stored) return

        // 'HH:mm:ss' do banco -> 'HH:mm' do input de horário
        setPreferences({
          routine_reminders: stored.routine_reminders,
          morning_time: stored.morning_time.slice(0, 5),
          night_time: stored.night_time.slice(0, 5),
          streak_reminders: stored.streak_reminders,
          expiry_reminders: stored.expiry_reminders,
          timezone: stored.timezone
        })
      })
      .catch(error =>
        console.error('Erro ao carregar preferências de notificação:', error)
      )
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  // Salva sempre o conjunto completo, com o fuso atual do aparelho
  const updatePreferences = useCallback(
    async (changes: NotificationPreferencesUpdate = {}) => {
      if (!userId) return

      const next = {
        ...preferences,
        ...changes,
        timezone: getBrowserTimezone()
      }

      setPreferences(next)
      await saveNotificationPreferences(userId, next)
    },
    [preferences, userId]
  )

  return { preferences, isLoading, updatePreferences }
}
