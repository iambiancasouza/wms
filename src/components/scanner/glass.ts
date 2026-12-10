// Vidro claro sobre fundo escuro (câmera e foto congelada do scanner)
export const DARK_GLASS =
  'border border-white/40 bg-[linear-gradient(160deg,rgba(255,255,255,0.26),rgba(255,255,255,0.08))] backdrop-blur-xl backdrop-saturate-[180%] shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),0_8px_20px_rgba(0,0,0,0.25)]'

// Painéis maiores (barra de ações, cartões): mesmo vidro, mais espesso
export const DARK_GLASS_PANEL =
  'border border-white/40 bg-[linear-gradient(160deg,rgba(255,255,255,0.24),rgba(255,255,255,0.06)_60%,rgba(255,255,255,0.14))] backdrop-blur-2xl backdrop-saturate-[180%] shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),inset_0_-1px_1px_rgba(255,255,255,0.18),0_18px_40px_rgba(0,0,0,0.35)]'

export const DARK_GLASS_BUTTON = `w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-white active:scale-95 transition-transform ${DARK_GLASS}`

// Esfera verde com brilho (disparador e ícones de destaque)
export const GREEN_ORB =
  'bg-[radial-gradient(circle_at_35%_30%,#b8e0c4_0%,#5f8c73_55%,#3a6b4d_100%)] shadow-[inset_0_1px_2px_rgba(255,255,255,0.7)]'
