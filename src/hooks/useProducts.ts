import { useState, useEffect, useCallback } from 'react'
import { Product } from '@/types/db'
import { showToast } from '@/providers/ToasterProvider'
import { useAuth } from '@/providers/UserAuthProvider'
import { withTimeout } from '@/lib/async'
import {
  getProducts,
  toggleFavoriteProduct,
  finishProduct,
  removeProduct,
  type FinishDetails
} from '@/services/product.service'
import { normalizeCategoryKey } from '@/lib/category'

export function useProducts(query: string, selectedCategory: string) {
  const { user, isLoading: authLoading } = useAuth()
  // O id, e não o objeto user: o Supabase entrega um user novo a cada evento
  // de login (ex.: renovação do token), o que recarregaria a coleção à toa
  const userId = user?.id
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [finishingProduct, setFinishingProduct] = useState<Product | null>(null)
  const [removingProduct, setRemovingProduct] = useState<Product | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const fetchProducts = useCallback(async () => {
    if (!userId) {
      setProducts([])
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      const data = await withTimeout(
        getProducts(),
        10000,
        'Tempo esgotado ao carregar produtos'
      )
      setProducts(data)
    } catch (error) {
      console.error(error)
      showToast.error('Erro ao carregar coleção')
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (authLoading) return
    fetchProducts()
  }, [authLoading, fetchProducts])

  const confirmFinish = async (details: FinishDetails) => {
    if (!finishingProduct) return
    const product = finishingProduct

    try {
      setIsProcessing(true)
      const result = await finishProduct(product, details)
      const durationMsg = result.days ? `Durou ${result.days} dias.` : ''

      if (result.action === 'decremented') {
        setProducts(current =>
          current.map(p =>
            p.id === product.id
              ? {
                  ...p,
                  quantity: result.newQty,
                  status: 'closed',
                  opened_at: null,
                  expiry_date: null
                }
              : p
          )
        )
        showToast.success(`Frasco novo na coleção! ${durationMsg}`.trim())
      } else {
        setProducts(current => current.filter(p => p.id !== product.id))
        showToast.success(`Produto terminado! ${durationMsg}`.trim())
      }
      setFinishingProduct(null)
    } catch (error) {
      console.error(error)
      showToast.error('Não foi possível salvar. Tente de novo.')
    } finally {
      setIsProcessing(false)
    }
  }

  const confirmRemove = async () => {
    if (!removingProduct) return
    const product = removingProduct

    try {
      setIsProcessing(true)
      await removeProduct(product)
      setProducts(current => current.filter(p => p.id !== product.id))
      showToast.default('Cadastro excluído.')
      setRemovingProduct(null)
    } catch (error) {
      console.error(error)
      showToast.error('Não foi possível excluir. Tente de novo.')
    } finally {
      setIsProcessing(false)
    }
  }

  const toggleFavorite = async (product: Product) => {
    const newStatus = !product.is_favorite

    setProducts(current =>
      current.map(p => (p.id === product.id ? { ...p, is_favorite: newStatus } : p))
    )

    try {
      await toggleFavoriteProduct(product.id, newStatus)
      if (newStatus) {
        showToast.success('Adicionado aos favoritos 💚')
      } else {
        showToast.default('Removido dos favoritos')
      }
    } catch {
      setProducts(current =>
        current.map(p => (p.id === product.id ? { ...p, is_favorite: !newStatus } : p))
      )
      showToast.error('Erro ao atualizar favorito')
    }
  }

  const filteredProducts = products.filter(product => {
    const matchesQuery =
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      (product.brand ?? '').toLowerCase().includes(query.toLowerCase())

    const matchesCategory =
      selectedCategory === 'all' ||
      normalizeCategoryKey(product.category) === normalizeCategoryKey(selectedCategory)

    return matchesQuery && matchesCategory
  })

  return {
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
  }
}
