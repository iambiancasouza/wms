'use client'

import { AuthProvider } from '@/providers/UserAuthProvider'
import { OnboardingProvider } from '@/providers/OnboardingProvider'
import { InstallPromptProvider } from '@/providers/InstallPromptProvider'
import { ToasterProvider } from '@/providers/ToasterProvider'

interface GlobalProvidersProps {
  children: React.ReactNode
}

export function GlobalProviders({ children }: GlobalProvidersProps) {
  return (
    <AuthProvider>
      <OnboardingProvider>
        <InstallPromptProvider>
          {children}
          <ToasterProvider />
        </InstallPromptProvider>
      </OnboardingProvider>
    </AuthProvider>
  )
}
