import { Product, Routine } from '@/types/db'

interface HomeDataSnapshot {
  routines: Routine[]
  completedDates: string[]
  allProducts: Product[]
}

const homeDataCache = new Map<string, HomeDataSnapshot>()

export function getHomeDataCache(userId: string) {
  return homeDataCache.get(userId) ?? null
}

export function setHomeDataCache(userId: string, snapshot: HomeDataSnapshot) {
  homeDataCache.set(userId, snapshot)
}

export function clearHomeDataCache(userId?: string) {
  if (userId) {
    homeDataCache.delete(userId)
    return
  }

  homeDataCache.clear()
}
