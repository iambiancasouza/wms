import { createClient } from '@/lib/supabase/client'
import { Product, ProductInsert } from '@/types/db'
import { createNotification } from '@/services/notification.service'
import { clearHomeDataCache } from '@/lib/home-data-cache'
import { countProductUses } from '@/lib/product-uses'
import { compressImage } from '@/lib/image'
import { formatDateKey, getTodayLocal, parseDateKey } from '@/lib/date'
import { differenceInCalendarDays } from 'date-fns'

const PRODUCT_IMAGES_BUCKET = 'products'
const PUBLIC_PATH_MARKER = `/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`

export async function getProducts() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Product[]
}

// Campos do formulário de produto; dono e foto são definidos pelo service
type ProductFormValues = Omit<
  ProductInsert,
  'id' | 'created_at' | 'user_id' | 'image_url'
>

// Comprime a foto, envia para products/<user_id>/ e devolve a URL pública
async function uploadProductImage(userId: string, originalFile: File) {
  const supabase = createClient()
  const file = await compressImage(originalFile)
  const extension = file.name.split('.').pop()
  const path = `${userId}/${Date.now()}.${extension}`

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    // Cada foto tem nome único (trocar a foto gera outro arquivo), então o
    // navegador pode guardá-la por 1 ano sem risco de mostrar uma versão velha
    .upload(path, file, { contentType: file.type, cacheControl: '31536000' })
  if (error) throw error

  return supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(path).data
    .publicUrl
}

// `image`: foto nova (File) ou a URL de uma foto que já está no Storage, como
// a do catálogo do scanner
export async function createProduct(
  userId: string,
  values: ProductFormValues,
  image?: File | string | null
) {
  const supabase = createClient()
  const imageUrl =
    image instanceof File ? await uploadProductImage(userId, image) : (image ?? '')

  const { error } = await supabase
    .from('products')
    .insert({ ...values, user_id: userId, image_url: imageUrl })

  if (error) {
    // A foto foi enviada, mas o produto não salvou: não deixa sobrar
    await deleteProductImageIfUnused(userId, imageUrl)
    throw error
  }

  clearHomeDataCache(userId)
}

export async function updateProduct(
  product: Product,
  values: Partial<ProductFormValues>,
  imageFile?: File | null
) {
  const supabase = createClient()
  const imageUrl = imageFile
    ? await uploadProductImage(product.user_id, imageFile)
    : product.image_url
  const isNewImage = imageUrl !== product.image_url

  const { error } = await supabase
    .from('products')
    .update({ ...values, image_url: imageUrl })
    .eq('id', product.id)

  if (error) {
    if (isNewImage) await deleteProductImageIfUnused(product.user_id, imageUrl)
    throw error
  }

  clearHomeDataCache(product.user_id)
  // Foto trocada: a antiga sai do Storage se nada mais a usar
  if (isNewImage) {
    void deleteProductImageIfUnused(product.user_id, product.image_url)
  }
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

// Dias de calendário desde que o produto foi aberto (mínimo 1); null se nunca
// foi aberto. opened_at é um dia local (yyyy-MM-dd), não um instante
export function getUsageDays(product: Product) {
  if (!product.opened_at) return null
  return Math.max(
    1,
    differenceInCalendarDays(getTodayLocal(), parseDateKey(product.opened_at))
  )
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
    finished_at: formatDateKey(getTodayLocal()),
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
  await deleteProductImageIfUnused(product.user_id, product.image_url)
}

// URL pública -> caminho no bucket (<user_id>/<arquivo>)
function getProductImagePath(imageUrl: string) {
  const index = imageUrl.indexOf(PUBLIC_PATH_MARKER)
  if (index === -1) return null
  return decodeURIComponent(
    imageUrl.slice(index + PUBLIC_PATH_MARKER.length).split('?')[0]
  )
}

// A mesma foto pode estar num produto, no histórico de terminados e nas
// cópias guardadas nas rotinas: só apaga quando nenhum deles a usa mais.
// Falha aqui não deve atrapalhar quem chamou, então só registra o erro
async function deleteProductImageIfUnused(
  userId: string,
  imageUrl: string | null | undefined
) {
  if (!imageUrl) return
  const path = getProductImagePath(imageUrl)
  if (!path || !path.startsWith(`${userId}/`)) return

  const supabase = createClient()

  try {
    const [products, finished, routines] = await Promise.all([
      supabase
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('image_url', imageUrl),
      supabase
        .from('finished_products')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('image_url', imageUrl),
      supabase
        .from('user_routines')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .contains('products', [{ image_url: imageUrl }])
    ])

    const error = products.error || finished.error || routines.error
    if (error) throw error

    const uses = (products.count ?? 0) + (finished.count ?? 0) + (routines.count ?? 0)
    if (uses > 0) return

    const { error: removeError } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .remove([path])
    if (removeError) throw removeError
  } catch (error) {
    console.error('Erro ao apagar foto do produto:', error)
  }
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
