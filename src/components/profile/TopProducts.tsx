'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { Repeat, Sparkles } from 'lucide-react'
import { GLASS_SURFACE } from '@/components/profile/glass'
import type { TopProduct } from '@/types/profile'

interface Props {
  products: TopProduct[]
  isLoading: boolean
}

const GLASS_BADGE =
  'rounded-full border border-white/60 bg-white/30 backdrop-blur-md text-[#2f5a40]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_2px_10px_rgba(0,0,0,0.08)]'

const FROST_ANGLE = '200deg'

function TopProductCard({
  product,
  rank
}: {
  product: TopProduct
  rank: number
}) {
  return (
    <li
      data-top-card
      aria-label={`${rank}º mais usado: ${product.name}, ${product.uses} ${product.uses === 1 ? 'uso' : 'usos'}`}
      className="snap-start shrink-0 relative w-[160px] aspect-[4/5] rounded-[28px] overflow-hidden bg-[#f0f5ed] shadow-[0_0_0_0.5px_rgba(58,107,77,0.08),0_12px_30px_rgba(58,107,77,0.14)]"
    >
      {product.imageUrl ? (
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="160px"
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#8ec5a0] to-[#5f8c73] flex items-start justify-center pt-12">
          <Sparkles className="w-10 h-10 text-white/40" />
        </div>
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 backdrop-blur-md"
        style={{
          maskImage: `linear-gradient(${FROST_ANGLE}, transparent 60%, black 80%)`,
          WebkitMaskImage: `linear-gradient(${FROST_ANGLE}, transparent 60%, black 80%)`
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: `linear-gradient(${FROST_ANGLE}, transparent 60%, rgba(255,255,255,0.45) 82%, rgba(255,255,255,0.8) 100%)`
        }}
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-[28px] p-px pointer-events-none"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.25) 30%, rgba(255,255,255,0.08) 55%, rgba(255,255,255,0.35) 80%, rgba(255,255,255,0.85) 100%)',
          mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
          WebkitMask:
            'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor'
        }}
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-[28px] pointer-events-none shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.6)]"
      />

      <div className="absolute bottom-0 inset-x-0 px-3 pb-3 flex justify-center">
        <span
          className={`h-7 px-3 flex items-center gap-1.5 text-[11px] font-semibold ${GLASS_BADGE}`}
        >
          <Repeat className="w-3 h-3" />
          {product.uses} {product.uses === 1 ? 'uso' : 'usos'}
        </span>
      </div>
    </li>
  )
}

export function TopProducts({ products, isLoading }: Props) {
  const trackRef = useRef<HTMLOListElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const handleScroll = () => {
    const track = trackRef.current
    const card = track?.querySelector<HTMLElement>('[data-top-card]')
    if (!track || !card) return

    const step =
      card.offsetWidth + parseFloat(getComputedStyle(track).columnGap || '0')
    setActiveIndex(
      Math.min(products.length - 1, Math.round(track.scrollLeft / step))
    )
  }

  return (
    <section
      aria-labelledby="top-products-title"
      className="flex flex-col gap-2.5"
    >
      <div className="flex items-center justify-between mx-1">
        <h2
          id="top-products-title"
          className="text-[13px] font-extrabold text-[#3a6b4d]/50 uppercase tracking-[0.11em]"
        >
          Produtos mais usados
        </h2>
        {!isLoading && products.length > 1 && (
          <span
            className={`h-7 px-3 flex items-center text-[11px] font-semibold ${GLASS_BADGE}`}
          >
            {activeIndex + 1} de {products.length}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="-mx-5 px-5 flex gap-2.5 overflow-hidden">
          {[1, 2, 3].map(item => (
            <div
              key={item}
              className="shrink-0 w-[160px] aspect-[4/5] rounded-[28px] bg-white/40 animate-pulse"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <p
          className={`rounded-[28px] px-5 py-6 text-center text-sm text-[#4f7a60] ${GLASS_SURFACE}`}
        >
          Registre suas rotinas para ver aqui os produtos que você mais usa.
        </p>
      ) : (
        <ol
          ref={trackRef}
          onScroll={handleScroll}
          aria-label="Produtos mais usados, do mais para o menos usado"
          className="-mx-5 px-5 pt-1 pb-4 flex gap-2.5 overflow-x-auto snap-x snap-mandatory scroll-px-5 no-scrollbar"
        >
          {products.map((product, index) => (
            <TopProductCard
              key={product.id}
              product={product}
              rank={index + 1}
            />
          ))}
        </ol>
      )}
    </section>
  )
}
