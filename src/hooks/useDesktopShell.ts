'use client'

import { useSyncExternalStore } from 'react'
import { DESKTOP_SHELL_QUERY, isInsideAppFrame } from '@/lib/frame'

function subscribe(callback: () => void) {
  const media = window.matchMedia(DESKTOP_SHELL_QUERY)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

// true quando a tela é grande e esta é a janela principal (não a moldura):
// nesse caso mostramos o painel com o app em largura de celular
export function useDesktopShell() {
  return useSyncExternalStore(
    subscribe,
    () =>
      window.matchMedia(DESKTOP_SHELL_QUERY).matches && !isInsideAppFrame(),
    () => false
  )
}
