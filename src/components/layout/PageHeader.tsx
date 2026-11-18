import type { ReactNode } from 'react'

interface Props {
  title: string
  subtitle?: ReactNode
  className?: string
}

// Halo na cor do fundo: destaca o texto quando há uma folha escura atrás
// e fica invisível sobre o fundo claro
const TEXT_HALO = { textShadow: '0 0 12px #f0f5ed, 0 0 4px #f0f5ed' }

// Título padrão das páginas da barra inferior (Coleção, Favoritos, Rotina, Perfil)
export function PageHeader({ title, subtitle, className = '' }: Props) {
  return (
    <header className={`relative z-10 ${className}`}>
      <h1
        className="text-xl md:text-2xl font-bold text-[#3a6b4d] font-poppins tracking-tight"
        style={TEXT_HALO}
      >
        {title}
      </h1>
      {subtitle && (
        <p className="text-[#3a6b4d]/70 text-sm mt-1" style={TEXT_HALO}>
          {subtitle}
        </p>
      )}
    </header>
  )
}
