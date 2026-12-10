import { guessCategory, tidyProductText } from '@/lib/catalog'
import { PRODUCT_CATEGORIES, type ProductCategoryId } from '@/lib/category'

// Caixa do produto na foto, em frações (0 a 1) da largura e da altura
export interface ProductBox {
  top: number
  left: number
  bottom: number
  right: number
}

// Contorno da embalagem na foto: pontos em frações (0 a 1) da largura e da altura
export type ProductOutline = { x: number; y: number }[]

// O que a IA leu na foto da embalagem
export interface RecognizedProduct {
  name: string
  brand: string | null
  category: ProductCategoryId | null
  box: ProductBox | null
}

const CATEGORY_IDS = new Set<string>(PRODUCT_CATEGORIES.map(category => category.id))

export const RECOGNITION_PROMPT = `Você recebe a foto de um produto de skincare ou cosmético. Leia o rótulo e preencha:
- found: true só se a foto mostra um produto com marca ou nome legível.
- brand: a marca como está impressa (ex.: CeraVe), sem o nome do produto.
- name: o nome do produto, em português se o rótulo tiver, sem a marca e sem o volume (ex.: Gel de Limpeza Espumante).
- category: o id da categoria que melhor descreve o produto, ou null se nenhuma servir. Ids: ${PRODUCT_CATEGORIES.map(({ id, label }) => `${id} (${label})`).join(', ')}.
- box: a caixa do produto inteiro na foto, como [ymin, xmin, ymax, xmax] de 0 a 1000.
Não invente: o que não der para ler fica null.`

// Formato da resposta pedido ao Gemini (subconjunto do OpenAPI que ele aceita)
export const RECOGNITION_SCHEMA = {
  type: 'OBJECT',
  properties: {
    found: { type: 'BOOLEAN' },
    brand: { type: 'STRING', nullable: true },
    name: { type: 'STRING', nullable: true },
    category: {
      type: 'STRING',
      nullable: true,
      enum: PRODUCT_CATEGORIES.map(category => category.id)
    },
    box: { type: 'ARRAY', nullable: true, items: { type: 'INTEGER' } }
  },
  required: ['found', 'brand', 'name', 'category', 'box'],
  propertyOrdering: ['found', 'brand', 'name', 'category', 'box']
}

function asText(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

// [ymin, xmin, ymax, xmax] de 0 a 1000 -> frações; null se a caixa não fizer sentido
function parseBox(value: unknown): ProductBox | null {
  if (!Array.isArray(value) || value.length !== 4) return null
  if (!value.every(item => typeof item === 'number' && Number.isFinite(item))) return null

  const [top, left, bottom, right] = (value as number[]).map(
    item => Math.min(1000, Math.max(0, item)) / 1000
  )
  return bottom > top && right > left ? { top, left, bottom, right } : null
}

// Texto da primeira resposta do Gemini (generateContent), ou null
export function getGeminiText(body: unknown) {
  const parts = (
    body as {
      candidates?: { content?: { parts?: { text?: unknown }[] } }[]
    } | null
  )?.candidates?.[0]?.content?.parts
  if (!Array.isArray(parts)) return null

  const text = parts.map(part => (typeof part.text === 'string' ? part.text : '')).join('')
  return text.trim() || null
}

// JSON que o Gemini devolveu para a foto -> produto, ou null se não leu nada
export function parseRecognition(text: string | null): RecognizedProduct | null {
  if (!text) return null

  let body: Record<string, unknown>
  try {
    body = JSON.parse(text)
  } catch {
    return null
  }
  if (!body || typeof body !== 'object' || body.found === false) return null

  const name = asText(body.name)
  if (!name) return null

  const brand = asText(body.brand)
  const category =
    typeof body.category === 'string' && CATEGORY_IDS.has(body.category)
      ? (body.category as ProductCategoryId)
      : guessCategory([name])

  return {
    name: tidyProductText(name),
    brand: brand ? tidyProductText(brand) : null,
    category,
    box: parseBox(body.box)
  }
}

// Recorte quadrado em volta do produto, com uma margem, para a capa. Em pixels
// da foto e sempre dentro dela
export function getCropRect(
  box: ProductBox,
  width: number,
  height: number,
  margin = 0.08
) {
  const boxWidth = (box.right - box.left) * width
  const boxHeight = (box.bottom - box.top) * height
  const size = Math.round(
    Math.min(width, height, Math.max(boxWidth, boxHeight) * (1 + margin * 2))
  )

  const centerX = ((box.left + box.right) / 2) * width
  const centerY = ((box.top + box.bottom) / 2) * height
  const x = Math.round(Math.min(width - size, Math.max(0, centerX - size / 2)))
  const y = Math.round(Math.min(height - size, Math.max(0, centerY - size / 2)))

  return { x, y, size }
}

// O modelo de robótica do Gemini devolve contornos detalhados (os modelos de
// texto não fazem segmentação). Em teste em 10/12/2026, ~10 s por foto
export const SEGMENTATION_MODEL = 'gemini-robotics-er-2-preview'

export const SEGMENTATION_PROMPT =
  'Segment the skincare product package (the whole package including its cap, excluding hands and background). Return JSON: {"box_2d":[ymin,xmin,ymax,xmax],"outline":[[y,x],...]} with a precise closed outline of the package following its edges, 60 to 100 points in clockwise order, coordinates normalized 0-1000.'

const MIN_OUTLINE_POINTS = 8
// Contorno menor que isso (em fração da foto) é engano
const MIN_OUTLINE_AREA = 0.01

function getOutlineBounds(outline: ProductOutline) {
  const xs = outline.map(point => point.x)
  const ys = outline.map(point => point.y)
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys)
  }
}

