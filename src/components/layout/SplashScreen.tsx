'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { SPLASH_SEEN_KEY } from '@/lib/splash'

// Tempo total da animação (entrada, pausa e saída) definido em globals.css
const SPLASH_DURATION_MS = 4500

// Aparece uma vez por sessão, ao abrir o app. O script no <head> marca o <html>
// quando ela já foi vista, e o CSS a esconde antes da primeira pintura
export function SplashScreen() {
  const [isDone, setIsDone] = useState(false)

  useEffect(() => {
    // Já vista: o CSS mantém escondida, não há o que animar
    if (document.documentElement.dataset.splashSeen) return

    try {
      sessionStorage.setItem(SPLASH_SEEN_KEY, '1')
    } catch {}

    const timeout = setTimeout(() => setIsDone(true), SPLASH_DURATION_MS)
    return () => clearTimeout(timeout)
  }, [])

  if (isDone) return null

  return (
    <div aria-hidden="true" className="splash-screen">
      <span className="splash-glow" />
      <span className="splash-ring" />
      <div className="splash-logo-wrap">
        <Image
          src="/wms_logo_hd.webp"
          alt=""
          width={840}
          height={534}
          priority
          className="splash-logo"
        />
        <span className="splash-shadow" />
      </div>
    </div>
  )
}
