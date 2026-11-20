import Image from 'next/image'
import { RotateCcw, Sparkles, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GLASS_SURFACE } from '@/components/profile/glass'
import type { FinishedProduct } from '@/types/db'

interface Props {
  item: FinishedProduct
  onRebuyAction: (item: FinishedProduct) => void
}

export function FinishedProductCard({ item, onRebuyAction }: Props) {
  const details = [
    item.brand,
    item.duration_days
      ? `durou ${item.duration_days} ${item.duration_days === 1 ? 'dia' : 'dias'}`
      : null
  ].filter(Boolean)

  return (
    <article
      className={cn(
        'relative w-full flex items-center gap-3.5 rounded-[24px] p-3 pr-3.5',
        GLASS_SURFACE,
        'bg-[radial-gradient(ellipse_at_center,rgba(142,197,160,0.1)_0%,rgba(255,255,255,0.9)_70%)]'
      )}
    >
      <div className="relative shrink-0 w-[52px] h-[52px] rounded-[18px] overflow-hidden flex items-center justify-center text-[#3a6b4d] bg-[linear-gradient(145deg,rgba(142,197,160,0.32),rgba(255,255,255,0.75))] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_10px_rgba(58,107,77,0.08)]">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt=""
            fill
            sizes="52px"
            className="object-cover"
          />
        ) : (
          <Sparkles className="w-[22px] h-[22px]" />
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <h3 className="font-poppins text-[15px] font-semibold leading-tight text-[#2f5a40] truncate">
          {item.name}
        </h3>
        {details.length > 0 && (
          <p className="text-xs text-[#3a6b4d]/65 truncate">
            {details.join(' · ')}
          </p>
        )}
        {(item.rating || item.would_rebuy !== null) && (
          <div className="flex items-center gap-2 min-w-0">
            {item.rating && (
              <span
                className="flex shrink-0"
                aria-label={`Nota ${item.rating} de 5`}
              >
                {[1, 2, 3, 4, 5].map(value => (
                  <Star
                    key={value}
                    aria-hidden="true"
                    className={cn(
                      'w-3 h-3',
                      value <= (item.rating ?? 0)
                        ? 'fill-[#ffac33] text-[#e8962a]'
                        : 'text-[#3a6b4d]/25'
                    )}
                  />
                ))}
              </span>
            )}
            {item.would_rebuy !== null && (
              <span className="text-[11px] font-medium text-[#3a6b4d]/80 truncate">
                {item.would_rebuy ? 'Compraria' : 'Não compraria'}
              </span>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => onRebuyAction(item)}
        aria-label={`Adicionar ${item.name} de novo à coleção`}
        className="shrink-0 h-9 px-3 rounded-full flex items-center gap-1.5 text-xs font-semibold text-[#3a6b4d] bg-white/80 border border-[#3a6b4d]/15 active:scale-95 transition-transform"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        De novo
      </button>
    </article>
  )
}
