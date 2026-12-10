import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  getGeminiText,
  parseRecognition,
  RECOGNITION_PROMPT,
  RECOGNITION_SCHEMA
} from '@/lib/product-recognition'
import { getRequestUser } from '../auth'
import { GeminiLimitError, generateContent } from '../gemini'

// O app já reduz a foto antes de enviar (~1024 px, algumas centenas de KB)
const MAX_PHOTO_BYTES = 4 * 1024 * 1024
const PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

// Lê a foto da embalagem com o Gemini: marca, nome, categoria e onde o produto
// está na foto. { product: null } quando não deu para ler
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
    const body = await generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: { mimeType: photo.type, data } },
            { text: RECOGNITION_PROMPT }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: RECOGNITION_SCHEMA,
        temperature: 0
      }
    })

    return NextResponse.json({ product: parseRecognition(getGeminiText(body)) })
  } catch (error) {
    if (error instanceof GeminiLimitError) {
      return NextResponse.json({ error: 'Limite atingido' }, { status: 429 })
    }
    console.error('Erro ao ler a foto do produto:', error)
    return NextResponse.json({ error: 'Não foi possível ler a foto' }, { status: 502 })
  }
}
