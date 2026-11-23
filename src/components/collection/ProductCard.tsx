import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Sparkles, Package, Heart, Calendar, Check, Edit2 } from 'lucide-react'
import { Product } from '@/types/db'

// Mesmo path do ícone Heart do lucide.
const HEART_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" fill="black" stroke="black" stroke-width="1" stroke-linejoin="round"/></svg>'
)}")`

const formatDate = (dateString: string | null) => {
  if (!dateString) return ''

  try {
    const [year, month, day] = dateString.split('T')[0].split('-')

    if (!year || !month || !day) return dateString

    return `${day}/${month}/${year.slice(-2)}`
  } catch {
    return dateString
  }
}

export function ProductCard({
  product,
  onToggleFavorite,
  onEdit,
  onFinish
}: {
  product: Product
  onToggleFavorite: (p: Product) => void
  onEdit: (p: Product) => void
  onFinish: (p: Product) => void
}) {
  const quantity = product.quantity ?? 1
  const brand = product.brand ?? ''
  const imageUrl = product.image_url ?? ''

  const showStockBadge = quantity > 1 && product.status !== 'finished'

  const reduceMotion = useReducedMotion()
  const [likeBurst, setLikeBurst] = useState<number | null>(null)
  const burstTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (burstTimeout.current) clearTimeout(burstTimeout.current)
    }
  }, [])

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation()

    if (!product.is_favorite && !reduceMotion) {
      if (burstTimeout.current) clearTimeout(burstTimeout.current)
      setLikeBurst(Date.now())
      burstTimeout.current = setTimeout(() => setLikeBurst(null), 700)
    }

    onToggleFavorite(product)
  }

  return (
    <div className="group relative w-full aspect-[3/4] rounded-2xl overflow-hidden shadow-lg transition-all duration-300 bg-gray-900">
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={product.name}
          fill
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
          <Sparkles className="text-white/20 w-10 h-10" />
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-80" />

      <AnimatePresence>
        {likeBurst !== null && (
          <motion.div
            key={likeBurst}
            aria-hidden
            className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none"
          >
            {/* Sem `opacity` aqui: opacidade < 1 num ancestral desliga o backdrop-filter. */}
            <motion.div
              initial={{ scale: 0.3 }}
              animate={{ scale: 1 }}
              exit={{ scale: 1.4, transition: { duration: 0.25 } }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            >
              <div className="relative w-20 h-20">
                <motion.div
                  className="absolute inset-0"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.6)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    maskImage: HEART_MASK,
                    WebkitMaskImage: HEART_MASK,
                    maskSize: '100% 100%',
                    WebkitMaskSize: '100% 100%'
                  }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                />
                <motion.div
                  className="absolute inset-0"
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                >
                  <Heart className="w-20 h-20 text-white/70" strokeWidth={1} />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute top-0 left-0 w-full p-2 flex justify-between items-start z-20">
        <div className="flex flex-col gap-1 items-start">
          <span
            className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase shadow-sm backdrop-blur-md
            ${
              product.status === 'open'
                ? 'bg-[#3a6b4d] text-white'
                : product.status === 'paused'
                  ? 'bg-[#b8770f] text-white'
                  : product.status === 'finished'
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-500 text-white'
            }`}
          >
            {product.status === 'open'
              ? 'Em Uso'
              : product.status === 'paused'
                ? 'Pausado'
                : product.status === 'finished'
                  ? 'Acabou'
                  : 'Fechado'}
          </span>

          {showStockBadge && (
            <span className="text-[8px] px-1.5 py-0.5 rounded-md font-bold uppercase shadow-sm backdrop-blur-md bg-white/20 text-white border border-white/10 flex items-center gap-1">
              <Package className="w-2 h-2" />+ {quantity - 1} Estoque
            </span>
          )}
        </div>

        <motion.button
          type="button"
          onClick={handleFavoriteClick}
          aria-label={
            product.is_favorite ? 'Remover dos favoritos' : 'Favoritar'
          }
          aria-pressed={!!product.is_favorite}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.85 }}
          className="text-white/80 hover:text-red-400 transition-colors"
        >
          <motion.span
            key={likeBurst ?? 'idle'}
            className="block"
            initial={likeBurst !== null ? { scale: 0.6 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 12 }}
          >
            <Heart
              className={`w-5 h-5 drop-shadow-md ${
                product.is_favorite ? 'fill-red-500 text-red-500' : ''
              }`}
            />
          </motion.span>
        </motion.button>
      </div>

      <div className="absolute w-full px-3 py-0.5 z-10 text-white flex flex-col justify-end h-full pointer-events-none">
        <div className="mt-auto pointer-events-auto">
          <h3 className="text-sm font-bold leading-tight mb-0.5 line-clamp-2 text-white shadow-black drop-shadow-md">
            {product.name}
          </h3>

          <p className="text-[10px] text-gray-300 mb-1.5 truncate">{brand}</p>

          <div className="h-px w-full bg-white/20 m-0.5" />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-gray-300 min-h-[1.25rem]">
              {product.opened_at && (
                <>
                  <Calendar className="w-3 h-3 text-[#3a6b4d]" />
                  <span className="text-[10px] font-medium tracking-wide">
                    {formatDate(product.opened_at)}
                  </span>
                </>
              )}
            </div>

            <div className="flex gap-1">
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  onEdit(product)
                }}
                aria-label="Editar"
                title="Editar"
                className="w-8 h-8 rounded-full text-white/80 hover:text-green-500 hover:bg-white/10 flex items-center justify-center transition-all active:scale-90"
              >
                <Edit2 className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  onFinish(product)
                }}
                aria-label="Terminei"
                title="Terminei"
                className="w-8 h-8 rounded-full text-white/80 hover:text-green-400 hover:bg-white/10 flex items-center justify-center transition-all active:scale-90"
              >
                <Check className="w-6 h-6" strokeWidth={2.4} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
