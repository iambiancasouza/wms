import { describe, expect, it } from 'vitest'
import {
  guessCategory,
  isValidBarcode,
  normalizeBarcode,
  parseOpenBeautyFacts,
  parseSi5,
  tidyProductText
} from '@/lib/catalog'

describe('normalizeBarcode', () => {
  it('mantém só os dígitos', () => {
    expect(normalizeBarcode(' 789-1000 315507 ')).toBe('7891000315507')
  })

  it('converte UPC-A em EAN-13', () => {
    expect(normalizeBarcode('036000291452')).toBe('0036000291452')
    expect(isValidBarcode(normalizeBarcode('036000291452'))).toBe(true)
  })
})

describe('isValidBarcode', () => {
  it('aceita EAN-13, EAN-8 e UPC-A com dígito verificador certo', () => {
    expect(isValidBarcode('7891000315507')).toBe(true)
    expect(isValidBarcode('96385074')).toBe(true)
    expect(isValidBarcode('036000291452')).toBe(true)
  })

  it('recusa dígito verificador errado e tamanhos inválidos', () => {
    expect(isValidBarcode('7891000315508')).toBe(false)
    expect(isValidBarcode('123')).toBe(false)
    expect(isValidBarcode('123456789')).toBe(false)
    expect(isValidBarcode('78910003155a7')).toBe(false)
  })
})

describe('guessCategory', () => {
  it('reconhece nomes em português, com ou sem acento', () => {
    expect(guessCategory(['Gel de Limpeza Facial'])).toBe('limpeza')
    expect(guessCategory(['PROTETOR SOLAR FACIAL FPS 50'])).toBe('protecao')
    expect(guessCategory(['Sérum Vitamina C 10%'])).toBe('antioxidante')
    expect(guessCategory(['Creme Hidratante Facial'])).toBe('hidratacao')
    expect(guessCategory(['Loção Hidratante Corporal'])).toBe('corporal')
    expect(guessCategory(['Tônico Facial'])).toBe('tonico')
  })

  it('usa as tags do Open Beauty Facts', () => {
    expect(guessCategory(['Hydrating', 'en:face-cleansers'])).toBe('limpeza')
    expect(guessCategory(['Anthelios', 'en:sunscreens'])).toBe('protecao')
  })

  it('prioriza a categoria mais específica', () => {
    expect(guessCategory(['Gel de Limpeza com Ácido Salicílico'])).toBe('limpeza')
    expect(guessCategory(['Protetor Labial FPS 30'])).toBe('labios')
    expect(guessCategory(['Creme Área dos Olhos'])).toBe('olhos')
  })

  it('não confunde máscara de cílios com máscara facial', () => {
    expect(guessCategory(['Máscara de Argila'])).toBe('mascara')
    expect(guessCategory(['Máscara para Cílios'])).toBeNull()
  })

  it('devolve null quando nada bate', () => {
    expect(guessCategory(['Produto X'])).toBeNull()
    expect(guessCategory([null, undefined, ''])).toBeNull()
  })
})

describe('tidyProductText', () => {
  it('tira o tudo-maiúsculo, mantendo unidades e siglas', () => {
    expect(tidyProductText('SABONETE LIQUIDO DE LIMPEZA 473ML')).toBe(
      'Sabonete Liquido de Limpeza 473ml'
    )
    expect(tidyProductText('PROTETOR SOLAR FPS 50')).toBe('Protetor Solar FPS 50')
  })

  it('não mexe em texto que já tem minúsculas', () => {
    expect(tidyProductText('  Hydrating   Cleanser ')).toBe('Hydrating Cleanser')
  })
})

describe('parseOpenBeautyFacts', () => {
  it('lê nome, primeira marca, categoria e foto', () => {
    const product = parseOpenBeautyFacts('3337875597180', {
      status: 1,
      product: {
        product_name: 'Hydrating Cleanser',
        brands: 'CeraVe, L’Oréal',
        categories_tags: ['en:face-cleansers'],
        image_front_url: 'https://images.openbeautyfacts.org/x.jpg'
      }
    })

    expect(product).toEqual({
      barcode: '3337875597180',
      name: 'Hydrating Cleanser',
      brand: 'CeraVe',
      category: 'limpeza',
      imageUrl: 'https://images.openbeautyfacts.org/x.jpg'
    })
  })

  it('prefere o nome em português', () => {
    const product = parseOpenBeautyFacts('1', {
      product: { product_name: 'Cleanser', product_name_pt: 'Gel de Limpeza' }
    })
    expect(product?.name).toBe('Gel de Limpeza')
  })

  it('devolve null sem produto ou sem nome', () => {
    expect(parseOpenBeautyFacts('1', { status: 0 })).toBeNull()
    expect(parseOpenBeautyFacts('1', { product: { brands: 'X' } })).toBeNull()
    expect(parseOpenBeautyFacts('1', null)).toBeNull()
  })
})

describe('parseSi5', () => {
  it('lê nome, marca e foto', () => {
    const product = parseSi5('7891000315507', {
      codbar: '7891000315507',
      produto: 'PROTETOR SOLAR FACIAL FPS 60',
      marca: 'EPISOL',
      categoria: 'Farmácia',
      imagem_url: 'https://global.si5.com.br/img/78/91/7891000315507.webp'
    })

    expect(product).toEqual({
      barcode: '7891000315507',
      name: 'Protetor Solar Facial FPS 60',
      brand: 'Episol',
      category: 'protecao',
      imageUrl: 'https://global.si5.com.br/img/78/91/7891000315507.webp'
    })
  })

  it('usa a categoria do SI5 só quando o nome não diz nada', () => {
    const categoria = 'Máscara De Tratamento'
    expect(parseSi5('1', { produto: 'Toner Propolis', categoria })?.category).toBe('tonico')
    expect(parseSi5('1', { produto: 'Propolis Synergy', categoria })?.category).toBe('mascara')
  })

  it('aceita marca e foto nulas', () => {
    expect(
      parseSi5('1', { produto: 'Creme X', marca: null, categoria: null, imagem_url: null })
    ).toMatchObject({ brand: null, imageUrl: null })
  })

  it('devolve null sem nome', () => {
    expect(parseSi5('1', { marca: 'X' })).toBeNull()
    expect(parseSi5('1', null)).toBeNull()
  })
})
