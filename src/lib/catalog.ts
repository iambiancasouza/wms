import { normalizeCategoryKey, type ProductCategoryId } from '@/lib/category'

// Produto encontrado pelo código de barras, no formato que o app usa.
// `imageUrl` é a foto de origem (externa) ou a cópia já guardada no Storage
export interface CatalogProduct {
  barcode: string
  name: string
  brand: string | null
  category: ProductCategoryId | null
  imageUrl: string | null
}

export type CatalogSource = 'openbeautyfacts' | 'si5' | 'usuario'

// Só dígitos, sem espaços ou traços. UPC-A (12 dígitos, produtos americanos)
// vira EAN-13 com um 0 na frente: é o mesmo código, no formato que as bases usam
export function normalizeBarcode(value: string) {
  const digits = value.replace(/\D/g, '')
  return digits.length === 12 ? `0${digits}` : digits
}

// EAN-8, UPC-A (12), EAN-13 e GTIN-14, conferindo o dígito verificador: uma
// leitura borrada da câmera costuma errar um dígito e falhar nesta conta
export function isValidBarcode(value: string) {
  if (!/^(\d{8}|\d{12,14})$/.test(value)) return false

  const digits = value.split('').map(Number)
  const checkDigit = digits.pop()!
  const sum = digits
    .reverse()
    .reduce((total, digit, index) => total + digit * (index % 2 === 0 ? 3 : 1), 0)

  return (10 - (sum % 10)) % 10 === checkDigit
}

// A ordem importa: o primeiro grupo que casar define a categoria, então os mais
// específicos vêm antes (ex.: "gel de limpeza com ácido" é limpeza, não
// tratamento; "protetor labial" é labial)
const CATEGORY_RULES: [ProductCategoryId, RegExp][] = [
  ['tretinoina', /\btretinoin/],
  ['acido_azelaico', /\bazela/],
  ['labios', /\b(labial|labios?|lip|lips|lip balms?)\b/],
  ['olhos', /\b(olhos?|olheiras?|palpebras?|eyes?|eye creams?)\b/],
  [
    'protecao',
    /\b(protetor|protetores|fps|spf|sunscreens?|sun protection|solar|bloqueador)\b/
  ],
  // "Máscara para cílios" é maquiagem, não máscara facial
  ['mascara', /\b(mascara(?! (de |para )?cilios)|masks?)\b/],
  [
    'limpeza',
    /\b(sabonete|limpeza|limpador|cleansers?|cleansing|micelar|micellar|demaquilante|make up removers?|face cleansers?)\b/
  ],
  ['tonico', /\b(tonico|toners?|essence|essencia|lotion tonique)\b/],
  ['antioxidante', /\b(vitamina c|vitamin c|antioxidante|antioxidant|ferulico|ferulic)\b/],
  ['barreira', /\b(barreira|barrier|reparador|reparadora|repair|cicaplast|cicatricure)\b/],
  ['corporal', /\b(corporal|corpo|body|maos|hands?)\b/],
  [
    'tratamento',
    /\b(serum|retinol|retinal|niacinamida|niacinamide|acido|acid|peeling|anti idade|anti aging|antissinais|anti rugas|clareador|antiacne|anti acne)\b/
  ],
  [
    'hidratacao',
    /\b(hidratante|hidratacao|moisturi[sz]ers?|moisturi[sz]ing|creme|cream|hydrating|locao|lotion|gel creme)\b/
  ]
]

// Palpite de categoria a partir de nome, tags e descrições vindas das APIs.
// null quando nada bate: a pessoa escolhe na tela de confirmação
export function guessCategory(texts: (string | null | undefined)[]) {
  const text = texts
    .filter(Boolean)
    .map(value =>
      normalizeCategoryKey(value)
        // Tags do Open Beauty Facts vêm como "en:face-cleansers"
        .replace(/\b[a-z]{2}:/g, ' ')
        .replace(/[^a-z0-9]+/g, ' ')
    )
    .join(' ')

  if (!text.trim()) return null
  return CATEGORY_RULES.find(([, pattern]) => pattern.test(text))?.[0] ?? null
}

// Bases brasileiras costumam devolver tudo em maiúsculas ("SABONETE LIQUIDO
// CERAVE 473ML"): passa para maiúscula só a primeira letra de cada palavra,
// mantendo unidades e siglas curtas como vieram
export function tidyProductText(value: string) {
  const text = value.replace(/\s+/g, ' ').trim()
  if (!text || text !== text.toUpperCase()) return text

  return text
    .toLowerCase()
    .split(' ')
    .map(word => {
      if (/\d/.test(word)) return word.toUpperCase().replace(/(\d)(ML|G|KG|L)$/, (_, d, u) => d + u.toLowerCase())
      if (/^(fps|spf|uv|uva|uvb)$/.test(word)) return word.toUpperCase()
      if (/^(de|da|do|das|dos|e|com|para|em)$/.test(word)) return word
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(' ')
    .replace(/^./, first => first.toUpperCase())
}

function asText(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

// Resposta de https://world.openbeautyfacts.org/api/v2/product/<código>.json
export function parseOpenBeautyFacts(
  barcode: string,
  body: unknown
): CatalogProduct | null {
  const product = (body as { product?: Record<string, unknown> } | null)?.product
  if (!product) return null

  const name =
    asText(product.product_name_pt) ??
    asText(product.product_name) ??
    asText(product.generic_name)
  if (!name) return null

  // "CeraVe, L'Oréal" -> primeira marca da lista
  const brand = asText(product.brands)?.split(',')[0].trim() || null
  const tags = Array.isArray(product.categories_tags)
    ? product.categories_tags.filter((tag): tag is string => typeof tag === 'string')
    : []

  return {
    barcode,
    name: tidyProductText(name),
    brand: brand ? tidyProductText(brand) : null,
    category: guessCategory([name, ...tags]),
    imageUrl: asText(product.image_front_url) ?? asText(product.image_url)
  }
}

// Resposta de https://global.si5.com.br/api/produtos/<código>
export function parseSi5(barcode: string, body: unknown): CatalogProduct | null {
  const product = body as {
    produto?: unknown
    marca?: unknown
    categoria?: unknown
    imagem_url?: unknown
  } | null

  const name = asText(product?.produto)
  if (!name) return null

  const brand = asText(product?.marca)

  return {
    barcode,
    name: tidyProductText(name),
    brand: brand ? tidyProductText(brand) : null,
    // A categoria do SI5 erra bastante (tônico como "Máscara De Tratamento"):
    // só vale quando o nome não diz nada
    category: guessCategory([name]) ?? guessCategory([asText(product?.categoria)]),
    imageUrl: asText(product?.imagem_url)
  }
}
