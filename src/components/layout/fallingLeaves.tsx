"use client"

import { useEffect, useState } from "react"
import { getLeafImage, LEAF_TYPE_COUNT } from "@/components/layout/leafSvg"

interface LeafProps {
  size: number
  left: number
  delay: number
  duration: number
  type: number
  blur?: boolean
}

function Leaf({ size, left, delay, duration, type, blur }: LeafProps) {
  return (
    <div
      className="absolute animate-fall"
      style={{
        left: `${left}%`,
        top: "-15vh",
        width: `${size}px`,
        height: `${size * 1.6}px`,
        backgroundImage: getLeafImage(type, { blur }),
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
      }}
    />
  )
}

export function FallingLeaves() {
  const [leaves, setLeaves] = useState<LeafProps[]>([])

  useEffect(() => { 
    const timeoutId = setTimeout(() => {
      const leafCount = window.innerWidth < 768 ? 20 : 35
      const newLeaves: LeafProps[] = []

      for (let i = 0; i < leafCount; i++) {
        newLeaves.push({
          size: Math.random() * (window.innerWidth < 768 ? 20 : 40) + 15,
          left: Math.random() * 100,
          delay: Math.random() * 5,
          duration: 10 + Math.random() * 15,
          type: Math.floor(Math.random() * LEAF_TYPE_COUNT),
          blur: Math.random() < 0.3,
        })
      }
      setLeaves(newLeaves)
    }, 0)

    return () => clearTimeout(timeoutId)
  }, [])

  return (
    <div className="inset-0 overflow-hidden pointer-events-none z-0">
      {leaves.map((leaf, index) => (
        <Leaf key={index} {...leaf} />
      ))}
    </div>
  )
}
