'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { Heart, Sparkles } from 'lucide-react'
import type { FavoriteProduct } from '@/hooks/useFavorites'

interface Props {
  product: FavoriteProduct
  isHero: boolean
  className?: string
  onRemoveAction: (product: FavoriteProduct) => void
}

const FROST_MASK = 'linear-gradient(to top, black 0%, black 18%, transparent 44%)'
const FROST_TINT =
  'linear-gradient(to top, rgba(240,245,237,0.96) 0%, rgba(240,245,237,0.82) 20%, rgba(240,245,237,0) 44%)'

const GLASS_EDGE = {
  background:
    'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.25) 30%, rgba(255,255,255,0.08) 55%, rgba(255,255,255,0.35) 80%, rgba(255,255,255,0.85) 100%)',
  mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor'
}

const CARD_RADIUS = 26

const LAYOUT_TRANSITION = { type: 'spring', stiffness: 380, damping: 34 } as const

export function FavoriteCard({ product, isHero, className = '', onRemoveAction }: Props) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.88, transition: { duration: 0.2 } }}
      transition={LAYOUT_TRANSITION}
      style={{ borderRadius: CARD_RADIUS }}
      className={`relative overflow-hidden bg-[#f0f5ed] shadow-[0_0_0_0.5px_rgba(58,107,77,0.08),0_12px_30px_rgba(58,107,77,0.12)] ${className}`}
    >
      {product.image_url ? (
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes={isHero ? '(max-width: 640px) 100vw, 50vw' : '(max-width: 640px) 50vw, 25vw'}
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#8ec5a0] to-[#5f8c73] flex items-start justify-center pt-8">
          <Sparkles className={`text-white/40 ${isHero ? 'w-14 h-14' : 'w-9 h-9'}`} />
        </div>
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 backdrop-blur-md"
        style={{ maskImage: FROST_MASK, WebkitMaskImage: FROST_MASK }}
      />
      <div aria-hidden="true" className="absolute inset-0" style={{ background: FROST_TINT }} />
      <div
        aria-hidden="true"
        className="absolute inset-0 p-px pointer-events-none"
        style={{ ...GLASS_EDGE, borderRadius: CARD_RADIUS }}
      />

      <button
        type="button"
        onClick={() => onRemoveAction(product)}
        aria-label={`Remover ${product.name} dos favoritos`}
        title="Remover dos favoritos"
        className="absolute top-1 right-1 w-11 h-11 flex items-center justify-center transition-transform active:scale-90"
      >
        <Heart
          className="w-[18px] h-[18px] fill-[#c4566f] text-[#c4566f] drop-shadow-[0_1px_3px_rgba(255,255,255,0.9)]"
          strokeWidth={1.5}
        />
      </button>

      <div className={`absolute inset-x-0 bottom-0 flex flex-col ${isHero ? 'px-4 pb-3.5' : 'px-3 pb-2.5'}`}>
        {isHero && product.uses > 0 && (
          <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#5f8c73]">
            Mais usado · {product.uses} {product.uses === 1 ? 'vez' : 'vezes'}
          </span>
        )}
        <h3
          className={`font-poppins font-semibold leading-tight text-[#2f5a40] truncate ${
            isHero ? 'text-[17px] mt-0.5' : 'text-[13px]'
          }`}
        >
          {product.name}
        </h3>
        {product.brand && (
          <p className={`text-[#4f7a60] truncate ${isHero ? 'text-xs' : 'text-[11px]'}`}>
            {product.brand}
          </p>
        )}
      </div>
    </motion.article>
  )
}
