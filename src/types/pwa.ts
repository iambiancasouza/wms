export type InstallPromptOutcome = 'accepted' | 'dismissed'

// native: diálogo do navegador | ios/android: passo a passo pelo menu
export type InstallMode = 'native' | 'ios' | 'android'

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: InstallPromptOutcome; platform: string }>
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent
  }

  interface Navigator {
    standalone?: boolean
  }
}
