import { createClient } from '@/lib/supabase/client'
import type { CatalogProduct } from '@/lib/catalog'
import type { ProductCategoryId } from '@/lib/category'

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
