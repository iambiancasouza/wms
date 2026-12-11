// Vidro das pílulas de adicionar da home
const CLEAR_GLASS =
  'border-2 border-white/80 bg-[radial-gradient(ellipse_at_center,rgba(142,197,160,0.18)_0%,rgba(255,255,255,0.32)_75%)] backdrop-blur-xl backdrop-saturate-[180%] shadow-[inset_0_1px_1px_#ffffff,inset_0_-1px_1px_rgba(142,197,160,0.25),0_8px_20px_rgba(58,107,77,0.14)]'

// Aviso do resultado sem foto: vidro transparente e espesso, com reflexo na
// borda de cima e sombra longa
export const PREMIUM_GLASS =
  'border border-white/90 bg-[linear-gradient(150deg,rgba(255,255,255,0.66),rgba(255,255,255,0.26)_55%,rgba(255,255,255,0.44))] backdrop-blur-[28px] backdrop-saturate-[180%] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(255,255,255,0.4),inset_0_0_28px_rgba(255,255,255,0.28),0_28px_50px_-14px_rgba(47,90,64,0.32),0_4px_12px_rgba(47,90,64,0.08)]'

// Fundo do resultado sem foto
export const SCANNER_BACKGROUND =
  'bg-[radial-gradient(circle_at_18%_14%,rgba(255,255,255,0.85),transparent_40%),radial-gradient(circle_at_88%_68%,rgba(255,255,255,0.6),transparent_36%),linear-gradient(180deg,#f0f5ed_0%,#e3eee2_45%,#d9e8da_70%,#cddfcf_100%)]'

// Ícone em vidro, para cartões claros
export const GLASS_ICON = `shrink-0 rounded-full flex items-center justify-center text-[#3a6b4d] ${CLEAR_GLASS}`

// Estilo da tela de resultado, repetido na câmera e na leitura: vidro branco,
// sem verde no fundo nem na borda
export const WHITE_GLASS =
  'border-2 border-white/90 bg-[linear-gradient(160deg,rgba(255,255,255,0.75),rgba(255,255,255,0.4))] backdrop-blur-md shadow-[inset_0_1px_1px_#ffffff,0_6px_18px_rgba(31,42,34,0.08)]'

// Botão de ação principal em vidro branco (sem largura nem altura)
export const WHITE_GLASS_BUTTON = `rounded-full inline-flex items-center justify-center gap-2 font-poppins text-[15px] font-semibold text-[#3a6b4d] transition-colors hover:bg-white/60 active:scale-[0.98] disabled:opacity-60 ${WHITE_GLASS}`

// Botão de fechar sobre a foto: vidro quase sem cor, só borda e desfoque leve
export const CLOSE_GLASS_BUTTON =
  'shrink-0 w-[52px] h-[52px] rounded-full flex items-center justify-center text-[#3a6b4d] active:scale-95 transition-transform border-2 border-white/70 bg-white/[0.14] backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),0_4px_12px_rgba(31,42,34,0.06)]'

// Folha que sobe de baixo, em vidro branco
export const WHITE_SHEET =
  'relative -mt-7 rounded-t-[26px] border-x-2 border-t-2 border-white/80 bg-white/[0.32] backdrop-blur-[6px] backdrop-saturate-[180%] shadow-[inset_0_1px_1px_#ffffff,0_-8px_24px_rgba(31,42,34,0.08)] animate-in slide-in-from-bottom duration-500'

// Ícone redondo em vidro branco
export const WHITE_GLASS_ICON = `shrink-0 rounded-full flex items-center justify-center text-[#3a6b4d] ${WHITE_GLASS}`

// Botão redondo em vidro branco, para usar sobre fundo claro
export const WHITE_GLASS_ROUND_BUTTON = `shrink-0 rounded-full flex items-center justify-center text-[#3a6b4d] active:scale-95 transition-transform ${WHITE_GLASS}`
