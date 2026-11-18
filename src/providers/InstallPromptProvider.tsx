'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { useInstallPrompt } from '@/hooks/useInstallPrompt'
import { useOnboarding } from '@/providers/OnboardingProvider'
import {
  INSTALL_PROMPT_DELAY_MS,
  INSTALL_PROMPT_QUICK_DELAY_MS,
  INSTALL_QUERY_PARAM
} from '@/lib/pwa'
import { InstallMode } from '@/types/pwa'

interface InstallPromptContextData {
  isOpen: boolean
  installMode: InstallMode | null
  installApp: () => Promise<void>
  dismissInstallPrompt: () => void
}

// Páginas de formulário, onde o modal de instalação interromperia o cadastro
const FORM_PAGE_PREFIXES = ['/auth', '/collection/newProduct', '/collection/newProcedure']

function isFormPage(pathname: string) {
  return FORM_PAGE_PREFIXES.some(prefix => pathname.startsWith(prefix))
}

function isEditableElement(element: Element | null) {
  if (!element) return false
  if (element instanceof HTMLElement && element.isContentEditable) return true
  return ['INPUT', 'SELECT', 'TEXTAREA'].includes(element.tagName)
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
  const [isTyping, setIsTyping] = useState(false)
  const [hasShown, setHasShown] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const cameFromQrCode = new URLSearchParams(window.location.search).has(
      INSTALL_QUERY_PARAM
    )
    const delayTimeout = setTimeout(
      () => setHasDelayElapsed(true),
      cameFromQrCode ? INSTALL_PROMPT_QUICK_DELAY_MS : INSTALL_PROMPT_DELAY_MS
    )

    return () => clearTimeout(delayTimeout)
  }, [])

  // Campo de texto ou seleção em uso: não interrompe quem está digitando
  useEffect(() => {
    const updateTyping = () => setIsTyping(isEditableElement(document.activeElement))
    document.addEventListener('focusin', updateTyping)
    document.addEventListener('focusout', updateTyping)
    return () => {
      document.removeEventListener('focusin', updateTyping)
      document.removeEventListener('focusout', updateTyping)
    }
  }, [])

  // Espera o onboarding fechar para não empilhar modais e só aparece num
  // momento tranquilo: fora de formulários e sem campo em uso
  const isCalmMoment = !isFormPage(pathname) && !isTyping
  const canShow =
    hasDelayElapsed &&
    !isDismissed &&
    !isOnboardingOpen &&
    installMode !== null &&
    isCalmMoment

  // Depois de aberto, fica aberto mesmo se a pessoa mudar de página
  useEffect(() => {
    if (canShow) setHasShown(true)
  }, [canShow])

  const isOpen = !isDismissed && (canShow || hasShown)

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
