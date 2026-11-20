import { createClient } from '@/lib/supabase/client'
import { Product } from '@/types/db'
import { createNotification } from '@/services/notification.service'
import { clearHomeDataCache } from '@/lib/home-data-cache'
import { countProductUses } from '@/lib/product-uses'

export async function getProducts() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Product[]
}

export async function toggleFavoriteProduct(productId: string, isFavorite: boolean) {
  const supabase = createClient()
  const { error } = await supabase
    .from('products')
    .update({ is_favorite: isFavorite })
    .eq('id', productId)

  if (error) throw error
}

export interface FinishDetails {
  rating: number | null
  wouldRebuy: boolean | null
  review: string
}

// Dias desde que o produto foi aberto; null se nunca foi aberto
export function getUsageDays(product: Product) {
  if (!product.opened_at) return null
  const diffTime = Math.abs(Date.now() - new Date(product.opened_at).getTime())
  return Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)))
}

// Terminei: guarda no histórico e tira 1 unidade da coleção. Se ainda houver
// outra unidade, ela vira o frasco novo (fechado)
export async function finishProduct(product: Product, details: FinishDetails) {
  const supabase = createClient()
  const days = getUsageDays(product)

  const { error: historyError } = await supabase.from('finished_products').insert({
    user_id: product.user_id,
    name: product.name,
    brand: product.brand,
    image_url: product.image_url,
    category: product.category,
    started_at: product.opened_at,
    finished_at: new Date().toISOString(),
    duration_days: days,
    rating: details.rating,
    would_rebuy: details.wouldRebuy,
    review: details.review.trim() || null
  })

  if (historyError) throw historyError

  const currentQty = product.quantity ?? 1

  if (currentQty > 1) {
    const newQty = currentQty - 1
    const { error } = await supabase
      .from('products')
      .update({
        quantity: newQty,
        status: 'closed',
        opened_at: null,
        expiry_date: null
      })
      .eq('id', product.id)

    if (error) throw error
    clearHomeDataCache(product.user_id)
    return { action: 'decremented' as const, newQty, days }
  }

  const { error } = await supabase.from('products').delete().eq('id', product.id)

  if (error) throw error
  clearHomeDataCache(product.user_id)
  return { action: 'deleted' as const, days }
}

// Excluir cadastro: apaga sem passar pelo histórico (cadastro errado)
export async function removeProduct(product: Product) {
  const supabase = createClient()

  const { error } = await supabase.from('products').delete().eq('id', product.id)

  if (error) throw error
  clearHomeDataCache(product.user_id)
}

// Produto pausado que entrou numa rotina salva volta a ficar em uso
export async function resumePausedProducts(
  supabase: ReturnType<typeof createClient>,
  products: Product[]
) {
  if (!products || products.length === 0) return

  const { error } = await supabase
    .from('products')
    .update({ status: 'open', paused_at: null })
    .in(
      'id',
      products.map(p => p.id)
    )
    .eq('status', 'paused')

  if (error) {
    console.error('Erro ao retomar produtos pausados:', error)
  }
}

export async function openProductsIfClosed(
  supabase: ReturnType<typeof createClient>,
  products: Product[],
  routineDate: string
) {
  if (!products || products.length === 0) return

  const ids = products.map(p => p.id)

  const { data, error } = await supabase
    .from('products')
    .update({
      status: 'open',
      opened_at: routineDate
    })
    .in('id', ids)
    .eq('status', 'closed')
    .select('id')

  if (error) {
    console.error('Erro ao atualizar produtos automaticamente:', error)
    return
  }

  if (!data || data.length === 0) return

  await Promise.all(
    data.map(({ id }) => {
      const product = products.find(p => p.id === id)
      if (!product) return

      return createNotification(
        'Novo produto na rotina',
        `${product.name} começou a ser usado hoje.`,
        'product'
      )
    })
  )
}

export async function getProductUses() {
  const supabase = createClient()
  const { data, error } = await supabase.from('user_routines').select('products')

  if (error) throw error
  return countProductUses((data ?? []).map(routine => routine.products))
}

export async function getFavoriteProducts() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_favorite', true)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Product[]
}
