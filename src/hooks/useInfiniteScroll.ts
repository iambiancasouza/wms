import { useEffect, useState } from 'react'

interface UseInfiniteScrollOptions {
  itemCount: number
  pageSize: number
}

export function useInfiniteScroll({
  itemCount,
  pageSize
}: UseInfiniteScrollOptions) {
  const [visibleCount, setVisibleCount] = useState(pageSize)
  // Callback ref em estado: se o sentinela desmontar e remontar (ex.: skeleton
  // durante um refetch), o observer é recriado no novo elemento.
  const [target, setTarget] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!target || visibleCount >= itemCount) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisibleCount(current => Math.min(current + pageSize, itemCount))
        }
      },
      {
        rootMargin: '240px 0px',
        threshold: 0
      }
    )

    observer.observe(target)

    return () => observer.disconnect()
  }, [target, itemCount, pageSize, visibleCount])

  return {
    visibleCount,
    loadMoreRef: setTarget,
    hasMore: visibleCount < itemCount
  }
}
