import { createClient } from '@/lib/supabase/client'
import { clearHomeDataCache } from '@/lib/home-data-cache'
import type { FinishedProduct } from '@/types/db'

export async function getFinishedProducts(
  userId: string
): Promise<FinishedProduct[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('finished_products')
    .select('*')
    .eq('user_id', userId)
    .order('finished_at', { ascending: false, nullsFirst: false })

  if (error) throw error
  return data ?? []
}

// "De novo": volta o produto para a coleção como um frasco novo, fechado
export async function rebuyProduct(item: FinishedProduct) {
  const supabase = createClient()

  const { error } = await supabase.from('products').insert({
    user_id: item.user_id,
    name: item.name,
    brand: item.brand ?? '',
    category: item.category ?? '',
    image_url: item.image_url ?? '',
    usage_frequency: 'both',
    status: 'closed',
    quantity: 1
  })

  if (error) throw error
  clearHomeDataCache(item.user_id)
}
