'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { AlertCircle, Check, Sparkles, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import type { ProductBox } from '@/lib/product-recognition'
import {
  CLOSE_GLASS_BUTTON,
  WHITE_GLASS_BUTTON,
  WHITE_GLASS_ICON,
  WHITE_SHEET
} from './glass'

export type ReadingStep = 'reading' | 'searching'
export type ReadingFailure = 'unreadable' | 'limit' | 'error'

const STEPS: { id: ReadingStep | 'captured'; label: string }[] = [
  { id: 'captured', label: 'Foto capturada' },
  { id: 'reading', label: 'Lendo marca, nome e categoria' },
  { id: 'searching', label: 'Procurando a foto do produto' }
]

const FAILURES: Record<ReadingFailure, { title: string; body: string }> = {
  unreadable: {
    title: 'Não deu para ler o rótulo',
    body: 'A foto saiu tremida, com reflexo ou sem o rótulo. Tente de novo com a frente da embalagem bem iluminada, ou preencha os dados à mão.'
  },
  limit: {
    title: 'Leitura automática indisponível agora',
    body: 'O limite de leituras foi atingido. Preencha os dados à mão ou tente de novo em alguns minutos.'
  },
  error: {
    title: 'Não foi possível ler a foto',
    body: 'Confira a internet e tente de novo, ou preencha os dados à mão.'
  }
}

interface Props {
  photoUrl: string
  box: ProductBox | null
  step: ReadingStep
  failure: ReadingFailure | null
  onCancelAction: () => void
  onRetryAction: () => void
  onManualAction: () => void
}

