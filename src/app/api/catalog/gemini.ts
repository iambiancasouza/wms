// Chamada à API do Gemini (generateContent), só no servidor: a chave nunca vai
// para o navegador. O modelo pode ser trocado por GEMINI_MODEL sem mexer no código
// Flash-lite: lê bem o rótulo em ~2 s. Nos testes de 10/12/2026, o flash comum
// estava sobrecarregado ou lento demais no plano gratuito
const DEFAULT_MODEL = 'gemini-flash-lite-latest'
// Tentados em ordem quando o anterior está sobrecarregado (503), o que é comum
// no plano gratuito
const FALLBACK_MODELS = ['gemini-3.5-flash-lite']
const DEFAULT_TIMEOUT_MS = 20000
// Modelo que respondeu 503 fica para trás por um tempo: a recusa leva uns 3 s,
// que se repetiriam em toda chamada enquanto ele estiver sobrecarregado
const BUSY_PAUSE_MS = 5 * 60 * 1000
const busyUntil = new Map<string, number>()

export class GeminiLimitError extends Error {}

class GeminiBusyError extends Error {}

async function callModel(model: string, apiKey: string, body: object, timeoutMs: number) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store'
    }
  )

  // Cota do plano gratuito esgotada (por minuto ou por dia)
  if (response.status === 429) throw new GeminiLimitError('Limite do Gemini atingido')
  if (response.status === 503) throw new GeminiBusyError(`${model} sobrecarregado`)
  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`Gemini (${model}) respondeu ${response.status} ${detail.slice(0, 300)}`)
  }
  return response.json()
}

interface Options {
  // Modelo específico para a tarefa (sem modelos reserva)
  model?: string
  timeoutMs?: number
  // Novas tentativas quando o modelo está sobrecarregado (503)
  retries?: number
}

const RETRY_DELAY_MS = 1500

export async function generateContent(body: object, options: Options = {}) {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) throw new Error('GEMINI_API_KEY não configurada')

  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const preferred = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL
  // Modelo fixo: tenta o mesmo de novo, com uma pausa crescente
  const models = options.model
    ? Array<string>((options.retries ?? 0) + 1).fill(options.model)
    : [preferred, ...FALLBACK_MODELS.filter(model => model !== preferred)]
  if (!options.model) {
    const now = Date.now()
    const isBusy = (model: string) => (busyUntil.get(model) ?? 0) > now
    // Os disponíveis primeiro; os sobrecarregados ficam como última tentativa
    models.sort((a, b) => Number(isBusy(a)) - Number(isBusy(b)))
  }

  for (const [index, model] of models.entries()) {
    try {
      return await callModel(model, apiKey, body, timeoutMs)
    } catch (error) {
      const isLast = index === models.length - 1
      if (error instanceof GeminiBusyError && !options.model) {
        busyUntil.set(model, Date.now() + BUSY_PAUSE_MS)
      }
      if (!(error instanceof GeminiBusyError) || isLast) throw error
      console.warn(`Gemini: ${error.message}, tentando ${models[index + 1]}`)
      if (options.model) {
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS * (index + 1)))
      }
    }
  }
}
