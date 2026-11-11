'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useInstallPrompt } from '@/hooks/useInstallPrompt'
import { useOnboarding } from '@/providers/OnboardingProvider'
import { INSTALL_PROMPT_DELAY_MS } from '@/lib/pwa'
import { InstallMode } from '@/types/pwa'

interface InstallPromptContextData {
  isOpen: boolean
  installMode: InstallMode | null
  installApp: () => Promise<void>
  dismissInstallPrompt: () => void
}

const InstallPromptContext = createContext<InstallPromptContextData>(
  {} as InstallPromptContextData
)

export function InstallPromptProvider({ children }: { children: ReactNode }) {
  const { installMode, promptInstall } = useInstallPrompt()
  const { isOpen: isOnboardingOpen } = useOnboarding()
  const [hasDelayElapsed, setHasDelayElapsed] = useState(false)
  // Dispensa vale só para esta visita; ao abrir o link de novo, o modal volta
  const [isDismissed, setIsDismissed] = useState(false)

  useEffect(() => {
    const delayTimeout = setTimeout(
      () => setHasDelayElapsed(true),
      INSTALL_PROMPT_DELAY_MS
    )

    return () => clearTimeout(delayTimeout)
  }, [])

  // Espera o onboarding fechar para não empilhar modais
  const isOpen =
    hasDelayElapsed &&
    !isDismissed &&
    !isOnboardingOpen &&
    installMode !== null

  function dismissInstallPrompt() {
    setIsDismissed(true)
  }

  async function installApp() {
    try {
      await promptInstall()
    } catch (error) {
      console.error('Erro ao instalar o app:', error)
    } finally {
      setIsDismissed(true)
    }
  }

  return (
    <InstallPromptContext.Provider
      value={{ isOpen, installMode, installApp, dismissInstallPrompt }}
    >
      {children}
    </InstallPromptContext.Provider>
  )
}

export const useInstallPromptContext = () => useContext(InstallPromptContext)
