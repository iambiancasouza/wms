import { cn } from '@/lib/utils'

// Botão principal da Home: degradê verde com brilho acetinado em cima
export const HOME_CTA_CLASS = cn(
  'group relative isolate inline-flex items-center justify-center overflow-hidden rounded-2xl whitespace-nowrap cursor-pointer',
  'font-semibold tracking-wide text-white [text-shadow:0_1px_1px_rgba(31,61,45,0.25)]',
  'bg-gradient-to-r from-[#8ec5a0] to-[#3a6b4d]',
  'shadow-[inset_0_1px_0_rgba(255,255,255,0.35),inset_0_-2px_6px_rgba(31,61,45,0.25),0_3px_6px_rgba(58,107,77,0.25),0_16px_22px_-8px_rgba(58,107,77,0.7)]',
  'transition-all duration-300 hover:-translate-y-0.5 hover:brightness-[1.06] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_-2px_6px_rgba(31,61,45,0.25),0_5px_9px_rgba(58,107,77,0.25),0_20px_28px_-9px_rgba(58,107,77,0.75)]',
  'active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8ec5a0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f0f5ed] disabled:opacity-70'
)

export function CtaSheen() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-1/2 -z-10 bg-gradient-to-b from-white/25 to-transparent"
    />
  )
}
