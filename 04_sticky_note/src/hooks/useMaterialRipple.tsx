import { useState, type PointerEvent } from 'react'

interface RippleItem {
  id: number
  x: number
  y: number
  size: number
}

let nextRippleId = 0

// Material Design のリップル（波紋）演出を任意の要素に付与するフック
export function useMaterialRipple() {
  const [ripples, setRipples] = useState<RippleItem[]>([])

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height)
    const id = nextRippleId++

    setRipples((prev) => [
      ...prev,
      { id, x: event.clientX - rect.left - size / 2, y: event.clientY - rect.top - size / 2, size },
    ])

    window.setTimeout(() => {
      setRipples((prev) => prev.filter((ripple) => ripple.id !== id))
    }, 550)
  }

  const rippleNodes = ripples.map((ripple) => (
    <span
      key={ripple.id}
      className="md-ripple-span"
      style={{ left: ripple.x, top: ripple.y, width: ripple.size, height: ripple.size }}
    />
  ))

  return { onPointerDown, rippleNodes }
}
