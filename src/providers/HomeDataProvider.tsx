'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef } from 'react'
import { useAuth } from '@/providers/UserAuthProvider'
import { Product, Routine } from '@/types/db'
import { getUserRoutines, getActiveProducts } from '@/services/home.service'
import { normalizeDateKey } from '@/lib/date'
import { clearHomeDataCache, getHomeDataCache, setHomeDataCache } from '@/lib/home-data-cache'

interface HomeDataContextData {
  routines: Routine[]
  completedDates: string[]
  allProducts: Product[]
  loading: boolean
  refresh: (options?: { force?: boolean }) => Promise<void>
}

const HomeDataContext = createContext<HomeDataContextData>({} as HomeDataContextData)

export function HomeDataProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth()
  // O id, e não o objeto user: o Supabase entrega um user novo a cada evento
  // de login (ex.: renovação do token), o que recarregaria tudo à toa
  const userId = user?.id
  const isMounted = useRef(true)
  const hasFetchedOnce = useRef(false)

  const [routines, setRoutines] = useState<Routine[]>([])
  const [completedDates, setCompletedDates] = useState<string[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  const hydrateFromCache = useCallback((userId: string) => {
    const cachedData = getHomeDataCache(userId)

    if (!cachedData) return false

    setRoutines(cachedData.routines)
    setCompletedDates(cachedData.completedDates)
    setAllProducts(cachedData.allProducts)
    setLoading(false)
    hasFetchedOnce.current = true

    return true
  }, [])

  const fetchData = useCallback(async (options?: { force?: boolean }) => {
    const forceRefresh = options?.force ?? false

    if (!userId || authLoading) return

    if (!forceRefresh && hydrateFromCache(userId)) {
      return
    }

    if (forceRefresh) {
      clearHomeDataCache(userId)
    }

    try {
      if (!hasFetchedOnce.current && !forceRefresh) {
        setLoading(true)
      }

      const [routinesData, productsData] = await Promise.allSettled([
        getUserRoutines(userId),
        getActiveProducts(userId)
      ])

      if (!isMounted.current) return

      let routinesArray: Routine[] | null = null
      let productsArray: Product[] | null = null
      let dates: string[] = []

      if (routinesData.status === 'fulfilled' && routinesData.value) {
        routinesArray = routinesData.value as Routine[]
        setRoutines(routinesArray)

        dates = Array.from(
          new Set(
            routinesArray
              .filter(r => r.routine_date !== null)
              .map(r => normalizeDateKey(r.routine_date!))
          )
        )

        setCompletedDates(dates)
      }

      if (productsData.status === 'fulfilled' && productsData.value) {
        productsArray = productsData.value
        setAllProducts(productsArray)
      }

      if (routinesArray && productsArray) {
        setHomeDataCache(userId, {
          routines: routinesArray,
          completedDates: dates,
          allProducts: productsArray
        })
      }

      hasFetchedOnce.current = true

    } catch (error) {
      console.error('Erro ao carregar dados da home:', error)
    } finally {
      if (isMounted.current) {
        setLoading(false)
      }
    }
  }, [userId, authLoading, hydrateFromCache])

  useEffect(() => {
    if (!authLoading) {
      if (userId) {
        fetchData()
      } else {
        setLoading(false)
        setRoutines([])
        setAllProducts([])
        setCompletedDates([])
        hasFetchedOnce.current = false
        clearHomeDataCache()
      }
    }
  }, [userId, authLoading, fetchData])

  return (
    <HomeDataContext.Provider
      value={{ routines, completedDates, allProducts, loading, refresh: fetchData }}
    >
      {children}
    </HomeDataContext.Provider>
  )
}

export const useHomeData = () => useContext(HomeDataContext)