// { outline: [[y, x], ...] } de 0 a 1000 -> pontos em frações; null se não
// formar uma embalagem
export function parseOutline(text: string | null): ProductOutline | null {
  if (!text) return null
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return null
  }

  const raw = (Array.isArray(body) ? body[0] : body) as { outline?: unknown } | undefined
  if (!raw || !Array.isArray(raw.outline)) return null

  const outline = raw.outline
    .filter(
      (point): point is [number, number] =>
        Array.isArray(point) &&
        point.length === 2 &&
        point.every(value => typeof value === 'number' && Number.isFinite(value))
    )
    .map(([y, x]) => ({
      x: Math.min(1000, Math.max(0, x)) / 1000,
      y: Math.min(1000, Math.max(0, y)) / 1000
    }))
  if (outline.length < MIN_OUTLINE_POINTS) return null

  const bounds = getOutlineBounds(outline)
  const area = (bounds.right - bounds.left) * (bounds.bottom - bounds.top)
  return area >= MIN_OUTLINE_AREA ? outline : null
}

// Quadrado em volta do contorno, com margem, em pixels da foto. Pode passar da
// borda da foto: a capa recortada tem fundo branco
export function getCutoutRect(
  outline: ProductOutline,
  width: number,
  height: number,
  margin = 0.1
) {
  const bounds = getOutlineBounds(outline)
  const boxWidth = (bounds.right - bounds.left) * width
  const boxHeight = (bounds.bottom - bounds.top) * height
  const size = Math.round(Math.max(boxWidth, boxHeight) * (1 + margin * 2))

  const centerX = ((bounds.left + bounds.right) / 2) * width
  const centerY = ((bounds.top + bounds.bottom) / 2) * height
  return {
    x: Math.round(centerX - size / 2),
    y: Math.round(centerY - size / 2),
    size
  }
}

// Só endereços https com nome de domínio público: o servidor não deve buscar
// páginas da rede interna (IPs, localhost) a partir de links vindos de fora
export function isSafePublicUrl(value: string) {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }

  const host = url.hostname.toLowerCase()
  return (
    url.protocol === 'https:' &&
    host.includes('.') &&
    !host.endsWith('.local') &&
    !host.endsWith('.internal') &&
    !/^[\d.]+$/.test(host) &&
    !host.startsWith('[')
  )
}

// Imagem de produto achada pela busca de imagens (Serper / Google Imagens)
interface WebImage {
  imageUrl: string
  thumbnailUrl: string
}

const MAX_WEB_IMAGES = 8
// Menor que isso fica borrado como capa
const MIN_WEB_IMAGE_SIDE = 400

// Sites em Next.js servem a foto por um proxy (/_next/image?url=…) que recusa
// acesso direto: usa o endereço original que vai dentro dele
function unwrapImageProxy(value: string) {
  try {
    const url = new URL(value)
    const inner = url.pathname.endsWith('/_next/image') ? url.searchParams.get('url') : null
    return inner && inner.startsWith('https://') ? inner : value
  } catch {
    return value
  }
}

// Campos de cada serviço de busca de imagens, no formato de cada um
interface ImageFields {
  imageUrl: unknown
  thumbnailUrl: unknown
  width: unknown
  height: unknown
}

// Candidatas com endereço seguro e tamanho de capa
function toWebImages(items: unknown, read: (item: Record<string, unknown>) => ImageFields) {
  if (!Array.isArray(items)) return []

  return items
    .flatMap(item => {
      const fields = read((item ?? {}) as Record<string, unknown>)
      const rawUrl = asText(fields.imageUrl)
      const imageUrl = rawUrl && unwrapImageProxy(rawUrl)
      const thumbnailUrl = asText(fields.thumbnailUrl)
      if (!imageUrl || !thumbnailUrl) return []
      if (!isSafePublicUrl(imageUrl) || !isSafePublicUrl(thumbnailUrl)) return []
      if (Math.min(Number(fields.width), Number(fields.height)) < MIN_WEB_IMAGE_SIDE) return []
      return [{ imageUrl, thumbnailUrl }]
    })
    .slice(0, MAX_WEB_IMAGES)
}

