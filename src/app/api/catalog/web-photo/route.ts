import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  getGeminiText,
  isSafePublicUrl,
  parsePhotoCheck,
  parsePhotoChoices,
  parseSerpApiImages,
  parseWebImages,
  PHOTO_CHECK_PROMPT,
  PHOTO_CHECK_SCHEMA,
  PHOTO_CHOICE_PROMPT,
  PHOTO_CHOICE_SCHEMA
} from '@/lib/product-recognition'
import { getRequestUser } from '../auth'
import { GeminiLimitError, generateContent } from '../gemini'

const SEARCH_TIMEOUT_MS = 6000
// A SerpApi pode levar ~12 s quando a busca não está em cache
const SERPAPI_TIMEOUT_MS = 15000
const FETCH_TIMEOUT_MS = 6000
// Miniatura que demora mais que isso fica de fora: não segura a resposta
const THUMBNAIL_TIMEOUT_MS = 2500
const MAX_REDIRECTS = 3
const MAX_PHOTO_BYTES = 4 * 1024 * 1024
const MAX_THUMBNAIL_BYTES = 300 * 1024
const MAX_IMAGE_BYTES = 3 * 1024 * 1024
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_TEXT_LENGTH = 120
const MAX_DOWNLOAD_TRIES = 3
const MAX_CANDIDATES = 10
// Miniaturas que o Gemini compara: menos imagens, resposta mais rápida
const MAX_CHOICES = 6
// Quando uma das buscas já trouxe fotos, a outra tem só mais isso para chegar
const SECOND_SEARCH_GRACE_MS = 1000

function cleanText(value: unknown) {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT_LENGTH)
}

// A cota gratuita da busca de imagens acabou (créditos do Serper, mês da SerpApi)
class SearchLimitError extends Error {}

// Depois de uma recusa do Serper (créditos acabaram, chave inválida), esta
// instância do servidor vai direto para a SerpApi por um tempo
const SERPER_PAUSE_MS = 60 * 60 * 1000
let serperPausedUntil = 0

// Busca de imagens do Google pelo Serper (serper.dev): 2.500 buscas grátis
async function searchSerper(query: string, apiKey: string) {
  const response = await fetch('https://google.serper.dev/images', {
    method: 'POST',
    headers: { 'X-API-KEY': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: query, gl: 'br', hl: 'pt-br', num: 10 }),
    signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS),
    cache: 'no-store'
  })
  if (response.status >= 400 && response.status < 500) {
    serperPausedUntil = Date.now() + SERPER_PAUSE_MS
    throw new SearchLimitError(`Serper respondeu ${response.status}`)
  }
  if (!response.ok) throw new Error(`Serper respondeu ${response.status}`)
  return parseWebImages(await response.json())
}

// Mesma busca pela SerpApi (serpapi.com): 250 buscas grátis por mês
async function searchSerpApi(query: string, apiKey: string) {
  const params = new URLSearchParams({
    engine: 'google_images',
    q: query,
    gl: 'br',
    hl: 'pt-br',
    api_key: apiKey
  })
  const response = await fetch(`https://serpapi.com/search.json?${params.toString()}`, {
    signal: AbortSignal.timeout(SERPAPI_TIMEOUT_MS),
    cache: 'no-store'
  })
  if (response.status === 429) throw new SearchLimitError('Buscas da SerpApi esgotadas')
  if (!response.ok) throw new Error(`SerpApi respondeu ${response.status}`)
  return parseSerpApiImages(await response.json())
}

// Serper primeiro; SerpApi quando ele recusa ou não está configurado
async function searchImages(query: string) {
  const serperKey = process.env.SERPER_API_KEY?.trim()
  const serpApiKey = process.env.SERPAPI_API_KEY?.trim()

  if (serperKey && Date.now() >= serperPausedUntil) {
    try {
      return await searchSerper(query, serperKey)
    } catch (error) {
      // Só a recusa (créditos, chave) vai para a SerpApi: depois de um Serper
      // lento, os até 15 s dela deixariam a resposta longa demais
      if (!serpApiKey || !(error instanceof SearchLimitError)) throw error
      console.warn('Serper recusou, usando a SerpApi:', error)
    }
  }
  if (!serpApiKey) {
    // O Serper está pausado porque recusou há pouco: os créditos acabaram
    if (serperKey) throw new SearchLimitError('Créditos do Serper esgotados')
    throw new Error('Nenhuma chave de busca de imagens configurada')
  }
  return searchSerpApi(query, serpApiKey)
}

// Espera as buscas, mas não a mais lenta: o Serper às vezes segura uma delas
// até o tempo limite. A que não chegou a tempo conta como falha
async function settleWithGrace<T>(searches: Promise<T>[]) {
  const settled = searches.map(search => Promise.allSettled([search]).then(([result]) => result))
  const firstSuccess = Promise.any(searches)
  const all = Promise.all(settled)
  await Promise.race([
    all,
    firstSuccess.then(() => new Promise(resolve => setTimeout(resolve, SECOND_SEARCH_GRACE_MS)))
  ]).catch(() => all)

  const late: PromiseSettledResult<T> = { status: 'rejected', reason: new Error('Busca lenta') }
  return Promise.all(settled.map(result => Promise.race([result, Promise.resolve(late)])))
}

