'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Smartphone } from 'lucide-react'
import { FallingLeaves } from '@/components/layout/fallingLeaves'
import { FRAME_ROUTE_MESSAGE, type FrameRouteMessage } from '@/lib/frame'
import { SITE_URL } from '@/lib/site'

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '')

// Telas grandes: painel com o logo e o QR code à esquerda e o app, em largura
// de celular, à direita. O app roda numa moldura (iframe) da mesma página.
export function DesktopShell() {
  // A moldura abre na mesma rota que a pessoa acessou
  const [frameSrc] = useState(
    () => `${window.location.pathname}${window.location.search}`
  )
  const [hasQrCode, setHasQrCode] = useState(true)

  // A barra de endereço acompanha a navegação dentro da moldura, para que
  // recarregar ou copiar o link mantenha a página atual
  useEffect(() => {
    function handleMessage(event: MessageEvent<FrameRouteMessage>) {
      if (event.origin !== window.location.origin) return
      if (event.data?.type !== FRAME_ROUTE_MESSAGE) return

      const current = `${window.location.pathname}${window.location.search}`
      if (event.data.path !== current) {
        window.history.replaceState(null, '', event.data.path)
      }
      if (event.data.title) document.title = event.data.title
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#f0f5ed]">
      <div className="absolute inset-0 pointer-events-none">
        <FallingLeaves />
      </div>

      <div className="relative h-full flex items-center justify-center gap-24 px-10">
        <aside className="w-[420px] shrink-0 flex flex-col gap-6">
          <Image
            src="/wms_logo_hd.png"
            alt="WMS · Where's my skincare"
            width={1311}
            height={834}
            priority
            className="h-[168px] w-auto self-start"
          />

          <p className="text-lg text-gray-500">
            O seu auto cuidado em um só lugar
          </p>

          <div className="flex items-center gap-5 rounded-[28px] border-2 border-white/70 bg-[radial-gradient(ellipse_at_center,rgba(142,197,160,0.12)_0%,rgba(255,255,255,0.72)_70%)] backdrop-blur-lg shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_8px_24px_rgba(58,107,77,0.07)] p-[18px]">
            {hasQrCode && (
              <div className="w-[168px] h-[168px] shrink-0 rounded-[18px] bg-white p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/qr-app.svg"
                  alt={`QR code para abrir ${SITE_HOST} no celular`}
                  className="w-full h-full"
                  onError={() => setHasQrCode(false)}
                />
              </div>
            )}
            <div className="flex flex-col gap-2">
              <span className="w-[38px] h-[38px] rounded-full bg-[#5f8c73]/15 text-[#5f8c73] flex items-center justify-center">
                <Smartphone className="w-[19px] h-[19px]" />
              </span>
              <span className="font-poppins text-[17px] font-medium leading-tight text-[#3a6b4d]">
                Melhor no celular
              </span>
              <span className="text-[13px] leading-relaxed text-gray-600">
                {hasQrCode
                  ? 'Aponte a câmera para abrir e instalar o app na tela inicial.'
                  : 'Abra no celular para instalar o app na tela inicial.'}
              </span>
            </div>
          </div>

          <span className="text-xs text-gray-500">
            Ou acesse{' '}
            <a
              href={SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#3a6b4d] underline decoration-[#8ec5a0] decoration-2 underline-offset-4 hover:text-[#2f5a40] hover:decoration-[#5f8c73] transition-colors"
            >
              {SITE_HOST}
            </a>{' '}
            no navegador do celular.
          </span>
        </aside>

        <div className="relative w-[430px] h-[min(860px,calc(100dvh-64px))] shrink-0 overflow-hidden rounded-[40px] border border-white/90 bg-[#f0f5ed] shadow-[0_0_0_8px_rgba(255,255,255,0.35),0_30px_80px_rgba(58,107,77,0.18)]">
          {/* camera: o scanner de produtos roda dentro da moldura */}
          <iframe
            src={frameSrc}
            title="Where's my skincare"
            className="w-full h-full border-0"
            allow="clipboard-write; camera"
          />
        </div>
      </div>
    </div>
  )
}
