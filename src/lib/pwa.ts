export const INSTALL_PROMPT_DELAY_MS = 60 * 1000

export function isStandaloneDisplay() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

export function isAndroidDevice() {
  return /android/i.test(window.navigator.userAgent)
}

export function isIOSDevice() {
  const { userAgent, platform, maxTouchPoints } = window.navigator

  // iPadOS se identifica como Mac, então diferencia pelo touch
  return (
    /iphone|ipad|ipod/i.test(userAgent) ||
    (platform === 'MacIntel' && maxTouchPoints > 1)
  )
}
