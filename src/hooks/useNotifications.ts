'use client'

import { useCallback, useEffect, useState } from 'react'
import { Database } from '@/types/database.types'
import {
  deleteNotification,
  getNotifications,
  markAllNotificationsAsRead
} from '@/services/notification.service'

export type Notification =
  Database['public']['Tables']['notifications']['Row']

export function useNotifications(userId?: string) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!userId) return

    try {
      setNotifications(await getNotifications(userId))
    } catch (error) {
      console.error('Erro ao buscar notificações:', error)
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    let cancelled = false
    if (!userId) return

    getNotifications(userId)
      .then(data => {
        if (!cancelled) setNotifications(data)
      })
      .catch(error => console.error('Erro ao buscar notificações:', error))
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  const markAllAsRead = useCallback(async () => {
    if (!userId || notifications.every(n => n.read)) return

    // Atualiza a tela na hora; o banco é atualizado em seguida
    setNotifications(current => current.map(n => ({ ...n, read: true })))

    try {
      await markAllNotificationsAsRead(userId)
    } catch (error) {
      console.error('Erro ao marcar notificações como lidas:', error)
    }
  }, [notifications, userId])

  const removeNotification = useCallback(
    async (notificationId: string) => {
      if (!userId) return

      const previous = notifications
      setNotifications(current => current.filter(n => n.id !== notificationId))

      try {
        await deleteNotification(userId, notificationId)
      } catch (error) {
        // Se falhar no banco, a notificação volta para a lista
        console.error('Erro ao apagar notificação:', error)
        setNotifications(previous)
      }
    },
    [notifications, userId]
  )

  return {
    notifications,
    unreadCount: notifications.filter(n => !n.read).length,
    isLoading: Boolean(userId) && isLoading,
    refresh,
    markAllAsRead,
    removeNotification
  }
}
