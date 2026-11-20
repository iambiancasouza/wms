'use client'

import { Suspense, useMemo } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { buttonVariants } from '@/components/ui/button'
import { Package, Plus, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { EMPTY_STATE_GLASS } from '@/components/profile/glass'
import { ScrollTopButton } from '@/components/layout/ScrollTopButton'

import { EditProductModal } from '@/components/modals/EditProductModal'
import { FinishProductModal } from '@/components/modals/FinishProductModal'
import { DeleteProductModal } from '@/components/modals/DeleteProductModal'
import { ProductCard } from '@/components/collection/ProductCard'

import { useProducts } from '@/hooks/useProducts'
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll'
import { Product } from '@/types/db'

interface ProductsGridProps {
  filteredProducts: Product[]
  isLoading: boolean
  isFiltered: boolean
  setEditingProduct: (product: Product | null) => void
  setFinishingProduct: (product: Product | null) => void
  toggleFavorite: (product: Product) => Promise<void>
}

function ProductsGrid({
  filteredProducts,
  isLoading,
  isFiltered,
  setEditingProduct,
  setFinishingProduct,
  toggleFavorite
}: ProductsGridProps) {
  const { visibleCount, loadMoreRef, hasMore } = useInfiniteScroll({
    itemCount: filteredProducts.length,
    pageSize: 6
  })

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  )

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 justify-items-center">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div
            key={i}
            className="w-full aspect-[3/4] bg-gray-200 animate-pulse rounded-2xl"
          />
        ))}
      </div>
    )
  }

  if (filteredProducts.length === 0 && isFiltered) {
    return (
      <p className="py-10 text-center text-sm text-[#3a6b4d]/60">
        Nenhum produto encontrado.
      </p>
    )
  }

  if (filteredProducts.length === 0) {
    return (
      <div
        className={`flex flex-col items-center text-center rounded-[28px] px-6 py-10 mt-4 ${EMPTY_STATE_GLASS}`}
      >
        <div className="w-16 h-16 rounded-[22px] flex items-center justify-center mb-4 text-[#3a6b4d] bg-[linear-gradient(145deg,rgba(142,197,160,0.35),rgba(255,255,255,0.8))] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_6px_14px_rgba(58,107,77,0.1)]">
          <Package className="w-7 h-7" />
        </div>
        <h3 className="font-poppins text-lg font-semibold text-[#2f5a40]">
          Nenhum produto ainda
        </h3>
        <p className="text-sm text-[#3a6b4d]/65 max-w-xs mt-1 mb-6">
          Adicione seus produtos para acompanhar a validade e montar suas
          rotinas.
        </p>
        <Link
          href="/collection/newProduct"
          className={cn(buttonVariants({ variant: 'primary' }), 'h-11 px-8 gap-2')}
        >
          <Plus className="w-4 h-4" />
          Adicionar produto
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 animate-in fade-in duration-500">
        {visibleProducts.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onToggleFavorite={toggleFavorite}
            onEdit={setEditingProduct}
            onFinish={setFinishingProduct}
          />
        ))}

        <Link href="/collection/newProduct" className="w-full aspect-[3/4]">
          <div className="group w-full h-full rounded-2xl border-2 border-dashed border-gray-300 hover:border-[#3a6b4d] bg-white/50 transition-all duration-300 flex flex-col items-center justify-center gap-2 cursor-pointer">
            <div className="h-12 w-12 rounded-full bg-gray-200 group-hover:bg-[#3a6b4d]/10 flex items-center justify-center transition-colors">
              <Plus className="h-6 w-6 text-gray-400 group-hover:text-[#3a6b4d]" />
            </div>

            <span className="text-xs font-bold text-gray-400 group-hover:text-[#3a6b4d] uppercase tracking-wide">
              Adicionar
            </span>
          </div>
        </Link>
      </div>

      {hasMore && (
        <div ref={loadMoreRef} className="flex items-center justify-center py-6">
          <div className="flex items-center gap-2 text-sm text-[#3a6b4d]/50">
            <Loader2 className="w-4 h-4 animate-spin" />
            Carregando mais produtos...
          </div>
        </div>
      )}
    </>
  )
}

function ProductsContent() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  const selectedCategory = searchParams.get('category') || 'all'

  const {
    filteredProducts,
    isLoading,
    editingProduct,
    setEditingProduct,
    finishingProduct,
    setFinishingProduct,
    removingProduct,
    setRemovingProduct,
    isProcessing,
    fetchProducts,
    confirmFinish,
    confirmRemove,
    toggleFavorite
  } = useProducts(query, selectedCategory)

  const isFiltered = Boolean(query) || selectedCategory !== 'all'

  return (
    <div className="container mx-auto px-5 pb-20 mt-4">
      {editingProduct && (
        <EditProductModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onUpdate={fetchProducts}
          onDeleteAction={product => {
            setEditingProduct(null)
            setRemovingProduct(product)
          }}
        />
      )}

      {finishingProduct && (
        <FinishProductModal
          product={finishingProduct}
          isSaving={isProcessing}
          onCloseAction={() => setFinishingProduct(null)}
          onConfirmAction={confirmFinish}
        />
      )}

      {removingProduct && (
        <DeleteProductModal
          productName={removingProduct.name}
          isDeleting={isProcessing}
          onCloseAction={() => setRemovingProduct(null)}
          onConfirmAction={confirmRemove}
        />
      )}

      <ProductsGrid
        key={`${query}-${selectedCategory}`}
        filteredProducts={filteredProducts}
        isLoading={isLoading}
        isFiltered={isFiltered}
        setEditingProduct={setEditingProduct}
        setFinishingProduct={setFinishingProduct}
        toggleFavorite={toggleFavorite}
      />

      <ScrollTopButton />
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-[#3a6b4d]" />
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  )
}
