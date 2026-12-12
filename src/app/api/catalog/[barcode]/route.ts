import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient, type AdminClient } from '@/lib/supabase/admin'
import {
  isValidBarcode,
  normalizeBarcode,
  parseCosmos,
  parseOpenBeautyFacts,
  type CatalogProduct,
  type CatalogSource
} from '@/lib/catalog'
import { PRODUCT_CATEGORIES, type ProductCategoryId } from '@/lib/category'
import { getRequestUser } from '../auth'

const CATALOG_BUCKET = 'catalog'
const LOOKUP_TIMEOUT_MS = 6000
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
}

const CATEGORY_IDS = new Set<string>(PRODUCT_CATEGORIES.map(category => category.id))

async function fetchJson(
  source: CatalogSource,
  url: string,
  headers: Record<string, string>
) {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
    cache: 'no-store'
  })
  if (response.ok) return response.json()

  // 404 é "não encontrado". Os outros erros (token inválido, limite do plano,
  // bloqueio) também fazem tentar a próxima fonte, mas ficam no log para não
  // passarem por "produto não encontrado"
  if (response.status !== 404) {
    const detail = await response.text().catch(() => '')
    console.warn(
      `Catálogo: ${source} respondeu ${response.status} ${detail.slice(0, 200)}`
    )
  }
  return null
}

async function lookupOpenBeautyFacts(barcode: string) {
  const fields =
    'product_name,product_name_pt,generic_name,brands,categories_tags,image_front_url,image_url'
  const body = await fetchJson(
    'openbeautyfacts',
    `https://world.openbeautyfacts.org/api/v2/product/${barcode}.json?fields=${fields}`,
    // A base pede um User-Agent que identifique o app
    { 'User-Agent': 'WMS/1.0 (skincare tracker)' }
  )
  return parseOpenBeautyFacts(barcode, body)
}

// Só consulta se houver token configurado (plano gratuito do Cosmos)
async function lookupCosmos(barcode: string) {
  const token = process.env.COSMOS_TOKEN?.trim()
  if (!token) {
    console.warn('Catálogo: COSMOS_TOKEN não configurado, Cosmos ignorado')
    return null
  }

  const body = await fetchJson(
    'cosmos',
    `https://api.cosmos.bluesoft.com.br/gtins/${barcode}.json`,
    {
      'X-Cosmos-Token': token,
      'User-Agent': 'Cosmos-API-Request',
      'Content-Type': 'application/json'
    }
  )
  return parseCosmos(barcode, body)
}

const SOURCES: [CatalogSource, (barcode: string) => Promise<CatalogProduct | null>][] = [
  ['openbeautyfacts', lookupOpenBeautyFacts],
  ['cosmos', lookupCosmos]
]

// Copia a foto externa para o Storage do app: o next/image só aceita fotos do
// Supabase, e o produto não fica dependendo de um link de terceiros. Se a
// cópia falhar, o produto segue sem foto
async function copyImageToStorage(
  supabase: AdminClient,
  barcode: string,
  imageUrl: string | null
) {
  if (!imageUrl?.startsWith('https://')) return null

  try {
    const response = await fetch(imageUrl, {
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
      cache: 'no-store'
    })
    const contentType = response.headers.get('content-type')?.split(';')[0] ?? ''
    const extension = IMAGE_EXTENSIONS[contentType]
    if (!response.ok || !extension) return null

    const bytes = await response.arrayBuffer()
    if (bytes.byteLength > MAX_IMAGE_BYTES) return null

    const path = `${barcode}.${extension}`
    const { error } = await supabase.storage
      .from(CATALOG_BUCKET)
      .upload(path, bytes, { contentType, upsert: true })
    if (error) throw error

    return supabase.storage.from(CATALOG_BUCKET).getPublicUrl(path).data.publicUrl
  } catch (error) {
    console.error(`Erro ao copiar a foto do código ${barcode}:`, error)
    return null
  }
}

function toCatalogProduct(row: {
  barcode: string
  name: string
  brand: string | null
  category: string | null
  image_url: string | null
}): CatalogProduct {
  return {
    barcode: row.barcode,
    name: row.name,
    brand: row.brand,
    category:
      row.category && CATEGORY_IDS.has(row.category)
        ? (row.category as ProductCategoryId)
        : null,
    imageUrl: row.image_url
  }
}

// Busca um produto pelo código de barras: primeiro no catálogo do app, depois
// nas bases externas, guardando o que achar. 404 quando ninguém conhece o código
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ barcode: string }> }
) {
  const supabase = createAdminClient()
  const user = await getRequestUser(supabase, request)
  if (!user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const barcode = normalizeBarcode((await params).barcode)
  if (!isValidBarcode(barcode)) {
    return NextResponse.json({ error: 'Código de barras inválido' }, { status: 400 })
  }

  try {
    const { data: cached, error } = await supabase
      .from('product_catalog')
      .select('barcode, name, brand, category, image_url')
      .eq('barcode', barcode)
      .maybeSingle()
    if (error) throw error
    if (cached) return NextResponse.json(toCatalogProduct(cached))

    for (const [source, lookup] of SOURCES) {
      let found: CatalogProduct | null = null
      try {
        found = await lookup(barcode)
      } catch (lookupError) {
        // Fora do ar ou lenta: segue para a próxima fonte
        console.error(`Erro ao consultar ${source} (${barcode}):`, lookupError)
      }
      if (!found) continue

      const imageUrl = await copyImageToStorage(supabase, barcode, found.imageUrl)
      const product = { ...found, imageUrl }

      const { error: saveError } = await supabase.from('product_catalog').upsert(
        {
          barcode,
          name: product.name,
          brand: product.brand,
          category: product.category,
          image_url: imageUrl,
          source
        },
        { onConflict: 'barcode', ignoreDuplicates: true }
      )
      // Não guardar só faz a próxima leitura consultar de novo
      if (saveError) console.error(`Erro ao guardar o código ${barcode}:`, saveError)

      return NextResponse.json(product)
    }

    return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 })
  } catch (error) {
    console.error(`Erro ao buscar o código ${barcode}:`, error)
    return NextResponse.json(
      { error: 'Não foi possível buscar o produto' },
      { status: 500 }
    )
  }
}
