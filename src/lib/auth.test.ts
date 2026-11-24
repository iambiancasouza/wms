import { describe, expect, it } from 'vitest'
import { getSafeNextPath } from '@/lib/auth'

describe('getSafeNextPath', () => {
  it('aceita caminhos do próprio app', () => {
    expect(getSafeNextPath('/auth/reset-password')).toBe('/auth/reset-password')
    expect(getSafeNextPath('/profile?aba=1')).toBe('/profile?aba=1')
  })

  it('manda para a home quando o destino é externo ou não existe', () => {
    expect(getSafeNextPath('//site-externo.com')).toBe('/')
    expect(getSafeNextPath('https://site-externo.com')).toBe('/')
    expect(getSafeNextPath(null)).toBe('/')
  })
})
