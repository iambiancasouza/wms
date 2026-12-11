import { createClient } from '@/lib/supabase/client'
import type { CatalogProduct } from '@/lib/catalog'
import type { ProductCategoryId } from '@/lib/category'
import type { RecognizedProduct } from '@/lib/product-recognition'

async function getAuthHeader() {
  const supabase = createClient()
  const {
    data: { session }
  } = await supabase.auth.getSession()

  if (!session) throw new Error('Sessão expirada. Entre novamente.')
  return { Authorization: `Bearer ${session.access_token}` }
}

// Produto do código de barras, ou null quando nenhuma base o conhece
export async function lookupBarcode(barcode: string): Promise<CatalogProduct | null> {
  const response = await fetch(`/api/catalog/${barcode}`, {
    headers: await getAuthHeader()
  })

  if (response.status === 404) return null
  if (!response.ok) throw new Error('Não foi possível buscar o produto')
  return response.json()
}

// Cota gratuita da IA esgotada: a pessoa preenche à mão ou tenta mais tarde
export class RecognitionLimitError extends Error {}

// Busca de imagens (até 15 s na SerpApi, a reserva) + escolha pelo Gemini +
// download e conferência da foto
const WEB_PHOTO_TIMEOUT_MS = 35000

// Marca, nome, categoria e posição do produto lidos da foto pela IA, ou null
// quando ela não conseguiu ler
export async function recognizeProductPhoto(
  photo: File
): Promise<RecognizedProduct | null> {
  const body = new FormData()
  body.append('photo', photo)

  const response = await fetch('/api/catalog/recognize', {
    method: 'POST',
    headers: await getAuthHeader(),
    body
  })

  if (response.status === 429) throw new RecognitionLimitError()
  if (!response.ok) throw new Error('Não foi possível ler a foto')
  const { product } = (await response.json()) as { product: RecognizedProduct | null }
  return product
}

interface WebPhotoResult {
  photo: File | null
  // Sem foto porque a cota gratuita da busca acabou
  limited: boolean
}

// Foto do produto achada na internet, para a capa. A foto da pessoa vai junto
// para a IA escolher exatamente o mesmo produto. Sem foto quando não acha ou
// demora: o cadastro segue sem capa
export async function findWebPhoto(
  photo: File,
  name: string,
  brand: string | null
): Promise<WebPhotoResult> {
  try {
    const body = new FormData()
    body.append('photo', photo)
    body.append('name', name)
    if (brand) body.append('brand', brand)
    const response = await fetch('/api/catalog/web-photo', {
      method: 'POST',
      headers: await getAuthHeader(),
      body,
      signal: AbortSignal.timeout(WEB_PHOTO_TIMEOUT_MS)
    })
    if (response.status === 429) return { photo: null, limited: true }
    if (response.status !== 200) return { photo: null, limited: false }

    const blob = await response.blob()
    if (!blob.type.startsWith('image/')) return { photo: null, limited: false }
    const extension = blob.type.split('/')[1] ?? 'jpg'
    return {
      photo: new File([blob], `internet-${Date.now()}.${extension}`, { type: blob.type }),
      limited: false
    }
  } catch (error) {
    console.error('Erro ao procurar a foto na internet:', error)
    return { photo: null, limited: false }
  }
}

// Ensina o catálogo um código que nenhuma base conhecia. Falha aqui não deve
// atrapalhar o cadastro, então só registra o erro
export async function contributeToCatalog(product: {
  barcode: string
  name: string
  brand: string
  category: ProductCategoryId | string
}) {
  try {
    const response = await fetch('/api/catalog', {
      method: 'POST',
      headers: { ...(await getAuthHeader()), 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
  } catch (error) {
    console.error('Erro ao adicionar ao catálogo:', error)
  }
}
