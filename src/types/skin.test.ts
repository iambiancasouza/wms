import { describe, expect, it } from 'vitest'
import { normalizeSkinMood } from '@/types/skin'

describe('normalizeSkinMood', () => {
  it('converte os valores antigos para os atuais', () => {
    expect(normalizeSkinMood('good')).toBe('normal')
    expect(normalizeSkinMood('acne')).toBe('acneic')
    expect(normalizeSkinMood('irritated')).toBe('sensitive')
  })

  it('mantém os valores atuais e descarta os desconhecidos', () => {
    expect(normalizeSkinMood('dull')).toBe('dull')
    expect(normalizeSkinMood('desconhecido')).toBeNull()
  })
})