// Baixa uma imagem seguindo redirecionamentos e conferindo cada endereço: um
// link externo não pode levar o servidor para a rede interna
async function fetchImage(url: string, maxBytes: number, timeoutMs = FETCH_TIMEOUT_MS) {
  let current = url
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (!isSafePublicUrl(current)) return null

    const response = await fetch(current, {
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store',
      headers: { 'User-Agent': 'Mozilla/5.0 (WMS skincare tracker)' }
    })

    const location = response.headers.get('location')
    if (response.status >= 300 && response.status < 400 && location) {
      current = new URL(location, current).toString()
      continue
    }
    if (!response.ok) return null

    const contentType = response.headers.get('content-type')?.split(';')[0] ?? ''
    if (!IMAGE_TYPES.has(contentType)) return null
    if (Number(response.headers.get('content-length') ?? 0) > maxBytes) return null

    const bytes = await response.arrayBuffer()
    return bytes.byteLength > maxBytes ? null : { bytes, contentType }
  }
  return null
}

type ImageData = { bytes: ArrayBuffer; contentType: string }

function asInlineData(image: ImageData) {
  return {
    inlineData: {
      mimeType: image.contentType,
      data: Buffer.from(image.bytes).toString('base64')
    }
  }
}

// Na foto grande, confere que não há texto de propaganda: na miniatura ele
// escapa. Falha na conferência conta como reprovada
async function passesCheck(image: ImageData) {
  try {
    const body = await generateContent({
      contents: [{ role: 'user', parts: [asInlineData(image), { text: PHOTO_CHECK_PROMPT }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: PHOTO_CHECK_SCHEMA,
        temperature: 0
      }
    })
    return parsePhotoCheck(getGeminiText(body))
  } catch {
    return false
  }
}

// Foto do produto na internet, para a capa: a busca de imagens
// acha candidatas, o Gemini avalia cada uma contra a foto da pessoa e a
// escolhida passa por uma conferência na foto grande. Devolve a própria imagem;
// 204 quando nenhuma serve e 429 quando a cota gratuita (busca ou Gemini) acabou.
// Nada é guardado aqui: a foto só vai para a coleção quando a pessoa adiciona
// o produto, como qualquer outra foto
export async function POST(request: NextRequest) {
  const supabase = createAdminClient()
  const user = await getRequestUser(supabase, request)
  if (!user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const form = await request.formData().catch(() => null)
  const photo = form?.get('photo')
  const name = cleanText(form?.get('name'))
  const brand = cleanText(form?.get('brand'))
  if (
    !name ||
    !(photo instanceof File) ||
    !IMAGE_TYPES.has(photo.type) ||
    photo.size > MAX_PHOTO_BYTES
  ) {
    return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })
  }

  try {
    // A busca simples traz mais fotos de catálogo (fundo branco); "ambientada"
    // é como as lojas chamam a foto com cenário. As duas juntas, sem repetir
    const query = [brand, name].filter(Boolean).join(' ')
    const results = await settleWithGrace([
      searchImages(`${query} ambientada`),
      searchImages(query)
    ])
    const failures = results.flatMap(result => (result.status === 'rejected' ? [result.reason] : []))
    if (
      failures.length === results.length &&
      failures.some(reason => reason instanceof SearchLimitError)
    ) {
      return new NextResponse(null, { status: 429 })
    }

    const seen = new Set<string>()
    const found = results
      .flatMap(result => (result.status === 'fulfilled' ? result.value : []))
      .filter(image => !seen.has(image.imageUrl) && seen.add(image.imageUrl))
      .slice(0, MAX_CANDIDATES)

    // Miniaturas (pequenas e rápidas) para o Gemini comparar com a foto
    const thumbnails = await Promise.all(
      found.map(image => fetchImage(image.thumbnailUrl, MAX_THUMBNAIL_BYTES, THUMBNAIL_TIMEOUT_MS).catch(() => null))
    )
    const candidates = found.flatMap((image, index) => {
      const thumbnail = thumbnails[index]
      return thumbnail ? [{ image, thumbnail }] : []
    }).slice(0, MAX_CHOICES)
    if (candidates.length === 0) return new NextResponse(null, { status: 204 })

    const choiceBody = await generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            asInlineData({ bytes: await photo.arrayBuffer(), contentType: photo.type }),
            ...candidates.map(candidate => asInlineData(candidate.thumbnail)),
            { text: PHOTO_CHOICE_PROMPT }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: PHOTO_CHOICE_SCHEMA,
        temperature: 0
      }
    })
    // Da mais bonita para a menos: se o site recusar o download ou a foto
    // grande tiver texto, tenta a próxima
    const choices = parsePhotoChoices(getGeminiText(choiceBody), candidates.length)
    // Baixa as primeiras de uma vez; a conferência (que gasta cota do Gemini)
    // continua uma por vez, na ordem
    const downloads = choices
      .slice(0, MAX_DOWNLOAD_TRIES)
      .map(choice =>
        fetchImage(candidates[choice].image.imageUrl, MAX_IMAGE_BYTES).catch(() => null)
      )
    for (const download of downloads) {
      const full = await download
      if (full && (await passesCheck(full))) {
        return new NextResponse(full.bytes, {
          headers: { 'Content-Type': full.contentType, 'Cache-Control': 'no-store' }
        })
      }
    }
    return new NextResponse(null, { status: 204 })
  } catch (error) {
    if (error instanceof GeminiLimitError) return new NextResponse(null, { status: 429 })
    console.error('Erro ao procurar a foto na internet:', error)
    return new NextResponse(null, { status: 204 })
  }
}