// Foto congelada enquanto a IA lê a embalagem, com o progresso numa folha de
// vidro branco, no mesmo formato da tela de resultado. Se a leitura falhar, a
// mesma folha oferece tentar de novo ou preencher à mão
export function ReadingScreen({
  photoUrl,
  box,
  step,
  failure,
  onCancelAction,
  onRetryAction,
  onManualAction
}: Props) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  // Tamanho real da foto, para o quadro ter a proporção dela
  useEffect(() => {
    const image = new window.Image()
    image.onload = () => setSize({ width: image.naturalWidth, height: image.naturalHeight })
    image.src = photoUrl
  }, [photoUrl])

  const stepIndex = STEPS.findIndex(item => item.id === step)
  const isReading = !failure && step === 'reading'

  return (
    <div className="fixed inset-0 z-[110] flex flex-col overflow-hidden bg-[#f0f5ed] text-[#3d5446] font-sans animate-in fade-in duration-300">
      {/* Fundo do app atrás de uma camada branca, como na câmera */}
      <StaticLeaves />
      <div aria-hidden="true" className="absolute inset-0 bg-[#fbfcfa]/85" />

      <div className="relative flex-1 min-h-0">

        <div className="relative h-full max-w-md mx-auto flex flex-col px-4 pt-[max(18px,env(safe-area-inset-top))] pb-12">
          <header className="flex items-center px-1">
            <button
              type="button"
              onClick={onCancelAction}
              aria-label="Cancelar e voltar à câmera"
              className={CLOSE_GLASS_BUTTON}
            >
              <X className="w-5 h-5" />
            </button>
            <h1 className="sr-only">Lendo a foto</h1>
          </header>

          <div className="flex-1 min-h-0 flex items-center justify-center px-4 pt-4">
            {size && (
              <div className="relative max-h-full rounded-[32px] outline outline-1 outline-white/60 outline-offset-[6px]">
                <Image
                  src={photoUrl}
                  alt="Foto que você tirou"
                  width={size.width}
                  height={size.height}
                  unoptimized
                  className={cn(
                    'block w-auto h-auto max-w-full max-h-[calc(100dvh-400px)] rounded-[32px] shadow-[0_12px_40px_rgba(0,0,0,0.08)] transition-[filter] duration-500',
                    failure && 'blur-[3px] opacity-70'
                  )}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[32px] border-2 border-white/80 overflow-hidden"
                >
                  {isReading && (
                    <span className="absolute inset-x-4 h-0.5 rounded-full bg-[linear-gradient(90deg,rgba(142,197,160,0),#8ec5a0_25%,#d4f0dc_50%,#8ec5a0_75%,rgba(142,197,160,0))] shadow-[0_0_16px_4px_rgba(142,197,160,0.6)] animate-scan-sweep" />
                  )}
                </div>
                {box && !failure && (
                  <span
                    aria-hidden="true"
                    className="absolute rounded-[22px] border-2 border-white/90 shadow-[0_0_0_6px_rgba(255,255,255,0.25),0_0_34px_6px_rgba(255,255,255,0.45)] animate-in fade-in zoom-in-95 duration-500"
                    style={{
                      top: `${box.top * 100}%`,
                      left: `${box.left * 100}%`,
                      width: `${(box.right - box.left) * 100}%`,
                      height: `${(box.bottom - box.top) * 100}%`
                    }}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <section
        aria-live="polite"
        // Fundo da leitura é quase branco: borda branca mais grossa e sombra mais marcada separam a folha
        className={cn(
          WHITE_SHEET,
          'border-x-[2.5px] border-t-[2.5px] border-white bg-white/20 bg-[linear-gradient(160deg,rgba(255,255,255,0.6),rgba(255,255,255,0.15)_55%,rgba(255,255,255,0.35))] backdrop-blur-xl shadow-[inset_0_1px_1px_#ffffff,inset_0_0_24px_rgba(255,255,255,0.35),0_-10px_30px_rgba(31,42,34,0.12)]'
        )}
      >
        <div className="max-w-md mx-auto px-[22px] pt-[22px] pb-[max(30px,env(safe-area-inset-bottom))] flex flex-col gap-4">
          {failure ? (
            <>
              <div className="flex items-start gap-3.5">
                <span className={cn(WHITE_GLASS_ICON, 'w-12 h-12 text-[#a06a1c]')}>
                  <AlertCircle className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-poppins text-lg font-semibold leading-tight">
                    {FAILURES[failure].title}
                  </h2>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#5b6f62]">
                    {FAILURES[failure].body}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={failure === 'limit' ? onManualAction : onRetryAction}
                className={cn(WHITE_GLASS_BUTTON, 'w-full h-[54px]')}
              >
                {failure === 'limit' ? 'Preencher à mão' : 'Tirar outra foto'}
              </button>
              {failure !== 'limit' && (
                <p className="text-center text-[13px] text-[#5b6f62]">
                  Prefere digitar?{' '}
                  <button
                    type="button"
                    onClick={onManualAction}
                    className="font-semibold text-[#3a6b4d] underline underline-offset-2"
                  >
                    Preencher à mão
                  </button>
                </p>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center gap-3.5">
                <span className={cn(WHITE_GLASS_ICON, 'w-12 h-12')}>
                  <Sparkles className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-poppins text-lg font-semibold leading-tight">
                    {step === 'reading' ? 'Lendo a embalagem…' : 'Quase lá…'}
                  </h2>
                  <p className="text-[13px] text-[#5b6f62]">
                    Leva uns segundos. Você confere tudo depois.
                  </p>
                </div>
              </div>
              <span aria-hidden="true" className="h-px bg-white/90" />
              <ul className="flex flex-col gap-3">
                {STEPS.map((item, index) => {
                  const done = index < stepIndex
                  const active = index === stepIndex
                  return (
                    <li key={item.id} className="flex items-center gap-3 min-h-6 text-sm">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'w-[22px] h-[22px] shrink-0 rounded-full flex items-center justify-center',
                          done && 'bg-[#5f8c73] shadow-[0_2px_8px_rgba(47,90,64,0.2)]',
                          active && 'border-[2.5px] border-white border-t-[#3a6b4d] animate-spin',
                          !done && !active && 'border-[1.5px] border-dashed border-[#a3b5aa]'
                        )}
                      >
                        {done && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
                      </span>
                      <span
                        className={cn(
                          active ? 'font-semibold text-[#3a6b4d]' : done ? 'text-[#3d5446]' : 'text-[#5b6f62]'
                        )}
                      >
                        {item.label}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
