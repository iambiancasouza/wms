export type RoutineProductSnapshot = {
  id?: string
  name?: string
  brand?: string | null
  image_url?: string | null
}

// Quantas vezes cada produto aparece nas rotinas registradas; um mesmo
// produto conta uma vez por rotina
export function countProductUses(routineProducts: unknown[]) {
  const uses = new Map<string, number>()

  for (const list of routineProducts) {
    if (!Array.isArray(list)) continue
    const idsInRoutine = new Set<string>()

    for (const item of list as RoutineProductSnapshot[]) {
      if (!item?.id || idsInRoutine.has(item.id)) continue
      idsInRoutine.add(item.id)
      uses.set(item.id, (uses.get(item.id) ?? 0) + 1)
    }
  }

  return uses
}
