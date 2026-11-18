'use client'

import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'

export function AgreeButton() {
  const router = useRouter()

  const handleClick = () => {
    if (window.history.length > 1) router.back()
    else router.push('/')
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(buttonVariants({ variant: 'primary' }), 'w-full h-12 text-[15px]')}
    >
      Li e concordo
    </button>
  )
}
