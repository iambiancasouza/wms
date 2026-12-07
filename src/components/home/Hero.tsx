'use client'

import Link from 'next/link'
import { FallingLeaves } from '@/components/layout/fallingLeaves'
import { useAuth } from '@/providers/UserAuthProvider'
import { cn } from '@/lib/utils'
import { CtaSheen, HOME_CTA_CLASS } from '@/components/home/cta'
import { AddActions } from '@/components/home/AddActions'

const CTA_SIZE =
  'h-[52px] px-7 text-[14px] font-bold uppercase tracking-[0.16em] md:h-14 md:px-9 md:text-sm'

export function Hero() {
  const { isLoggedIn } = useAuth()

  return (
    <section className="relative w-full flex items-center justify-center pt-28 pb-12">
      <div className="absolute -top-[250px] bottom-0 inset-x-0 pointer-events-none z-40 [mask-image:linear-gradient(to_bottom,black_95%,transparent_100%)]">
        <FallingLeaves />
      </div>
      <div className="container mx-auto px-6 md:px-8 relative z-50 w-full py-10">
        <div className="grid grid-cols-1 gap-10 items-center w-full">
          <div className="flex flex-col items-center space-y-4 text-center w-full">
            <div className="space-y-2">
              <h2 className="text-base md:text-lg font-medium text-gray-600">
                Bem-vindo ao
              </h2>
              <h1 className="text-4xl md:text-5xl font-normal font-poppins leading-tight">
                <span className="bg-gradient-to-r from-[#8ec5a0] via-[#5a9e74] to-[#3a6b4d] text-transparent bg-clip-text">
                  Where&#39;s my
                  <br />
                  skincare
                </span>
              </h1>
            </div>
            <div className="w-fit max-w-full flex flex-col gap-4">
              <p className="text-base md:text-lg text-gray-500 max-w-lg leading-relaxed">
                O seu autocuidado em um só lugar
              </p>

              <div className="pt-2 w-full min-w-[min(20rem,calc(100vw-3rem))] flex justify-center">
                {isLoggedIn ? (
                  <AddActions sizeClassName={CTA_SIZE} />
                ) : (
                  <Link
                    href="/auth/sign-up"
                    className={cn(HOME_CTA_CLASS, CTA_SIZE, 'w-full sm:w-auto')}
                  >
                    <CtaSheen />
                    Começar Agora
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
