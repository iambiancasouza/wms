'use client'

import { Bell } from 'lucide-react'

interface NotificationBellProps {
  unreadCount: number
  onClickAction: () => void
}

export function NotificationBell({
  unreadCount,
  onClickAction
}: NotificationBellProps) {
  return (
    <button
      type="button"
      onClick={onClickAction}
      className="relative text-[#4f7c60] active:scale-95 transition-transform"
      aria-label={
        unreadCount > 0
          ? `Notificações, ${unreadCount} não lidas`
          : 'Notificações'
      }
    >
      <Bell className="w-[26px] h-[26px]" strokeWidth={2.2} />

      {unreadCount > 0 && (
        <span
          className="
            absolute top-0 right-0
            block h-3 w-3
            rounded-full
            bg-[#7eba6b]
            border-[1.5px] border-white
            shadow-sm
          "
        />
      )}
    </button>
  )
}
