'use client'

import Link from 'next/link'
import Image from 'next/image'
import { FallingLeaves } from '@/components/layout/fallingLeaves'
import { useAuth } from '@/providers/UserAuthProvider'
import { cn } from '@/lib/utils'
import { CtaSheen, HOME_CTA_CLASS } from '@/components/home/cta'
import { AddActions } from '@/components/home/AddActions'

const CTA_SIZE =
  'h-12 px-7 text-[14px] font-bold uppercase tracking-[0.16em] md:h-14 md:px-9 md:text-sm lg:h-[60px] lg:px-10 lg:text-[15px]'

export function Hero() {
  const { isLoggedIn } = useAuth()

  return (
    <section className="relative w-full lg:min-h-[calc(100dvh-80px)] flex items-center justify-center pt-28 pb-12 lg:py-0">
      <div className="absolute -top-[250px] bottom-0 inset-x-0 pointer-events-none z-40 [mask-image:linear-gradient(to_bottom,black_95%,transparent_100%)]">
        <FallingLeaves />
      </div>
      <div className="container mx-auto px-6 md:px-8 lg:px-16 relative z-50 w-full py-10 lg:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center w-full">
          <div className="flex flex-col items-center lg:items-start space-y-4 lg:space-y-6 text-center lg:text-left w-full">
            <div className="space-y-2">
              <h2 className="text-base md:text-lg font-medium text-gray-600">
                bem vindo ao
              </h2>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-normal font-poppins leading-tight">
                <span className="bg-gradient-to-r from-[#8ec5a0] via-[#5a9e74] to-[#3a6b4d] text-transparent bg-clip-text">
                  Where&#39;s my
                  <br />
                  skincare
                </span>
              </h1>
            </div>
            <div className="w-fit max-w-full flex flex-col gap-4 lg:gap-6">
              <p className="text-base md:text-lg text-gray-500 max-w-lg leading-relaxed">
                O seu auto cuidado em um só lugar
              </p>

              <div className="pt-2 w-full flex justify-center lg:justify-start">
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
          <div className="hidden lg:flex relative items-center justify-center w-full min-h-[500px]">
            <div className="relative w-full max-w-[320px] xl:max-w-[380px] aspect-[4/5] bg-gray-100 rounded-t-full shadow-2xl overflow-hidden isolate">
              <Image
                src="/skincare.png"
                alt="Produtos de Skincare"
                fill
                sizes="(max-width: 1024px) 100vw, 400px"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
