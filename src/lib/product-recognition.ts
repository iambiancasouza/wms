import { guessCategory, tidyProductText } from '@/lib/catalog'
import { PRODUCT_CATEGORIES, type ProductCategoryId } from '@/lib/category'

// Caixa do produto na foto, em frações (0 a 1) da largura e da altura
export interface ProductBox {
  top: number
  left: number
  bottom: number
  right: number
}

// O que a IA leu na foto da embalagem
export interface RecognizedProduct {
  // Nome curto (até 4 palavras), o que aparece e é salvo
  name: string
  // Nome completo do rótulo, para a busca da foto achar o produto certo
  fullName: string
  brand: string | null
  category: ProductCategoryId | null
  box: ProductBox | null
}

const CATEGORY_IDS = new Set<string>(PRODUCT_CATEGORIES.map(category => category.id))

export const RECOGNITION_PROMPT = `Você recebe a foto de um produto de skincare ou cosmético. Leia o rótulo e preencha:
- found: true só se a foto mostra um produto com marca ou nome legível.
- brand: a marca como está impressa (ex.: CeraVe), sem o nome do produto.
- product_type: o que o produto é, pelo texto descritivo da embalagem (ex.: Body Splash, Sérum, Protetor Solar, Hidratante Corporal, Gel de Limpeza). O título grande muitas vezes é só o nome da linha ou da fragrância (ex.: "Cuide-se Bem Boa Noite"); nesse caso o tipo está no texto menor (ex.: "body splash desodorante colônia" -> Body Splash).
- full_name: o nome completo do produto, começando pelo tipo e seguido da linha e da variante, em português se o rótulo tiver, sem a marca e sem o volume (ex.: Body Splash Cuide-se Bem Boa Noite; Creme Calmante Multirreparador CM-01).
- name: o mesmo nome encurtado para no máximo 4 palavras, começando pelo tipo e completando com o que mais distingue o produto (ex.: Body Splash Boa Noite; Creme Calmante Multirreparador).
- category: o id da categoria que melhor descreve o produto, ou null se nenhuma servir. Ids: ${PRODUCT_CATEGORIES.map(({ id, label }) => `${id} (${label})`).join(', ')}.
- box: a caixa do produto inteiro na foto, como [ymin, xmin, ymax, xmax] de 0 a 1000.
Não invente: o que não der para ler fica null.`

// Formato da resposta pedido ao Gemini (subconjunto do OpenAPI que ele aceita)
export const RECOGNITION_SCHEMA = {
  type: 'OBJECT',
  properties: {
    found: { type: 'BOOLEAN' },
    brand: { type: 'STRING', nullable: true },
    product_type: { type: 'STRING', nullable: true },
    full_name: { type: 'STRING', nullable: true },
    name: { type: 'STRING', nullable: true },
    category: {
      type: 'STRING',
      nullable: true,
      enum: PRODUCT_CATEGORIES.map(category => category.id)
    },
    box: { type: 'ARRAY', nullable: true, items: { type: 'INTEGER' } }
  },
  required: ['found', 'brand', 'product_type', 'full_name', 'name', 'category', 'box'],
  propertyOrdering: ['found', 'brand', 'product_type', 'full_name', 'name', 'category', 'box']
}

const MAX_NAME_WORDS = 4

// Garante o limite mesmo se a IA mandar um nome mais longo
function shortenName(name: string) {
  return name.split(' ').slice(0, MAX_NAME_WORDS).join(' ')
}

function asText(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

function comparable(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

// O título do rótulo nem sempre diz o que o produto é ("Cuide-se Bem Boa Noite" é um body splash): põe o tipo na frente quando o nome não o traz
function withType(name: string, type: string | null) {
  if (!type || comparable(name).includes(comparable(type))) return name
  return `${type} ${name}`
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

  const type = asText(body.product_type)
  const readName = asText(body.full_name) ?? asText(body.name)
  if (!readName) return null
  const fullName = withType(readName, type)
  const name = withType(asText(body.name) ?? readName, type)

  const brand = asText(body.brand)
  const category =
    typeof body.category === 'string' && CATEGORY_IDS.has(body.category)
      ? (body.category as ProductCategoryId)
      : guessCategory([fullName])

  return {
    name: shortenName(tidyProductText(name)),
    fullName: tidyProductText(fullName),
    brand: brand ? tidyProductText(brand) : null,
    category,
    box: parseBox(body.box)
  }
}

// Só endereços https com nome de domínio público: o servidor não deve buscar páginas da rede interna (IPs, localhost) a partir de links vindos de fora 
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
    !isNumericAddress(host) &&
    !host.startsWith('[')
  )
}

// Endereço feito só de números e pontos, ou seja, um IP (ex.: 192.168.0.1)
function isNumericAddress(host: string) {
  const allowed = '0123456789.'
  return host.length > 0 && [...host].every(char => allowed.includes(char))
}

// Imagem de produto achada pela busca de imagens (Serper / Google Imagens)
interface WebImage {
  imageUrl: string
  thumbnailUrl: string
}

const MAX_WEB_IMAGES = 8
// Menor que isso fica borrado como capa
const MIN_WEB_IMAGE_SIDE = 400

// Sites em Next.js servem a foto por um proxy (/_next/image?url=…) que recusa acesso direto: usa o endereço original que vai dentro dele 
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

// Avaliação de cada candidata -> índices das que servem (mesmo produto, sem texto, mãos ou montagem): primeiro as fotos ambientadas, depois as de fundo liso, cada grupo da mais bonita para a menos bonita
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
