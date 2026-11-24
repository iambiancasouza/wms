import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Fuso fixo: o app trabalha com o dia local do aparelho, e os testes de data
// precisam do mesmo resultado em qualquer máquina. O horário de Brasília
// também expõe o erro de usar o dia UTC (que vira o dia seguinte após as 21h)
process.env.TZ = 'America/Sao_Paulo'

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node'
  }
})
