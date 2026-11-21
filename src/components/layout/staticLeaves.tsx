"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { getLeafImage, LEAF_TYPE_COUNT } from "@/components/layout/leafSvg"

interface LeafProps {
  size: number
  left: number
  top: number
  rotation: number
  type: number
  blur?: boolean
}

function StaticLeaf({ size, left, top, rotation, type, blur }: LeafProps) {
  return (
    <div
      className="absolute"
      style={{
        left: `${left}%`,
        top: `${top}%`,
        width: `${size}px`,
        height: `${size * 1.6}px`,
        backgroundImage: getLeafImage(type, { blur, dim: true }),
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
        transform: `rotate(${rotation}deg)`,
      }}
    />
  )
}

// Esmaece as folhas no topo da tela para não brigarem com o título da página
const FADE_TOP_MASK =
  '[mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.6)_0,black_140px)]'

export function StaticLeaves({
  fadeTop = false,
  opacity = 1
}: {
  fadeTop?: boolean
  // Intensidade das folhas (0 a 1); páginas mais carregadas usam folhas mais suaves
  opacity?: number
}) {
  const [leaves, setLeaves] = useState<LeafProps[]>([])

  useEffect(() => {
    const leafCount = window.innerWidth < 768 ? 20 : 35
    const newLeaves: LeafProps[] = []

    for (let i = 0; i < leafCount; i++) {
      newLeaves.push({
        size: Math.random() * (window.innerWidth < 768 ? 20 : 40) + 15,
        left: Math.random() * 100,
        top: Math.random() * 100,
        rotation: Math.random() * 360,
        type: Math.floor(Math.random() * LEAF_TYPE_COUNT),
        blur: Math.random() < 0.3,
      })
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLeaves(newLeaves)
  }, [])

  return (
    <div
      className={cn(
        'fixed inset-0 overflow-hidden pointer-events-none z-0',
        fadeTop && FADE_TOP_MASK
      )}
      style={opacity < 1 ? { opacity } : undefined}
    >
      {leaves.map((leaf, index) => (
        <StaticLeaf key={index} {...leaf} />
      ))}
    </div>
  )
}
