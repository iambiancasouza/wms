// Versão para telas grandes: o app roda dentro de uma moldura (iframe) com
// largura de celular, ao lado de um painel. Dentro da moldura, a "janela" do
// app tem largura de celular, então todo o layout se comporta como no celular.

// Tela grande com mouse/trackpad: quem abre o site direto vê a moldura com o
// painel. Tablets (toque) ficam de fora, mesmo deitados
export const DESKTOP_SHELL_QUERY =
  '(min-width: 1024px) and (hover: hover) and (pointer: fine)'

// Mensagem enviada pelo app (dentro da moldura) quando a rota muda, para a
// barra de endereço da janela de fora acompanhar
export const FRAME_ROUTE_MESSAGE = 'wms:route'

export interface FrameRouteMessage {
  type: typeof FRAME_ROUTE_MESSAGE
  path: string
  title: string
}

export function isInsideAppFrame() {
  return typeof window !== 'undefined' && window.self !== window.top
}
