'use client'

import type { ReactNode } from 'react'
import { Bell, ChevronRight, UserRound } from 'lucide-react'
import { GLASS_SURFACE } from '@/components/profile/glass'

function MenuRow({
  icon,
  label,
  detail,
  isOpen,
  onClickAction
}: {
  icon: ReactNode
  label: string
  detail?: string
  isOpen?: boolean
  onClickAction: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClickAction}
      aria-expanded={isOpen}
      className="w-full min-h-[54px] px-3.5 flex items-center gap-3 rounded-[22px] text-left text-[#3a6b4d] active:bg-white/40 transition-colors"
    >
      <span className="w-8 h-8 shrink-0 rounded-[10px] bg-white/70 flex items-center justify-center text-[#5f8c73]">
        {icon}
      </span>
      <span className="flex-1 text-sm font-medium">{label}</span>
      {detail && <span className="text-xs text-[#4f7a60]">{detail}</span>}
      <ChevronRight
        className={`w-4 h-4 text-[#8ec5a0] transition-transform duration-300 ${
          isOpen ? 'rotate-90' : ''
        }`}
      />
    </button>
  )
}

interface Props {
  notificationsDetail: string
  isNotificationsOpen: boolean
  notificationsContent: ReactNode
  onToggleNotificationsAction: () => void
  onEditProfileAction: () => void
}

export function ProfileMenu({
  notificationsDetail,
  isNotificationsOpen,
  notificationsContent,
  onToggleNotificationsAction,
  onEditProfileAction
}: Props) {
  return (
    <section aria-labelledby="prefs-title" className="flex flex-col gap-2.5">
      <h2
        id="prefs-title"
        className="mx-1 text-[13px] font-extrabold text-[#3a6b4d]/50 uppercase tracking-[0.11em]"
      >
        Preferências
      </h2>

      <div className={`rounded-[28px] p-1.5 flex flex-col ${GLASS_SURFACE}`}>
        <MenuRow
          icon={<Bell className="w-4 h-4" />}
          label="Notificações"
          detail={notificationsDetail}
          isOpen={isNotificationsOpen}
          onClickAction={onToggleNotificationsAction}
        />

        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
            isNotificationsOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          }`}
        >
          <div className="overflow-hidden">
            <div className="px-1.5 pb-1.5">{notificationsContent}</div>
          </div>
        </div>

        <div className="h-px ml-[58px] mr-3.5 bg-[#3a6b4d]/[0.08]" />

        <MenuRow
          icon={<UserRound className="w-4 h-4" />}
          label="Editar informações"
          onClickAction={onEditProfileAction}
        />
      </div>
    </section>
  )
}
