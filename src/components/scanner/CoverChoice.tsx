'use client'

import { useState } from 'react'
import Image from 'next/image'
import { AlertCircle, Check, ChevronLeft, ImageOff, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GLASS_SURFACE } from '@/components/profile/glass'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import { cn } from '@/lib/utils'
import type { RecognizedProduct } from '@/lib/product-recognition'
import { GREEN_ORB } from './glass'

type Choice = 'own' | 'web'

interface Props {
  product: RecognizedProduct
  ownPhoto: File
  // null: a busca não achou foto na internet
  webPhoto: File | null
  onBackAction: () => void
  onConfirmAction: (photo: File) => void
}

function useObjectUrl(file: File | null) {
  const [url] = useState(() => (file ? URL.createObjectURL(file) : null))
  return url
}

// Antes do formulário: a IA já leu o produto. A pessoa confere o recorte da
// foto dela e, se a busca achou uma foto na internet, escolhe qual vai ser a
// capa (a dela vem marcada)
export function CoverChoice({
  product,
  ownPhoto,
  webPhoto,
  onBackAction,
  onConfirmAction
}: Props) {
  const [choice, setChoice] = useState<Choice>('own')
  const ownUrl = useObjectUrl(ownPhoto)
  const webUrl = useObjectUrl(webPhoto)

  const options: { id: Choice; title: string; caption: string; url: string | null }[] = [
    { id: 'own', title: 'Sua foto', caption: 'Recortada da embalagem', url: ownUrl },
    {
      id: 'web',
      title: 'Foto da internet',
      caption: webUrl ? 'Encontrada na internet' : 'Não encontrada desta vez',
      url: webUrl
    }
  ]

  return (
    <div className="fixed inset-0 z-[110] overflow-y-auto bg-[#f0f5ed] text-[#1f2a22] font-sans animate-in fade-in duration-300">
      <StaticLeaves fadeTop />

      <div className="relative z-10 min-h-full max-w-lg mx-auto px-4 pt-[calc(env(safe-area-inset-top)+24px)] pb-[max(28px,env(safe-area-inset-bottom))] flex flex-col gap-5">
        <header className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackAction}
            aria-label="Voltar e tirar outra foto"
            className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center text-[#3a6b4d] hover:bg-white/50"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold text-[#3a6b4d]">Escolha a capa</h1>
        </header>

        <div className="rounded-[20px] px-4 py-3 border border-white/80 bg-[linear-gradient(150deg,rgba(255,255,255,0.7),rgba(255,255,255,0.45))] backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_16px_rgba(58,107,77,0.06)]">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5a9e74]">
            <Sparkles className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
            Produto encontrado
          </p>
          <p className="mt-0.5 text-[15px] font-medium leading-snug text-[#2f5a40] line-clamp-2">
            {product.name}
          </p>
          {product.brand && (
            <p className="text-xs text-[#4f6b5a]/80 truncate">{product.brand}</p>
          )}
        </div>

        <p className="px-1 text-sm leading-relaxed text-[#4f6b5a]">
          {webPhoto
            ? 'Também achamos uma foto do produto na internet. Qual vai ser a capa?'
            : 'Não achamos uma foto desse produto na internet. A capa vai ser a sua foto.'}
        </p>

        <div role="radiogroup" aria-label="Foto de capa" className="grid grid-cols-2 gap-3.5">
          {options.map(option => {
            const selected = choice === option.id
            const available = Boolean(option.url)
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={!available}
                onClick={() => setChoice(option.id)}
                className={cn(
                  'relative flex flex-col gap-3 p-2.5 pb-4 rounded-[28px] text-left transition-all duration-300',
                  GLASS_SURFACE,
                  selected &&
                    'border-[#8ec5a0] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_0_0_3px_rgba(142,197,160,0.35),0_18px_36px_-12px_rgba(58,107,77,0.45)] -translate-y-0.5',
                  !available && 'opacity-70 cursor-default'
                )}
              >
                <span className="relative w-full aspect-square rounded-[20px] overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#ffffff_0%,#f3f8f1_60%,#e6efe6_100%)] shadow-[inset_0_0_0_1px_rgba(142,197,160,0.25),inset_0_-10px_24px_rgba(142,197,160,0.12)] flex items-center justify-center">
                  {option.url ? (
                    <Image
                      src={option.url}
                      alt={option.title}
                      fill
                      unoptimized
                      // O fundo branco do recorte some no degradê do cartão
                      className="object-contain p-1.5 mix-blend-multiply"
                    />
                  ) : (
                    <ImageOff className="w-8 h-8 text-[#9dc4aa]" aria-hidden="true" />
                  )}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300',
                      selected
                        ? cn(GREEN_ORB, 'text-white')
                        : 'bg-white/70 border-2 border-white backdrop-blur-md shadow-[0_2px_8px_rgba(58,107,77,0.15)]'
                    )}
                  >
                    {selected && <Check className="w-4 h-4" strokeWidth={3} />}
                  </span>
                </span>
                <span className="px-1.5">
                  <span className="block font-poppins text-[15px] font-semibold text-[#2f5a40]">
                    {option.title}
                  </span>
                  <span className="block mt-0.5 text-xs leading-snug text-[#4f6b5a]">
                    {option.caption}
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        {webPhoto && (
          <div className="flex gap-3 items-start p-3 rounded-2xl bg-[#fff7e8]/90 border border-[#f1dfb8]">
            <AlertCircle
              className="w-[18px] h-[18px] shrink-0 mt-px text-[#8a5a12]"
              aria-hidden="true"
            />
            <p className="text-[13px] leading-relaxed text-[#6b4610]">
              A foto da internet pode ser de outra versão (tamanho ou embalagem antiga). Confira se
              é igual ao seu.
            </p>
          </div>
        )}

        <div className="mt-auto pt-2">
          <Button
            type="button"
            variant="primary"
            onClick={() =>
              onConfirmAction(choice === 'web' && webPhoto ? webPhoto : ownPhoto)
            }
            className="w-full h-12"
          >
            Continuar
          </Button>
        </div>
      </div>
    </div>
  )
}
