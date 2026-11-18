export const INSTALL_PROMPT_DELAY_MS = 60 * 1000

// Link com ?instalar=1 (usado no QR code da versão de tela grande): quem chega
// por ele já quer usar no celular, então o convite aparece quase na hora
export const INSTALL_QUERY_PARAM = 'instalar'
export const INSTALL_PROMPT_QUICK_DELAY_MS = 1500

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

export function isPushSupported() {
  return (
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  )
}

export async function registerServiceWorker() {
  await navigator.serviceWorker.register('/sw.js')
  return navigator.serviceWorker.ready
}

export async function getCurrentPushSubscription() {
  if (!isPushSupported()) return null

  const registration = await navigator.serviceWorker.getRegistration('/')
  return registration ? registration.pushManager.getSubscription() : null
}

// A chave VAPID pública vem em base64 url-safe; o navegador espera bytes
export function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = window.atob(base64)

  return Uint8Array.from(raw, char => char.charCodeAt(0))
}
