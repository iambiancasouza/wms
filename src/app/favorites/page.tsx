'use client'

import Link from 'next/link'
import { AnimatePresence } from 'framer-motion'
import { Heart } from 'lucide-react'
import { StaticLeaves } from '@/components/layout/staticLeaves'
import { PageHeader } from '@/components/layout/PageHeader'
import { FavoriteCard } from '@/components/favorites/FavoriteCard'
import { GLASS_CHIP, GLASS_SURFACE } from '@/components/profile/glass'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useFavorites } from '@/hooks/useFavorites'
import { ScrollTopButton } from '@/components/layout/ScrollTopButton'

// Mosaico: o primeiro (mais usado) ocupa 2 colunas e 2 linhas; os demais
// seguem um ciclo de cartões altos e quadrados, com alto alternando de lado
const CYCLE = [
  'row-span-2',
  '',
  '',
  '',
  'row-span-2',
  ''
]

function getCellClass(index: number) {
  if (index === 0) return 'col-span-2 row-span-2'
  return CYCLE[(index - 1) % CYCLE.length]
}

const GRID_CLASS =
  'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 grid-flow-row-dense auto-rows-[132px] sm:auto-rows-[160px] gap-2.5'

export default function FavoritesPage() {
  const { favorites, isLoading, removeFavorite } = useFavorites()
  const count = favorites.length

  return (
    <div className="relative min-h-screen pb-20 overflow-x-hidden bg-[#f0f5ed]">
      <div className="fixed inset-0 pointer-events-none z-0">
        <StaticLeaves fadeTop />
      </div>

      <div className="container mx-auto px-5 pt-2 relative z-10">
        <div className="mb-6 flex items-end justify-between gap-3">
          <PageHeader
            title="Meus Favoritos"
            subtitle="Os produtos que sua pele mais ama."
          />
          {!isLoading && count > 0 && (
            <span
              aria-label={`${count} ${count === 1 ? 'favorito' : 'favoritos'}`}
              className={`shrink-0 h-8 px-3 inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-[#3a6b4d] ${GLASS_CHIP}`}
            >
              <Heart className="w-3.5 h-3.5 fill-[#5f8c73] text-[#5f8c73]" />
              {count}
            </span>
          )}
        </div>

        {isLoading ? (
          <div className={GRID_CLASS}>
            {[0, 1, 2, 3, 4].map(index => (
              <div
                key={index}
                className={`rounded-[24px] bg-white/50 animate-pulse ${getCellClass(index)}`}
              />
            ))}
          </div>
        ) : count === 0 ? (
          <div
            className={`flex flex-col items-center text-center rounded-[28px] px-6 py-10 mt-4 ${GLASS_SURFACE}`}
          >
            <div className="w-16 h-16 rounded-[22px] flex items-center justify-center mb-4 text-[#3a6b4d] bg-[linear-gradient(145deg,rgba(142,197,160,0.35),rgba(255,255,255,0.8))] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_6px_14px_rgba(58,107,77,0.1)]">
              <Heart className="w-7 h-7" />
            </div>
            <h3 className="font-poppins text-lg font-semibold text-[#2f5a40]">
              Nenhum favorito ainda
            </h3>
            <p className="text-sm text-[#3a6b4d]/65 max-w-xs mt-1 mb-6">
              Toque no coração dos produtos da sua coleção para guardá-los aqui.
            </p>
            <Link
              href="/collection/products"
              className={cn(buttonVariants({ variant: 'primary' }), 'h-11 px-8')}
            >
              Explorar minha coleção
            </Link>
          </div>
        ) : (
          <div className={`${GRID_CLASS} pb-20`}>
            <AnimatePresence initial={false}>
              {favorites.map((product, index) => (
                <FavoriteCard
                  key={product.id}
                  product={product}
                  isHero={index === 0}
                  className={getCellClass(index)}
                  onRemoveAction={removeFavorite}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <ScrollTopButton />
    </div>
  )
}
