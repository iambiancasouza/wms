import { describe, expect, it } from 'vitest'
import {
  getCropRect,
  getCutoutRect,
  parseOutline,
  parsePhotoCheck,
  parsePhotoChoices,
  parseSerpApiImages,
  parseWebImages,
  getGeminiText,
  isSafePublicUrl,
  parseRecognition
} from '@/lib/product-recognition'

describe('getGeminiText', () => {
  it('junta o texto das partes da primeira resposta', () => {
    const body = {
      candidates: [{ content: { parts: [{ text: '{"found":' }, { text: 'true}' }] } }]
    }
    expect(getGeminiText(body)).toBe('{"found":true}')
  })

  it('devolve null sem resposta', () => {
    expect(getGeminiText({})).toBeNull()
    expect(getGeminiText(null)).toBeNull()
    expect(getGeminiText({ candidates: [{ content: { parts: [] } }] })).toBeNull()
  })
})

describe('parseRecognition', () => {
  it('lê nome, marca, categoria e caixa', () => {
    const text = JSON.stringify({
      found: true,
      brand: 'CERAVE',
      name: 'GEL DE LIMPEZA ESPUMANTE',
      category: 'limpeza',
      box: [100, 250, 900, 750]
    })
    expect(parseRecognition(text)).toEqual({
      name: 'Gel de Limpeza Espumante',
      brand: 'Cerave',
      category: 'limpeza',
      box: { top: 0.1, left: 0.25, bottom: 0.9, right: 0.75 }
    })
  })

  it('adivinha a categoria pelo nome quando a IA não manda uma válida', () => {
    const text = JSON.stringify({
      found: true,
      brand: 'La Roche-Posay',
      name: 'Protetor Solar FPS 60',
      category: 'inventada',
      box: null
    })
    expect(parseRecognition(text)?.category).toBe('protecao')
  })

  it('ignora caixa fora do formato ou invertida', () => {
    const base = { found: true, brand: null, name: 'Sérum', category: null }
    expect(parseRecognition(JSON.stringify({ ...base, box: [1, 2, 3] }))?.box).toBeNull()
    expect(
      parseRecognition(JSON.stringify({ ...base, box: [900, 100, 100, 900] }))?.box
    ).toBeNull()
  })

  it('limita a caixa à foto', () => {
    const text = JSON.stringify({
      found: true,
      brand: null,
      name: 'Sérum',
      category: null,
      box: [-20, 0, 1200, 500]
    })
    expect(parseRecognition(text)?.box).toEqual({ top: 0, left: 0, bottom: 1, right: 0.5 })
  })

  it('devolve null quando não leu um produto', () => {
    expect(parseRecognition(null)).toBeNull()
    expect(parseRecognition('não é json')).toBeNull()
    expect(parseRecognition(JSON.stringify({ found: false, name: 'X' }))).toBeNull()
    expect(parseRecognition(JSON.stringify({ found: true, name: '  ' }))).toBeNull()
  })
})

describe('getCropRect', () => {
  it('faz um quadrado com margem em volta do produto', () => {
    // Produto alto no meio de uma foto 1000x1000
    const rect = getCropRect({ top: 0.2, left: 0.4, bottom: 0.7, right: 0.6 }, 1000, 1000, 0.1)
    expect(rect).toEqual({ x: 200, y: 150, size: 600 })
  })

  it('não sai da foto perto das bordas', () => {
    const rect = getCropRect({ top: 0, left: 0, bottom: 0.3, right: 0.3 }, 800, 600)
    expect(rect.x).toBe(0)
    expect(rect.y).toBe(0)
    expect(rect.size).toBeLessThanOrEqual(600)
  })

  it('nunca passa do menor lado da foto', () => {
    const rect = getCropRect({ top: 0, left: 0, bottom: 1, right: 1 }, 1200, 900)
    expect(rect.size).toBe(900)
    expect(rect.y).toBe(0)
    expect(rect.x).toBeGreaterThanOrEqual(0)
    expect(rect.x + rect.size).toBeLessThanOrEqual(1200)
  })
})

