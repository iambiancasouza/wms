import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isValidBarcode, normalizeBarcode } from '@/lib/catalog'
import { PRODUCT_CATEGORIES } from '@/lib/category'
import { getRequestUser } from './auth'

const CATEGORY_IDS = new Set<string>(PRODUCT_CATEGORIES.map(category => category.id))
const MAX_TEXT_LENGTH = 120

function cleanText(value: unknown) {
  if (typeof value !== 'string') return null
  const text = value.replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT_LENGTH)
  return text || null
}

// Produto que alguém cadastrou à mão depois de escanear um código que nenhuma
// base conhecia: entra no catálogo para a próxima leitura. Sem foto (a foto
// da pessoa não vira pública) e sem sobrescrever o que já existe
export async function POST(request: NextRequest) {
  const supabase = createAdminClient()
  const user = await getRequestUser(supabase, request)
  if (!user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const barcode = normalizeBarcode(String(body?.barcode ?? ''))
  const name = cleanText(body?.name)
  const category = typeof body?.category === 'string' && CATEGORY_IDS.has(body.category)
    ? body.category
    : null

  if (!isValidBarcode(barcode) || !name) {
    return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })
  }

  const { error } = await supabase.from('product_catalog').upsert(
    {
      barcode,
      name,
      brand: cleanText(body?.brand),
      category,
      source: 'usuario',
      created_by: user.id
    },
    { onConflict: 'barcode', ignoreDuplicates: true }
  )

  if (error) {
    console.error(`Erro ao adicionar o código ${barcode} ao catálogo:`, error)
    return NextResponse.json(
      { error: 'Não foi possível salvar no catálogo' },
      { status: 500 }
    )
  }

  return NextResponse.json({ ok: true })
}
