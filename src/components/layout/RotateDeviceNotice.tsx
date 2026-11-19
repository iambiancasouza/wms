import { Smartphone } from 'lucide-react'

// Celular deitado: o navegador e o iPhone não deixam travar a tela em pé
// (só o app instalado no Android, pelo manifest), então cobrimos o app com
// este aviso. A regra de quando aparece fica em .rotate-notice (globals.css)
export function RotateDeviceNotice() {
  return (
    <div
      role="alert"
      className="rotate-notice fixed inset-0 z-[2000] flex-col items-center justify-center gap-4 bg-[#f0f5ed] px-6 text-center"
    >
      <span className="w-16 h-16 rounded-full bg-[#5f8c73]/15 text-[#3a6b4d] flex items-center justify-center">
        <Smartphone className="w-8 h-8 animate-rotate-device" strokeWidth={1.8} />
      </span>
      <p className="font-poppins text-xl font-bold text-[#3a6b4d]">
        Gire o celular
      </p>
      <p className="max-w-xs text-sm text-gray-600">
        O app foi feito para usar com a tela em pé.
      </p>
    </div>
  )
}
