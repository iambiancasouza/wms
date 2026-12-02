'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import { BottomNavbar } from '@/components/layout/BottomNavbar'
import { GlobalProviders } from '@/providers'
import { useOnboarding } from '@/providers/OnboardingProvider'
import { useAuth } from '@/providers/UserAuthProvider'
import { useInstallPromptContext } from '@/providers/InstallPromptProvider'
import OnboardingModal from '@/components/modals/OnboardingModal'
import InstallAppModal from '@/components/modals/InstallAppModal'
import { DesktopShell } from '@/components/layout/DesktopShell'
import { RotateDeviceNotice } from '@/components/layout/RotateDeviceNotice'
import { SplashScreen } from '@/components/layout/SplashScreen'
import { useDesktopShell } from '@/hooks/useDesktopShell'
import { FRAME_ROUTE_MESSAGE, isInsideAppFrame } from '@/lib/frame'

const PAGES_WITH_OWN_LEAVES = [
  '/profile',
  '/favorites',
  '/profile/finished',
  '/auth/login',
  '/auth/sign-up',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/collection/newProduct',
  '/collection/newProcedure',
  '/collection/scan'
]

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const showLayoutLeaves =
    !isHome && !PAGES_WITH_OWN_LEAVES.includes(pathname)
  const { isOpen, openOnboarding, closeOnboarding } = useOnboarding()
  const { profile, isLoggedIn, isLoading } = useAuth()
  const {
    isOpen: isInstallPromptOpen,
    installMode,
    installApp,
    dismissInstallPrompt
  } = useInstallPromptContext()
  const hasShownOnboarding = useRef(false)

  /* Dentro da moldura da versão de tela grande: avisa a janela de fora sobre a rota atual, para a barra de endereço acompanhar a navegação */
  useEffect(() => {
    if (!isInsideAppFrame()) return
    window.parent.postMessage(
      {
        type: FRAME_ROUTE_MESSAGE,
        path: `${window.location.pathname}${window.location.search}`,
        title: document.title
      },
      window.location.origin
    )
  }, [pathname])

  // Registra o service worker para todos (não só quem ativa as notificações):
  // é ele que guarda os arquivos do app e mostra a tela offline. Em
  // desenvolvimento fica de fora para não guardar código que ainda muda
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    if (!('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js').catch(error => {
      console.error('Erro ao registrar o service worker:', error)
    })
  }, [])

  useEffect(() => {
    if (
      !isLoading &&
      isLoggedIn &&
      profile &&
      profile.onboarding_completed !== true &&
      !hasShownOnboarding.current
    ) {
      const onboardingTimeout = setTimeout(() => {
        openOnboarding()
        hasShownOnboarding.current = true
      }, 10000)

      return () => clearTimeout(onboardingTimeout)
    }
  }, [profile, isLoading, isLoggedIn, openOnboarding])

  return (
    <div className="app-root relative min-h-[100dvh] w-full pb-28 overflow-x-hidden flex flex-col">
      {!pathname.startsWith('/auth') && <div aria-hidden="true" className="pt-3" />}

      <main className="relative flex-1 w-full">
        {showLayoutLeaves && <StaticLeaves fadeTop />}
        {children}
      </main>

      <OnboardingModal isOpen={isOpen} onCloseAction={closeOnboarding} />
      <InstallAppModal
        isOpen={isInstallPromptOpen}
        installMode={installMode}
        onInstallAction={installApp}
        onCloseAction={dismissInstallPrompt}
      />
      <BottomNavbar />
      <RotateDeviceNotice />
      <SplashScreen />
    </div>
  )
}

export default function ClientLayout({
  children
}: {
  children: React.ReactNode
}) {
  const isDesktopShell = useDesktopShell()
  if (isDesktopShell) return <DesktopShell />

  return (
    <GlobalProviders>
      <LayoutContent>{children}</LayoutContent>
    </GlobalProviders>
  )
}
