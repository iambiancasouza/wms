'use client'

import { useState } from 'react'
import Image from 'next/image'
import { AlertCircle, Check, Sparkles, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ProductBox } from '@/lib/product-recognition'
import { DARK_GLASS_BUTTON, DARK_GLASS_PANEL } from './glass'

export type ReadingStep = 'reading' | 'searching'
export type ReadingFailure = 'unreadable' | 'limit' | 'error'

const STEPS: { id: ReadingStep | 'captured'; label: string }[] = [
  { id: 'captured', label: 'Foto capturada' },
  { id: 'reading', label: 'Lendo marca, nome e categoria' },
  { id: 'searching', label: 'Recortando a imagem' }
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

// Foto congelada enquanto a IA lê a embalagem, com o progresso num cartão de
// vidro. Se a leitura falhar, o mesmo cartão oferece tentar de novo ou
// preencher à mão (a foto continua como capa)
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
  const stepIndex = STEPS.findIndex(item => item.id === step)
  const isReading = !failure && step === 'reading'

  return (
    <div className="fixed inset-0 z-[110] overflow-hidden bg-[#151b16] text-white font-sans animate-in fade-in duration-300">
      <Image
        src={photoUrl}
        alt=""
        fill
        unoptimized
        onLoad={event =>
          setSize({
            width: event.currentTarget.naturalWidth,
            height: event.currentTarget.naturalHeight
          })
        }
        className="object-cover scale-110 blur-2xl opacity-50"
      />

      <div className="relative h-full flex flex-col pt-[max(18px,env(safe-area-inset-top))] pb-[max(28px,env(safe-area-inset-bottom))]">
        <header className="relative z-10 px-5 flex items-center justify-between">
          <button
            type="button"
            onClick={onCancelAction}
            aria-label="Cancelar e voltar à câmera"
            className={DARK_GLASS_BUTTON}
          >
            <X className="w-5 h-5" />
          </button>
          <h1 className="font-poppins text-base font-medium [text-shadow:0_1px_8px_rgba(0,0,0,0.35)]">
            Novo produto
          </h1>
          <span aria-hidden="true" className="w-11 h-11" />
        </header>

        <div className="flex-1 min-h-0 flex items-center justify-center px-8 py-6">
          {size && (
            <div className="relative max-h-full">
              <Image
                src={photoUrl}
                alt="Foto que você tirou"
                width={size.width}
                height={size.height}
                unoptimized
                className={cn(
                  'block w-auto h-auto max-w-full max-h-[calc(100dvh-380px)] rounded-[28px] shadow-[0_24px_50px_rgba(0,0,0,0.45)] transition-[filter] duration-500',
                  failure && 'blur-[3px] brightness-75'
                )}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-[28px] border border-white/30 overflow-hidden"
              >
                {isReading && (
                  <span className="absolute inset-x-4 h-0.5 rounded-full bg-[linear-gradient(90deg,rgba(184,224,196,0),#d4f0dc_30%,#d4f0dc_70%,rgba(184,224,196,0))] shadow-[0_0_16px_4px_rgba(142,197,160,0.7)] animate-scan-sweep" />
                )}
              </div>
              {box && !failure && (
                <span
                  aria-hidden="true"
                  className="absolute rounded-[22px] border-[1.5px] border-dashed border-white/85 shadow-[0_0_0_9999px_rgba(10,18,13,0.45)] animate-in fade-in zoom-in-95 duration-500"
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

        <section
          aria-live="polite"
          className={cn('relative z-10 mx-5 rounded-[32px] px-[22px] pt-[22px] pb-5 flex flex-col gap-4', DARK_GLASS_PANEL)}
        >
          {failure ? (
            <>
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 shrink-0 rounded-[14px] flex items-center justify-center bg-[#fff7e8]/90 text-[#8a5a12]">
                  <AlertCircle className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-poppins text-lg font-semibold leading-tight">
                    {FAILURES[failure].title}
                  </h2>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#dce9e0]">
                    {FAILURES[failure].body}
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                {failure !== 'limit' && (
                  <Button type="button" variant="primary" onClick={onRetryAction} className="w-full h-12">
                    Tirar outra foto
                  </Button>
                )}
                <Button
                  type="button"
                  variant={failure === 'limit' ? 'primary' : 'clear'}
                  onClick={onManualAction}
                  className={cn('w-full h-12', failure !== 'limit' && 'text-white border-white/50')}
                >
                  Preencher à mão
                </Button>
                <p className="text-center text-xs text-[#dce9e0]">Sua foto continua como capa.</p>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 shrink-0 rounded-[14px] flex items-center justify-center text-[#e3f3e8] border border-white/35 bg-[linear-gradient(160deg,rgba(255,255,255,0.2),rgba(255,255,255,0.05))] backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)]">
                  <Sparkles className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-poppins text-lg font-semibold leading-tight">
                    {step === 'reading' ? 'Lendo a embalagem…' : 'Quase lá…'}
                  </h2>
                  <p className="text-[13px] text-[#dce9e0]">
                    Leva uns segundos. Você confere tudo depois.
                  </p>
                </div>
              </div>
              <span aria-hidden="true" className="h-px bg-white/20" />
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
                          done && 'bg-white shadow-[0_2px_8px_rgba(0,0,0,0.2)]',
                          active &&
                            'border-[2.5px] border-white/30 border-t-white animate-spin shadow-[0_0_12px_rgba(184,224,196,0.6)]',
                          !done && !active && 'border-[1.5px] border-white/35'
                        )}
                      >
                        {done && <Check className="w-3 h-3 text-[#2f5a40]" strokeWidth={3.5} />}
                      </span>
                      <span
                        className={cn(
                          active ? 'font-semibold text-white' : done ? 'text-[#e9f2ec]' : 'text-[#c4d4c9]'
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
        </section>
      </div>
    </div>
  )
}
