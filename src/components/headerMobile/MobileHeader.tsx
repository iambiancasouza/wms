'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronDown } from 'lucide-react'
import { useAuth } from '@/providers/UserAuthProvider'
import { showToast } from '@/providers/ToasterProvider'
import { useNotifications } from '@/hooks/useNotifications'
import { useSkinMood } from '@/hooks/useSkinMood'
import { SkinMoodModal } from '@/components/modals/SkinMoodModal'
import { NotificationBell } from '@/components/headerMobile/NotificationBell'
import { NotificationsSheet } from '@/components/headerMobile/NotificationsSheet'

export function MobileHeader() {
  const { isLoggedIn, isLoading: isAuthLoading, userName, user } = useAuth()
  const {
    notifications,
    unreadCount,
    isLoading: isLoadingNotifications,
    refresh: refreshNotifications,
    markAllAsRead,
    removeNotification
  } = useNotifications(user?.id)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)

  const openNotifications = () => {
    if (isAuthLoading) return

    if (!isLoggedIn) {
      showToast.default('Faça login para ver suas notificações')
      return
    }

    setIsNotificationsOpen(true)
    refreshNotifications()
  }

  // Marca como lidas ao fechar, para o destaque das novas aparecer enquanto aberto
  const closeNotifications = () => {
    setIsNotificationsOpen(false)
    markAllAsRead()
  }

  // Apagou a última notificação: fecha a sheet, sem precisar tocar no X
  const handleDeleteNotification = (notificationId: string) => {
    const isLastOne = notifications.length === 1

    removeNotification(notificationId)

    if (isLastOne) closeNotifications()
  }

  const {
    moods,
    open,
    isSaving,
    hasMoodToday,
    openMoodModal,
    closeMoodModal,
    toggleSkinMood,
    submitSkinMood
  } = useSkinMood()

  const displayName =
    isLoggedIn && userName ? userName.split(' ')[0] : 'Skinlover'

  return (
    <>
      <header
        className="
          fixed top-0 inset-x-0 z-[100]
          pt-[calc(env(safe-area-inset-top)+12px)]
          pb-5
          px-4
          border-b-2
          border-gray-200
          bg-[#f0f5ed]
          shadow-[0_10px_30px_rgba(0,0,0,0.08)]
          rounded-b-[34px]
        "
      >
        <div className="flex w-full items-center">
          {/* Abaixo de 360px (celulares bem estreitos) tudo fica mais compacto */}
          <div className="w-[90px] flex justify-start max-[359px]:w-[72px] max-[359px]:shrink-0">
            <div className="relative w-[90px] h-[45px] max-[359px]:w-[72px] max-[359px]:h-[40px]">
              <Image
                src="/wms_logo.png"
                alt="WMS logo"
                fill
                priority
                className="object-contain scale-[3.8] origin-center"
              />
            </div>
          </div>

          <div className="flex-1 flex flex-col items-start justify-center text-center ml-6 max-[359px]:ml-3 max-[359px]:min-w-0">
            <span className="font-medium text-gray-500 text-[16px] tracking-wide leading-none mt-1 max-[359px]:text-[15px] max-[359px]:max-w-full max-[359px]:truncate">
              Olá{displayName ? `, ${displayName}` : ''}!
            </span>

            <button
              onClick={openMoodModal}
              className="flex items-center gap-1 text-[#6f957a] mt-1 active:scale-95 transition-transform max-[359px]:max-w-full"
            >
              <span className="text-[13px] font-medium whitespace-nowrap max-[359px]:text-[12px] max-[359px]:min-w-0 max-[359px]:truncate">
                {hasMoodToday
                  ? 'Editar estado da pele'
                  : 'Como está sua pele hoje?'}
              </span>

              <ChevronDown
                className="shrink-0 w-[14px] h-[14px]"
                strokeWidth={2.5}
              />
            </button>
          </div>

          <div className="w-[90px] flex justify-end max-[359px]:w-auto max-[359px]:shrink-0 max-[359px]:ml-2">
            <NotificationBell
              unreadCount={unreadCount}
              onClickAction={openNotifications}
            />
          </div>
        </div>
      </header>

      <SkinMoodModal
        open={open}
        selectedMoods={moods}
        isSaving={isSaving}
        hasMoodToday={hasMoodToday}
        onCloseAction={closeMoodModal}
        onToggleAction={toggleSkinMood}
        onSubmitAction={submitSkinMood}
      />

      <NotificationsSheet
        open={isNotificationsOpen}
        notifications={notifications}
        isLoading={isLoadingNotifications}
        onCloseAction={closeNotifications}
        onDeleteAction={handleDeleteNotification}
      />
    </>
  )
}