describe('parseOutline', () => {
  const square = [
    [100, 200], [100, 400], [100, 600], [300, 600],
    [500, 600], [500, 400], [500, 200], [300, 200]
  ]

  it('converte [y, x] de 0 a 1000 em frações', () => {
    const outline = parseOutline(JSON.stringify({ box_2d: [100, 200, 500, 600], outline: square }))
    expect(outline).toHaveLength(8)
    expect(outline?.[0]).toEqual({ x: 0.2, y: 0.1 })
  })

  it('aceita a resposta em lista e limita os valores a 0–1000', () => {
    const outline = parseOutline(JSON.stringify([{ outline: [...square, [1200, -50]] }]))
    expect(outline?.at(-1)).toEqual({ x: 0, y: 1 })
  })

  it('recusa contornos com poucos pontos, minúsculos ou malformados', () => {
    expect(parseOutline(JSON.stringify({ outline: square.slice(0, 5) }))).toBeNull()
    expect(
      parseOutline(JSON.stringify({ outline: square.map(([y, x]) => [y / 100, x / 100]) }))
    ).toBeNull()
    expect(parseOutline(JSON.stringify({ outline: 'nada' }))).toBeNull()
    expect(parseOutline('não é json')).toBeNull()
    expect(parseOutline(null)).toBeNull()
  })
})

describe('getCutoutRect', () => {
  it('faz um quadrado com margem centrado na embalagem, podendo sair da foto', () => {
    const outline = [
      { x: 0.4, y: 0 },
      { x: 0.6, y: 0 },
      { x: 0.6, y: 1 },
      { x: 0.4, y: 1 }
    ]
    // Embalagem alta: 1000 px de altura -> lado 1200 px com 10% de margem
    expect(getCutoutRect(outline, 1000, 1000)).toEqual({ x: -100, y: -100, size: 1200 })
  })
})

describe('isSafePublicUrl', () => {
  it('aceita https com domínio', () => {
    expect(isSafePublicUrl('https://www.loja.com.br/produto')).toBe(true)
  })

  it('recusa http, IPs e nomes internos', () => {
    expect(isSafePublicUrl('http://loja.com.br')).toBe(false)
    expect(isSafePublicUrl('https://127.0.0.1/x')).toBe(false)
    expect(isSafePublicUrl('https://169.254.169.254/latest')).toBe(false)
    expect(isSafePublicUrl('https://localhost/x')).toBe(false)
    expect(isSafePublicUrl('https://[::1]/x')).toBe(false)
    expect(isSafePublicUrl('https://servidor.internal/x')).toBe(false)
    expect(isSafePublicUrl('não é url')).toBe(false)
  })
})

describe('parseWebImages', () => {
  const image = {
    imageUrl: 'https://loja.com.br/foto.jpg',
    thumbnailUrl: 'https://encrypted-tbn0.gstatic.com/images?q=1',
    imageWidth: 1000,
    imageHeight: 1000
  }

  it('mantém candidatas seguras e grandes o bastante', () => {
    expect(parseWebImages({ images: [image] })).toEqual([
      {
        imageUrl: 'https://loja.com.br/foto.jpg',
        thumbnailUrl: 'https://encrypted-tbn0.gstatic.com/images?q=1'
      }
    ])
  })

  it('descarta imagens pequenas, sem https ou sem miniatura', () => {
    expect(
      parseWebImages({
        images: [
          { ...image, imageWidth: 256, imageHeight: 256 },
          { ...image, imageUrl: 'http://loja.com.br/foto.jpg' },
          { ...image, imageUrl: 'https://192.168.0.1/foto.jpg' },
          { ...image, thumbnailUrl: undefined }
        ]
      })
    ).toEqual([])
    expect(parseWebImages({})).toEqual([])
    expect(parseWebImages(null)).toEqual([])
  })

  it('usa o endereço original de fotos servidas pelo proxy do Next.js', () => {
    const [candidate] = parseWebImages({
      images: [
        {
          ...image,
          imageUrl:
            'https://www.drogasil.com.br/_next/image?url=https%3A%2F%2Fcdn.raia.io%2Fimages%2F1.webp&w=3840&q=50'
        }
      ]
    })
    expect(candidate.imageUrl).toBe('https://cdn.raia.io/images/1.webp')
  })

  it('limita a 8 candidatas', () => {
    expect(parseWebImages({ images: Array(12).fill(image) })).toHaveLength(8)
  })
})

