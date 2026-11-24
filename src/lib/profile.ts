import { differenceInYears } from 'date-fns'
import { formatDateKey, parseDateKey } from '@/lib/date'

// Limites do bucket avatars; a foto é comprimida antes, então quase nunca pesam
export const AVATAR_MAX_SIZE = 5 * 1024 * 1024
export const AVATAR_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
}
export const AVATAR_ACCEPTED_TYPES = Object.keys(AVATAR_EXTENSIONS)

// O avatar aparece com ~108 px; 800 px sobra até em telas de alta densidade
export const AVATAR_MAX_DIMENSION = 800

// Nomes que a foto já teve no Storage (antes, image/jpeg virava avatar.jpeg)
export const AVATAR_FILE_NAMES = ['avatar.jpg', 'avatar.jpeg', 'avatar.png', 'avatar.webp']

// Mesmas opções usadas no onboarding
export const SKIN_TYPE_OPTIONS = [
  'normal',
  'oleosa',
  'acnéica',
  'mista',
  'madura',
  'seca'
]

export const CONCERN_OPTIONS = [
  'acne',
  'manchas',
  'sensibilidade',
  'oleosidade',
  'poros',
  'linhas finas'
]

export function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function getAge(birthDate: string | Date | null | undefined) {
  if (!birthDate) return null

  try {
    const date =
      typeof birthDate === 'string' ? parseDateKey(birthDate) : birthDate
    if (Number.isNaN(date.getTime())) return null

    return differenceInYears(new Date(), date)
  } catch {
    return null
  }
}

export function formatSkinTypes(skinTypes: string[] | null | undefined) {
  if (!skinTypes || skinTypes.length === 0) return null
  return `Pele ${skinTypes.join(' e ')}`
}

export function addDays(date: Date, days: number) {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export function getLongestStreak(dateKeys: string[]) {
  const times = Array.from(new Set(dateKeys))
    .map(key => parseDateKey(key).getTime())
    .sort((a, b) => a - b)

  let longest = 0
  let current = 0
  let previous: number | null = null

  for (const time of times) {
    const isNextDay =
      previous !== null &&
      formatDateKey(addDays(new Date(previous), 1)) ===
        formatDateKey(new Date(time))

    current = isNextDay ? current + 1 : 1
    longest = Math.max(longest, current)
    previous = time
  }

  return longest
}

// Sequência atual: conta a partir de hoje (ou de ontem, se hoje ainda não teve rotina)
export function getCurrentStreak(dateKeys: string[], today = new Date()) {
  const keys = new Set(dateKeys)
  let cursor = keys.has(formatDateKey(today)) ? today : addDays(today, -1)
  let streak = 0

  while (keys.has(formatDateKey(cursor))) {
    streak++
    cursor = addDays(cursor, -1)
  }

  return streak
}

export function formatShortDate(dateKey: string) {
  return parseDateKey(dateKey.slice(0, 10)).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short'
  })
}
