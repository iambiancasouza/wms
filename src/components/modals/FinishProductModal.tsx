'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Loader2, Sparkles, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getUsageDays, type FinishDetails } from '@/services/product.service'
import { formatShortDate } from '@/lib/profile'
import type { Product } from '@/types/db'

interface Props {
  product: Product
  isSaving: boolean
  onCloseAction: () => void
  onConfirmAction: (details: FinishDetails) => void
}

const REBUY_OPTIONS = [
  { value: true, label: 'Compraria de novo' },
  { value: false, label: 'Não compraria' }
]

const RATING_LABELS = ['', 'Não gostei', 'Mais ou menos', 'Bom', 'Muito bom', 'Amei']

export function FinishProductModal({
  product,
  isSaving,
  onCloseAction,
  onConfirmAction
}: Props) {
  const [rating, setRating] = useState<number | null>(null)
  const [wouldRebuy, setWouldRebuy] = useState<boolean | null>(null)
  const [review, setReview] = useState(product.review ?? '')

  const days = getUsageDays(product)
  const remaining = (product.quantity ?? 1) - 1

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseAction()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', handleKey)
    }
  }, [onCloseAction])

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 glass-overlay animate-in fade-in duration-300"
      onClick={onCloseAction}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="finish-product-title"
        className="relative w-full max-w-sm max-h-[calc(100dvh-32px)] overflow-y-auto rounded-[32px] bg-white shadow-2xl border border-white/60 ring-1 ring-black/5 animate-in zoom-in-95 duration-300"
        onClick={event => event.stopPropagation()}
      >
        <div className="relative px-6 pt-7 pb-5 flex flex-col items-center text-center bg-[radial-gradient(ellipse_at_top,rgba(142,197,160,0.28)_0%,rgba(240,245,237,0.6)_45%,#ffffff_100%)]">
          <div className="relative w-[76px] h-[76px] rounded-[24px] overflow-hidden flex items-center justify-center text-[#3a6b4d] bg-[linear-gradient(145deg,rgba(142,197,160,0.35),rgba(255,255,255,0.85))] ring-4 ring-white shadow-[0_12px_24px_-10px_rgba(31,61,45,0.45)]">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt=""
                fill
                sizes="76px"
                className="object-cover"
              />
            ) : (
              <Sparkles className="w-7 h-7" />
            )}
          </div>

          <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#5f8c73]">
            Chegou ao fim
          </p>
          <h3
            id="finish-product-title"
            className="mt-1 text-xl font-bold text-[#3a6b4d] font-poppins leading-tight line-clamp-2"
          >
            {product.name}
          </h3>
          {product.brand && (
            <p className="mt-0.5 text-xs text-gray-500">{product.brand}</p>
          )}

          {product.opened_at && days && (
            <p className="mt-3 inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-white/85 border border-[#3a6b4d]/10 text-[11px] font-medium text-[#3a6b4d]">
              Aberto em {formatShortDate(product.opened_at)}
              <span aria-hidden="true" className="w-1 h-1 rounded-full bg-[#3a6b4d]/30" />
              <span className="font-semibold">
                {days} {days === 1 ? 'dia' : 'dias'} de uso
              </span>
            </p>
          )}
        </div>

        <div className="px-6 pb-6 flex flex-col items-center text-center">
          <div
            role="radiogroup"
            aria-label="Como foi o produto?"
            className="flex justify-center"
          >
            {[1, 2, 3, 4, 5].map(value => {
              const isOn = rating !== null && value <= rating
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={RATING_LABELS[value]}
                  onClick={() =>
                    setRating(current => (current === value ? null : value))
                  }
                  className="w-11 h-11 flex items-center justify-center active:scale-90 transition-transform"
                >
                  <Star
                    className={cn(
                      'w-[30px] h-[30px] transition-all duration-200',
                      isOn
                        ? 'fill-[#ffc94d] text-[#ffac33] drop-shadow-[0_2px_4px_rgba(255,172,51,0.45)]'
                        : 'text-[#3a6b4d]/20'
                    )}
                    strokeWidth={1.4}
                  />
                </button>
              )
            })}
          </div>
          <p className="h-4 text-[11px] font-medium text-[#3a6b4d]/70">
            {rating ? RATING_LABELS[rating] : 'Como foi?'}
          </p>

          <div
            role="group"
            aria-label="Compraria de novo?"
            className="mt-4 w-full flex p-1 bg-gray-100/80 rounded-full border border-gray-200/50"
          >
            {REBUY_OPTIONS.map(option => {
              const isOn = wouldRebuy === option.value
              /* "Compraria de novo" aparece meio ativo só para mostrar que o seletor funciona (o valor continua vazio)*/
              const isHint = wouldRebuy === null && option.value
              return (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={isOn}
                  onClick={() =>
                    setWouldRebuy(current =>
                      current === option.value ? null : option.value
                    )
                  }
                  className={cn(
                    'flex-1 h-10 rounded-full text-xs font-bold transition-all duration-200',
                    isOn
                      ? 'bg-white text-[#3a6b4d] shadow-sm'
                      : isHint
                        ? 'bg-white/55 text-[#3a6b4d]/60'
                        : 'text-gray-500 hover:text-gray-700'
                  )}
                >
                  {option.label}
                </button>
              )
            })}
          </div>

          <label className="mt-3 w-full">
            <span className="sr-only">Anotação</span>
            <textarea
              value={review}
              onChange={event => setReview(event.target.value)}
              rows={2}
              placeholder="Uma anotação sobre ele (opcional)"
              className="w-full rounded-[20px] border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm focus:ring-2 focus:ring-[#3a6b4d] outline-none resize-none text-gray-700 placeholder:text-gray-400"
            />
          </label>

          {remaining > 0 && (
            <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
              Ainda tem {remaining} {remaining === 1 ? 'unidade' : 'unidades'}: a
              próxima vira o frasco novo.
            </p>
          )}

          <div className="mt-5 w-full flex gap-3">
            <Button
              variant="glass"
              onClick={onCloseAction}
              className="flex-1 h-11 text-xs"
            >
              Cancelar
            </Button>
            <Button
              variant="primary"
              disabled={isSaving}
              onClick={() => onConfirmAction({ rating, wouldRebuy, review })}
              className="flex-[1.4] h-11 text-xs"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Terminei'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
