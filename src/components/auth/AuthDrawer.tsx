import { X } from 'lucide-react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface AuthDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sectionName: string;
}

export function AuthDrawer({ isOpen, onClose, sectionName }: AuthDrawerProps) {
  
  const mensagensPersonalizadas: Record<string, string> = {
    'Favoritos': 'Faça login ou crie sua conta para ver seus favoritos.',
    'Rotina': 'Faça login ou crie sua conta para registrar sua rotina.',
    'Coleção': 'Faça login ou crie sua conta para ver seu arsenal de auto-cuidado.'
  }

  const mensagem = mensagensPersonalizadas[sectionName] || 'Para acessar essa seção, faça login ou crie sua conta. :)'

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-[105] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      <div
        className={`fixed inset-x-0 bottom-0 z-[110] bg-white/30 backdrop-blur-2xl border-t border-white/60 rounded-t-3xl p-7 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] ring-1 ring-inset ring-white/50 transform transition-transform duration-500 ease-out ${
          isOpen
            ? 'translate-y-0 pointer-events-auto'
            : 'translate-y-full pointer-events-none'
        }`}
      >
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 p-2 text-gray-500 hover:text-[#3a6b4d] transition-colors"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center text-center space-y-5 mt-1">
          <div className="w-12 h-1 bg-gray-400/40 rounded-full mb-4" /> 
          
          <h2 className="text-xl font-bold text-[#3a6b4d] mt-1 font-poppins">Acesse sua conta</h2>
          
          <p className="text-sm text-gray-600 font-medium px-4">
            {mensagem}
          </p>

          <div className="w-full space-y-4 mt-6 pt-3">
            <Link 
              href="/auth/login" 
              onClick={onClose} 
              className={cn(buttonVariants({ variant: 'primary' }), 'w-full h-14 text-base')}
            >
              Fazer Login
            </Link>
            <Link 
              href="/auth/sign-up" 
              onClick={onClose} 
              className={cn(buttonVariants({ variant: 'glass' }), 'w-full h-12 text-base')}
            >
              Criar Conta
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