describe('parseSerpApiImages', () => {
  it('lê o formato da SerpApi (google_images)', () => {
    expect(
      parseSerpApiImages({
        images_results: [
          {
            original: 'https://loja.com.br/foto.jpg',
            thumbnail: 'https://serpapi.com/searches/abc/images/1.jpeg',
            original_width: 900,
            original_height: 1200,
            link: 'https://www.loja.com.br/produto'
          },
          {
            original: 'https://loja.com.br/pequena.jpg',
            thumbnail: 'https://serpapi.com/searches/abc/images/2.jpeg',
            original_width: 200,
            original_height: 200
          }
        ]
      })
    ).toEqual([
      {
        imageUrl: 'https://loja.com.br/foto.jpg',
        thumbnailUrl: 'https://serpapi.com/searches/abc/images/1.jpeg'
      }
    ])
    expect(parseSerpApiImages({})).toEqual([])
  })
})

describe('parsePhotoChoices', () => {
  const rating = (number: number, changes: Record<string, unknown> = {}) => ({
    number,
    sameProduct: true,
    overlayText: false,
    plainBackground: false,
    handsOrPeople: false,
    multipleProducts: false,
    beauty: 3,
    ...changes
  })
  const reply = (...candidates: object[]) => JSON.stringify({ candidates })

  it('ordena as aprovadas da mais bonita para a menos bonita', () => {
    expect(
      parsePhotoChoices(reply(rating(1, { beauty: 2 }), rating(2, { beauty: 5 }), rating(3)), 3)
    ).toEqual([1, 2, 0])
  })

  it('descarta outro produto, texto, mãos e montagens', () => {
    expect(
      parsePhotoChoices(
        reply(
          rating(1, { sameProduct: false }),
          rating(2, { overlayText: true }),
          rating(3, { handsOrPeople: true }),
          rating(4, { multipleProducts: true }),
          rating(5)
        ),
        5
      )
    ).toEqual([4])
  })

  it('põe as fotos de fundo liso depois das ambientadas, mesmo mais bonitas', () => {
    expect(
      parsePhotoChoices(
        reply(
          rating(1, { plainBackground: true, beauty: 5 }),
          rating(2, { beauty: 2 }),
          rating(3, { plainBackground: true, beauty: 3 })
        ),
        3
      )
    ).toEqual([1, 0, 2])
  })

  it('ignora números inventados, repetidos ou resposta quebrada', () => {
    expect(parsePhotoChoices(reply(rating(9), rating(0), rating(2), rating(2)), 3)).toEqual([1])
    expect(parsePhotoChoices('{"candidates": 1}', 3)).toEqual([])
    expect(parsePhotoChoices('nada', 3)).toEqual([])
    expect(parsePhotoChoices(null, 3)).toEqual([])
  })
})

describe('parsePhotoCheck', () => {
  it('aprova só sem texto e com o produto em destaque', () => {
    expect(parsePhotoCheck('{"overlayText": false, "productProminent": true}')).toBe(true)
    expect(parsePhotoCheck('{"overlayText": true, "productProminent": true}')).toBe(false)
    expect(parsePhotoCheck('{"overlayText": false, "productProminent": false}')).toBe(false)
    expect(parsePhotoCheck('{}')).toBe(false)
    expect(parsePhotoCheck(null)).toBe(false)
  })
})
