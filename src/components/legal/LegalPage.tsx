import type { ReactNode } from 'react'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { GLASS_SURFACE } from '@/components/profile/glass'
import {
  getCopyrightText,
  LEGAL_CONTACT_EMAIL,
  LEGAL_UPDATED_AT
} from '@/lib/legal'
import { SITE_NAME } from '@/lib/site'
import { AgreeButton } from '@/components/legal/AgreeButton'

interface Props {
  title: string
  intro: ReactNode
  children: ReactNode
}

export function LegalPage({ title, intro, children }: Props) {
  return (
    <main className="relative z-10 container mx-auto max-w-2xl px-5 pt-4 pb-28">
      <Link
        href="/"
        className="inline-flex items-center gap-1 -ml-1 py-2 text-sm font-medium text-[#3a6b4d]/80 hover:text-[#3a6b4d]"
      >
        <ChevronLeft className="w-4 h-4" />
        Voltar
      </Link>

      <h1 className="mt-2 text-2xl font-bold text-[#3a6b4d] font-poppins tracking-tight">
        {title}
      </h1>
      <p className="mt-1 text-xs text-[#3a6b4d]/60">
        Última atualização: {LEGAL_UPDATED_AT}
      </p>

      <article
        className={`mt-6 rounded-[28px] p-5 md:p-7 text-[14px] leading-relaxed text-[#2f4a3a] ${GLASS_SURFACE}`}
      >
        <div className="text-[#3a6b4d]/85">{intro}</div>
        <div className="mt-6 flex flex-col gap-6">{children}</div>
      </article>

      <div className="mt-6">
        <AgreeButton />
      </div>

      <p className="mt-6 text-center text-[11px] text-[#3a6b4d]/50">
        {getCopyrightText(SITE_NAME)}
      </p>
    </main>
  )
}

export function LegalSection({
  title,
  children
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-semibold text-[#2f5a40] font-poppins">
        {title}
      </h2>
      {children}
    </section>
  )
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex flex-col gap-1.5 pl-1">
      {items.map((item, index) => (
        <li key={index} className="flex gap-2">
          <span
            aria-hidden="true"
            className="mt-[9px] w-1.5 h-1.5 shrink-0 rounded-full bg-[#5f8c73]/60"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

export function ContactEmail() {
  if (!LEGAL_CONTACT_EMAIL) {
    return (
      <span className="font-semibold text-[#3a6b4d]">
        [e-mail de contato]
      </span>
    )
  }

  return (
    <a
      href={`mailto:${LEGAL_CONTACT_EMAIL}`}
      className="font-semibold text-[#3a6b4d] underline underline-offset-2"
    >
      {LEGAL_CONTACT_EMAIL}
    </a>
  )
}
