import { useId } from 'react'
import { cn } from '@/lib/utils'

// Manchas de cor desfocadas atrás dos cartões de vidro: sem elas, o vidro
// sobre um fundo liso parece só branco
export function GlassBlobs() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-12 bottom-32 w-[230px] h-[170px] rounded-full bg-[#8fbf9f] opacity-55 blur-[50px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 bottom-8 w-[200px] h-[200px] rounded-full bg-[#f2c48a] opacity-45 blur-[55px]"
      />
    </>
  )
}

// Frasco de vidro verde-claro, no lugar da foto quando ela não vem
export function GlassBottle({ className }: { className?: string }) {
  const gradientId = useId()
  const fill = `url(#${gradientId})`

  return (
    <svg aria-hidden="true" viewBox="0 0 170 300" className={cn('block', className)}>
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1">
          <stop offset="0" stopColor="#dcefe1" stopOpacity="0.85" />
          <stop offset="0.5" stopColor="#c3e0cb" stopOpacity="0.6" />
          <stop offset="1" stopColor="#d6ecdc" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      <rect x="62" y="1" width="46" height="60" rx="20" fill={fill} stroke="#ffffff" strokeWidth="2" />
      <rect x="54" y="56" width="62" height="34" rx="6" fill={fill} stroke="#ffffff" strokeWidth="2" />
      <rect x="20" y="86" width="130" height="210" rx="34" fill={fill} stroke="#ffffff" strokeWidth="2.5" />
      <rect
        x="36"
        y="150"
        width="98"
        height="92"
        rx="12"
        fill="none"
        stroke="#b8e0c4"
        strokeWidth="2"
        strokeDasharray="6 6"
      />
      <rect x="32" y="102" width="10" height="150" rx="5" fill="#ffffff" opacity="0.7" />
      <rect x="128" y="120" width="5" height="90" rx="2.5" fill="#ffffff" opacity="0.45" />
    </svg>
  )
}
