import { createClient } from '@/lib/supabase/client'
import { formatDateKey, normalizeDateKey } from '@/lib/date'
import { getAverageDays } from '@/lib/finished'
import {
  addDays,
  AVATAR_ACCEPTED_TYPES,
  AVATAR_EXTENSIONS,
  AVATAR_FILE_NAMES,
  AVATAR_MAX_DIMENSION,
  AVATAR_MAX_SIZE,
  getCurrentStreak,
  getLongestStreak
} from '@/lib/profile'
import { compressImage } from '@/lib/image'
import {
  countProductUses,
  type RoutineProductSnapshot
} from '@/lib/product-uses'
import { normalizeSkinMood, SKIN_MOOD_OPTIONS } from '@/types/skin'
import type { Json } from '@/types/database.types'
import type {
  ProfileFormData,
  ProfileStats,
  SkinDay,
  TopProduct,
  WeekDay
} from '@/types/profile'

const TOP_PRODUCTS_LIMIT = 10

// Erro de validação da foto, com mensagem pronta para mostrar à pessoa
export class AvatarError extends Error {}

// Produtos que mais apareceram nas rotinas registradas.
// Os dados atuais (nome, foto) vêm da coleção; se o produto já saiu dela,
// usa a cópia que ficou salva na própria rotina.
async function getTopProducts(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  routineProducts: (Json | null)[]
): Promise<TopProduct[]> {
  const uses = countProductUses(routineProducts)
  const snapshots = new Map<string, RoutineProductSnapshot>()

  for (const list of routineProducts) {
    if (!Array.isArray(list)) continue
    for (const item of list as RoutineProductSnapshot[]) {
      if (item?.id) snapshots.set(item.id, item)
    }
  }

  const topIds = [...uses.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP_PRODUCTS_LIMIT)
    .map(([id]) => id)

  if (topIds.length === 0) return []

  const { data, error } = await supabase
    .from('products')
    .select('id, name, brand, image_url')
    .eq('user_id', userId)
    .in('id', topIds)

  if (error) throw error

  const current = new Map((data ?? []).map(product => [product.id, product]))

  return topIds.map(id => {
    const product = current.get(id) ?? snapshots.get(id)
    return {
      id,
      name: product?.name ?? 'Produto',
      brand: product?.brand || null,
      imageUrl: product?.image_url || null,
      uses: uses.get(id) ?? 0
    }
  })
}

const WEEKDAY_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

function getWeek(today: Date, routineDates: Set<string>): WeekDay[] {
  // Semana de segunda a domingo
  const mondayOffset = (today.getDay() + 6) % 7
  const monday = addDays(today, -mondayOffset)
  const todayKey = formatDateKey(today)

  return WEEKDAY_LABELS.map((label, index) => {
    const dateKey = formatDateKey(addDays(monday, index))
    return {
      dateKey,
      label,
      done: routineDates.has(dateKey),
      isFuture: dateKey > todayKey
    }
  })
}

