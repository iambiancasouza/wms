import { useState, useEffect, useCallback } from 'react'
import { Product } from '@/types/db'
import { showToast } from '@/providers/ToasterProvider'
import { useAuth } from '@/providers/UserAuthProvider'
import {
  getFavoriteProducts,
  getProductUses,
  toggleFavoriteProduct
} from '@/services/product.service'

export type FavoriteProduct = Product & { uses: number }

export function useFavorites() {
  const { user, isLoading: authLoading } = useAuth()
  // O id, e não o objeto user: o Supabase entrega um user novo a cada evento
  // de login (ex.: renovação do token), o que recarregaria tudo à toa
  const userId = user?.id
  const [favorites, setFavorites] = useState<FavoriteProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchFavorites = useCallback(async () => {
    if (!userId) {
      setFavorites([])
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      const [products, uses] = await Promise.all([
        getFavoriteProducts(),
        getProductUses()
      ])
      // O mais usado vem primeiro e vira o destaque da página
      setFavorites(
        products
          .map(product => ({ ...product, uses: uses.get(product.id) ?? 0 }))
          .sort((a, b) => b.uses - a.uses)
      )
    } catch (error) {
      console.error(error)
      showToast.error('Erro ao carregar favoritos')
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (authLoading) return
    fetchFavorites()
  }, [authLoading, fetchFavorites])

  const removeFavorite = async (product: FavoriteProduct) => {
    setFavorites(current => current.filter(p => p.id !== product.id))
    showToast.default('Removido dos favoritos')

    try {
      await toggleFavoriteProduct(product.id, false)
    } catch {
      setFavorites(current =>
        [...current, product].sort((a, b) => b.uses - a.uses)
      )
      showToast.error('Erro ao atualizar favorito')
    }
  }

  return {
    favorites,
    isLoading,
    removeFavorite
  }
}