// Resposta do Serper (serper.dev/images)
export function parseWebImages(body: unknown): WebImage[] {
  return toWebImages((body as { images?: unknown } | null)?.images, image => ({
    imageUrl: image.imageUrl,
    thumbnailUrl: image.thumbnailUrl,
    width: image.imageWidth,
    height: image.imageHeight
  }))
}

// Resposta da SerpApi (engine google_images), reserva quando o Serper acaba
export function parseSerpApiImages(body: unknown): WebImage[] {
  return toWebImages((body as { images_results?: unknown } | null)?.images_results, image => ({
    imageUrl: image.original,
    thumbnailUrl: image.thumbnail,
    width: image.original_width,
    height: image.original_height
  }))
}

export const PHOTO_CHOICE_PROMPT = `A primeira imagem é a foto que a pessoa tirou do produto dela. As seguintes são candidatas achadas na internet, numeradas a partir de 1.
Avalie cada candidata separadamente e preencha um item por candidata, com o número dela:
- sameProduct: é exatamente o mesmo produto da foto da pessoa (mesma marca, linha e versão, como fragrância, cor e tipo; o tamanho pode variar)? Na dúvida, false.
- overlayText: tem qualquer texto que não seja o rótulo impresso na própria embalagem (títulos, benefícios, preço, selos, balões, avisos, logotipo solto)?
- plainBackground: o fundo é branco, cinza ou de uma cor lisa, sem cenário (foto de catálogo de loja)?
- handsOrPeople: aparecem mãos ou pessoas?
- multipleProducts: aparece mais de uma embalagem, kit ou montagem?
- beauty: de 1 a 5, quão bonita fica como capa: foto ambientada e editorial, com a embalagem em destaque num cenário (cor, textura, luz, frutas, folhas, água, superfícies).`

export const PHOTO_CHOICE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    candidates: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          number: { type: 'INTEGER' },
          sameProduct: { type: 'BOOLEAN' },
          overlayText: { type: 'BOOLEAN' },
          plainBackground: { type: 'BOOLEAN' },
          handsOrPeople: { type: 'BOOLEAN' },
          multipleProducts: { type: 'BOOLEAN' },
          beauty: { type: 'INTEGER' }
        },
        required: [
          'number',
          'sameProduct',
          'overlayText',
          'plainBackground',
          'handsOrPeople',
          'multipleProducts',
          'beauty'
        ],
        propertyOrdering: [
          'number',
          'sameProduct',
          'overlayText',
          'plainBackground',
          'handsOrPeople',
          'multipleProducts',
          'beauty'
        ]
      }
    }
  },
  required: ['candidates']
}

// Avaliação de cada candidata -> índices das que servem (mesmo produto, sem
// texto, mãos ou montagem): primeiro as fotos ambientadas, depois as de fundo
// liso, cada grupo da mais bonita para a menos bonita
export function parsePhotoChoices(text: string | null, count: number): number[] {
  if (!text) return []
  let candidates: unknown
  try {
    candidates = (JSON.parse(text) as { candidates?: unknown }).candidates
  } catch {
    return []
  }
  if (!Array.isArray(candidates)) return []

  const approved = new Map<number, { plain: boolean; beauty: number }>()
  for (const item of candidates) {
    const rating = item as Record<string, unknown>
    const number = rating.number
    if (typeof number !== 'number' || !Number.isInteger(number) || number < 1 || number > count) {
      continue
    }
    const clean =
      rating.sameProduct === true &&
      rating.overlayText === false &&
      rating.handsOrPeople === false &&
      rating.multipleProducts === false
    const beauty = typeof rating.beauty === 'number' ? rating.beauty : 0
    if (clean && !approved.has(number)) {
      approved.set(number, { plain: rating.plainBackground !== false, beauty })
    }
  }

  return [...approved.entries()]
    .sort(
      ([numberA, a], [numberB, b]) =>
        Number(a.plain) - Number(b.plain) || b.beauty - a.beauty || numberA - numberB
    )
    .map(([number]) => number - 1)
}

// Conferência final, na foto em tamanho real: na miniatura o texto escapa
export const PHOTO_CHECK_PROMPT =
  'Esta imagem vai ser a capa de um produto. Responda: overlayText = tem qualquer texto que não seja o rótulo impresso na própria embalagem (títulos, benefícios, preço, selos, balões, avisos, logotipo solto)? productProminent = a embalagem é a protagonista da imagem, sem mãos nem pessoas (pode estar parcialmente cortada pelo enquadramento)?'

export const PHOTO_CHECK_SCHEMA = {
  type: 'OBJECT',
  properties: {
    overlayText: { type: 'BOOLEAN' },
    productProminent: { type: 'BOOLEAN' }
  },
  required: ['overlayText', 'productProminent']
}

export function parsePhotoCheck(text: string | null) {
  if (!text) return false
  try {
    const check = JSON.parse(text) as { overlayText?: unknown; productProminent?: unknown }
    return check.overlayText === false && check.productProminent === true
  } catch {
    return false
  }
}
