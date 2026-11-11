'use client'

import { useCallback, useState, useSyncExternalStore } from 'react'
import { isAndroidDevice, isIOSDevice, isStandaloneDisplay } from '@/lib/pwa'
import {
  BeforeInstallPromptEvent,
  InstallMode,
  InstallPromptOutcome
} from '@/types/pwa'

let deferredPrompt: BeforeInstallPromptEvent | null = null
let wasAppInstalled = false

const listeners = new Set<() => void>()

function emitChange() {
  listeners.forEach(listener => listener())
}

// O Chrome dispara o evento uma única vez por visita, às vezes antes do React
// hidratar, então os listeners são registrados assim que o módulo carrega
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', event => {
    // Impede o mini-infobar nativo para usarmos o nosso modal
    event.preventDefault()
    deferredPrompt = event
    emitChange()
  })

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    wasAppInstalled = true
    emitChange()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

const getDeferredPrompt = () => deferredPrompt
const getWasAppInstalled = () => wasAppInstalled
const getServerDeferredPrompt = () => null
const getServerWasAppInstalled = () => false

export function useInstallPrompt() {
  const currentPrompt = useSyncExternalStore(
    subscribe,
    getDeferredPrompt,
    getServerDeferredPrompt
  )
  const hasJustInstalled = useSyncExternalStore(
    subscribe,
    getWasAppInstalled,
    getServerWasAppInstalled
  )
  const [isStandalone] = useState(
    () => typeof window !== 'undefined' && isStandaloneDisplay()
  )
  const [isIOS] = useState(
    () => typeof window !== 'undefined' && isIOSDevice()
  )
  const [isAndroid] = useState(
    () => typeof window !== 'undefined' && isAndroidDevice()
  )

  const isInstalled = isStandalone || hasJustInstalled

  // Sem o evento do navegador, cai no passo a passo pelo menu
  let installMode: InstallMode | null = null

  if (!isInstalled) {
    if (currentPrompt) installMode = 'native'
    else if (isIOS) installMode = 'ios'
    else if (isAndroid) installMode = 'android'
  }

  const promptInstall =
    useCallback(async (): Promise<InstallPromptOutcome | null> => {
      if (!currentPrompt) return null

      await currentPrompt.prompt()
      const { outcome } = await currentPrompt.userChoice

      // O evento só pode ser usado uma vez
      deferredPrompt = null
      emitChange()

      return outcome
    }, [currentPrompt])

  return {
    installMode,
    promptInstall
  }
}
