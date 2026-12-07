import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/providers/UserAuthProvider'
import { showToast } from '@/providers/ToasterProvider'
import { getFinishedProducts, rebuyProduct } from '@/services/finished.service'
import type { FinishedProduct } from '@/types/db'

export function useFinishedProducts() {
  const { user, isLoading: authLoading } = useAuth()
  // O id, e não o objeto user: o Supabase entrega um user novo a cada evento
  // de login (ex.: renovação do token), o que recarregaria tudo à toa
  const userId = user?.id
  const [items, setItems] = useState<FinishedProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [rebuying, setRebuying] = useState<FinishedProduct | null>(null)
  const [isSavingRebuy, setIsSavingRebuy] = useState(false)

  const load = useCallback(async () => {
    if (!userId) {
      setItems([])
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setItems(await getFinishedProducts(userId))
    } catch (error) {
      console.error('Erro ao carregar produtos terminados:', error)
      showToast.error('Não foi possível carregar seus terminados.')
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (authLoading) return
    void load()
  }, [authLoading, load])

  const confirmRebuy = async () => {
    if (!rebuying) return
    const item = rebuying

    try {
      setIsSavingRebuy(true)
      await rebuyProduct(item)
      showToast.success(`${item.name} voltou para a sua coleção!`)
      setRebuying(null)
    } catch (error) {
      console.error('Erro ao recadastrar produto:', error)
      showToast.error('Não foi possível adicionar de novo.')
    } finally {
      setIsSavingRebuy(false)
    }
  }

  return {
    items,
    isLoading,
    rebuying,
    setRebuying,
    isSavingRebuy,
    confirmRebuy
  }
}
