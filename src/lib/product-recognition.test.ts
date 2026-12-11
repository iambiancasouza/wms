import { describe, expect, it } from 'vitest'
import {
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
      name: 'GEL DE LIMPEZA FACIAL ESPUMANTE',
      category: 'limpeza',
      box: [100, 250, 900, 750]
    })
    expect(parseRecognition(text)).toEqual({
      name: 'Gel de Limpeza Facial',
      fullName: 'Gel de Limpeza Facial Espumante',
      brand: 'Cerave',
      category: 'limpeza',
      box: { top: 0.1, left: 0.25, bottom: 0.9, right: 0.75 }
    })
  })

  it('usa o nome curto da IA e guarda o completo para a busca', () => {
    const text = JSON.stringify({
      found: true,
      brand: 'Principia',
      full_name: 'Creme Calmante Multirreparador CM-01',
      name: 'Creme Calmante Multirreparador',
      category: 'barreira',
      box: null
    })
    expect(parseRecognition(text)).toMatchObject({
      name: 'Creme Calmante Multirreparador',
      fullName: 'Creme Calmante Multirreparador CM-01'
    })
  })

  it('corta o nome em 4 palavras quando a IA manda mais', () => {
    const text = JSON.stringify({
      found: true,
      brand: null,
      name: 'Vinoperfect Sérum Éclat Anti-Taches Intense',
      category: null,
      box: null
    })
    expect(parseRecognition(text)).toMatchObject({
      name: 'Vinoperfect Sérum Éclat Anti-Taches',
      fullName: 'Vinoperfect Sérum Éclat Anti-Taches Intense'
    })
  })

  it('põe o tipo do produto na frente quando o título é só a linha', () => {
    const text = JSON.stringify({
      found: true,
      brand: "O Boticário",
      product_type: 'Body Splash',
      full_name: 'Cuide-se Bem Boa Noite',
      name: 'Cuide-se Bem Boa Noite',
      category: null,
      box: null
    })
    expect(parseRecognition(text)).toMatchObject({
      name: 'Body Splash Cuide-se Bem',
      fullName: 'Body Splash Cuide-se Bem Boa Noite'
    })
  })

  it('não repete o tipo que já está no nome', () => {
    const text = JSON.stringify({
      found: true,
      brand: null,
      product_type: 'body splash',
      full_name: 'Body Splash Cuide-se Bem Boa Noite',
      name: 'Body Splash Boa Noite',
      category: null,
      box: null
    })
    expect(parseRecognition(text)).toMatchObject({
      name: 'Body Splash Boa Noite',
      fullName: 'Body Splash Cuide-se Bem Boa Noite'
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