function getSkinSummary(
  today: Date,
  records: { moods: string[] | null; mood_date: string }[]
) {
  const counts = new Map<string, number>()
  const moodsByDay = new Map<string, string[]>()

  for (const record of records) {
    const dateKey = normalizeDateKey(record.mood_date)
    const moods = (record.moods ?? [])
      .map(normalizeSkinMood)
      .filter((mood): mood is NonNullable<typeof mood> => mood !== null)

    moodsByDay.set(dateKey, [...(moodsByDay.get(dateKey) ?? []), ...moods])
    for (const mood of moods) counts.set(mood, (counts.get(mood) ?? 0) + 1)
  }

  const topMoodValue =
    [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
  const topMood =
    SKIN_MOOD_OPTIONS.find(option => option.value === topMoodValue)?.label ??
    null

  const days: SkinDay[] = Array.from({ length: 7 }, (_, index) => {
    const dateKey = formatDateKey(addDays(today, index - 6))
    const moods = moodsByDay.get(dateKey)
    const level: SkinDay['level'] = !moods
      ? 'empty'
      : topMoodValue && moods.includes(topMoodValue)
        ? 'top'
        : 'logged'
    return { dateKey, level }
  })

  return { topMood, days }
}

export async function getProfileStats(userId: string): Promise<ProfileStats> {
  const supabase = createClient()
  const today = new Date()
  const todayKey = formatDateKey(today)
  const expiryLimitKey = formatDateKey(addDays(today, 30))
  const weekAgoKey = formatDateKey(addDays(today, -6))

  const [products, procedures, routines, skinMoods, finished] =
    await Promise.all([
    supabase
      .from('products')
      .select('status, expiry_date')
      .eq('user_id', userId),
    supabase
      .from('procedures')
      .select('date, next_session')
      .eq('user_id', userId),
    supabase
      .from('user_routines')
      .select('routine_date, products')
      .eq('user_id', userId),
    supabase
      .from('skin_moods')
      .select('moods, mood_date')
      .eq('user_id', userId)
      .gte('mood_date', weekAgoKey),
    supabase
      .from('finished_products')
      .select('duration_days')
      .eq('user_id', userId)
  ])

  const error =
    products.error ||
    procedures.error ||
    routines.error ||
    skinMoods.error ||
    finished.error
  if (error) throw error

  const productRows = products.data ?? []
  const topProducts = await getTopProducts(
    supabase,
    userId,
    (routines.data ?? []).map(routine => routine.products)
  )
  const routineDates = (routines.data ?? [])
    .map(routine => routine.routine_date)
    .filter((date): date is string => Boolean(date))
    .map(normalizeDateKey)

  const nextDate =
    (procedures.data ?? [])
      .flatMap(procedure => [procedure.next_session, procedure.date])
      .filter((date): date is string => Boolean(date))
      .map(normalizeDateKey)
      .filter(date => date >= todayKey)
      .sort()[0] ?? null

  return {
    products: {
      total: productRows.length,
      open: productRows.filter(product => product.status === 'open').length,
      closed: productRows.filter(product => product.status === 'closed').length,
      expiring: productRows.filter(product => {
        if (!product.expiry_date) return false
        const expiry = normalizeDateKey(product.expiry_date)
        return expiry >= todayKey && expiry <= expiryLimitKey
      }).length
    },
    procedures: {
      total: procedures.data?.length ?? 0,
      nextDate
    },
    finished: {
      total: finished.data?.length ?? 0,
      averageDays: getAverageDays(finished.data ?? [])
    },
    routines: {
      total: routines.data?.length ?? 0,
      week: getWeek(today, new Set(routineDates))
    },
    streak: {
      current: getCurrentStreak(routineDates, today),
      record: getLongestStreak(routineDates)
    },
    skin: getSkinSummary(today, skinMoods.data ?? []),
    topProducts
  }
}

export async function uploadAvatar(userId: string, originalFile: File) {
  // Comprimida antes das checagens: uma foto grande da câmera vira um JPEG
  // pequeno e passa a ser aceita
  const file = await compressImage(originalFile, AVATAR_MAX_DIMENSION)

  if (!AVATAR_ACCEPTED_TYPES.includes(file.type)) {
    throw new AvatarError('Formato de imagem não suportado')
  }
  if (file.size > AVATAR_MAX_SIZE) {
    throw new AvatarError('A imagem é grande demais')
  }

  const supabase = createClient()
  const fileName = `avatar.${AVATAR_EXTENSIONS[file.type]}`
  const path = `${userId}/${fileName}`

  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, file, { upsert: true, contentType: file.type })

  if (error) throw error

  // Uma foto por pessoa: remove as de outra extensão (ex.: avatar.png antigo)
  const leftovers = AVATAR_FILE_NAMES.filter(name => name !== fileName).map(
    name => `${userId}/${name}`
  )
  const { error: cleanupError } = await supabase.storage
    .from('avatars')
    .remove(leftovers)
  if (cleanupError) console.error('Erro ao apagar foto antiga:', cleanupError)

  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  // O parâmetro de versão evita que o navegador mostre a foto antiga do cache
  return `${data.publicUrl}?v=${Date.now()}`
}

export async function updateAvatarUrl(userId: string, avatarUrl: string) {
  const supabase = createClient()

  const { error } = await supabase
    .from('profiles')
    .update({ avatar_url: avatarUrl })
    .eq('id', userId)

  if (error) throw error
}

export async function updateProfile(
  userId: string,
  data: ProfileFormData,
  avatarUrl?: string
) {
  const supabase = createClient()
  const fullName = data.fullName.trim()

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: fullName || null,
      birth_date: data.birthDate || null,
      skin_type: data.skinTypes,
      concerns: data.concerns,
      ...(avatarUrl ? { avatar_url: avatarUrl } : {})
    })
    .eq('id', userId)

  if (error) throw error

  // Mantém o nome do login igual ao do perfil (usado no cabeçalho e na navbar)
  if (fullName) {
    const { error: authError } = await supabase.auth.updateUser({
      data: { full_name: fullName }
    })
    if (authError) throw authError
  }
}
