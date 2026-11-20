export interface ProfileFormData {
  fullName: string
  birthDate: string
  skinTypes: string[]
  concerns: string[]
}

export interface WeekDay {
  dateKey: string
  label: string
  done: boolean
  isFuture: boolean
}

export interface SkinDay {
  dateKey: string
  // 'top': teve o estado mais frequente; 'logged': teve registro; 'empty': sem registro
  level: 'top' | 'logged' | 'empty'
}

export interface ProfileStats {
  products: {
    total: number
    open: number
    closed: number
    expiring: number
  }
  procedures: {
    total: number
    nextDate: string | null
  }
  finished: {
    total: number
    averageDays: number | null
  }
  routines: {
    total: number
    week: WeekDay[]
  }
  streak: {
    current: number
    record: number
  }
  skin: {
    topMood: string | null
    days: SkinDay[]
  }
  topProducts: TopProduct[]
}

export interface TopProduct {
  id: string
  name: string
  brand: string | null
  imageUrl: string | null
  uses: number
}
