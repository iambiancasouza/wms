'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  getCurrentPushSubscription,
  isIOSDevice,
  isPushSupported,
  isStandaloneDisplay,
  registerServiceWorker,
  urlBase64ToUint8Array
} from '@/lib/pwa'
import {
  deletePushSubscription,
  savePushSubscription
} from '@/services/push.service'

// needs-install: iPhone só recebe push com o app instalado na tela inicial
export type PushStatus =
  | 'checking'
  | 'unsupported'
  | 'needs-install'
  | 'denied'
  | 'disabled'
  | 'enabled'

async function resolvePushStatus(userId?: string): Promise<PushStatus> {
  if (!isPushSupported()) {
    return isIOSDevice() && !isStandaloneDisplay()
      ? 'needs-install'
      : 'unsupported'
  }

  if (Notification.permission === 'denied') return 'denied'

  const subscription = await getCurrentPushSubscription()
  if (!subscription) return 'disabled'

  // Mantém o banco em dia com a inscrição que o aparelho já tem
  if (userId) {
    savePushSubscription(userId, subscription).catch(error =>
      console.error('Erro ao sincronizar inscrição de push:', error)
    )
  }

  return 'enabled'
}

export function usePushNotifications(userId?: string) {
  const [status, setStatus] = useState<PushStatus>('checking')
  const [isBusy, setIsBusy] = useState(false)

  useEffect(() => {
    let cancelled = false

    resolvePushStatus(userId).then(nextStatus => {
      if (!cancelled) setStatus(nextStatus)
    })

    return () => {
      cancelled = true
    }
  }, [userId])

  const enable = useCallback(async () => {
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
    if (!userId || !publicKey) return false

    setIsBusy(true)

    try {
      const registration = await registerServiceWorker()
      const permission = await Notification.requestPermission()

      if (permission !== 'granted') {
        setStatus(permission === 'denied' ? 'denied' : 'disabled')
        return false
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
      })

      await savePushSubscription(userId, subscription)
      setStatus('enabled')
      return true
    } finally {
      setIsBusy(false)
    }
  }, [userId])

  const disable = useCallback(async () => {
    setIsBusy(true)

    try {
      const subscription = await getCurrentPushSubscription()

      if (subscription) {
        await deletePushSubscription(subscription.endpoint)
        await subscription.unsubscribe()
      }

      setStatus('disabled')
    } finally {
      setIsBusy(false)
    }
  }, [])

  return { status, isBusy, enable, disable }
}
