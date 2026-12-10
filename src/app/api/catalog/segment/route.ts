import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  getGeminiText,
  parseOutline,
  SEGMENTATION_MODEL,
  SEGMENTATION_PROMPT
} from '@/lib/product-recognition'
import { getRequestUser } from '../auth'
import { GeminiLimitError, generateContent } from '../gemini'

const MAX_PHOTO_BYTES = 4 * 1024 * 1024
const PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
// O contorno detalhado leva ~10 s. O modelo (prévia) vive sobrecarregado no
// plano gratuito: vale tentar de novo algumas vezes
const TIMEOUT_MS = 20000
const RETRIES = 2

// Contorno da embalagem na foto, para a capa sair sem a mão e sem o fundo.
// { outline: null } quando não deu: o app recorta só o quadrado do produto
export async function POST(request: NextRequest) {
  const supabase = createAdminClient()
  const user = await getRequestUser(supabase, request)
  if (!user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const form = await request.formData().catch(() => null)
  const photo = form?.get('photo')
  if (
    !(photo instanceof File) ||
    !PHOTO_TYPES.has(photo.type) ||
    photo.size > MAX_PHOTO_BYTES
  ) {
    return NextResponse.json({ error: 'Foto inválida' }, { status: 400 })
  }

  try {
    const data = Buffer.from(await photo.arrayBuffer()).toString('base64')
    const body = await generateContent(
      {
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { mimeType: photo.type, data } },
              { text: SEGMENTATION_PROMPT }
            ]
          }
        ],
        generationConfig: { responseMimeType: 'application/json', temperature: 0 }
      },
      { model: SEGMENTATION_MODEL, timeoutMs: TIMEOUT_MS, retries: RETRIES }
    )

    return NextResponse.json({ outline: parseOutline(getGeminiText(body)) })
  } catch (error) {
    if (!(error instanceof GeminiLimitError)) {
      console.error('Erro ao recortar a embalagem:', error)
    }
    return NextResponse.json({ outline: null })
  }
}
