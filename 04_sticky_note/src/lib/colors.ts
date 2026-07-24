import type { NoteColor } from '@/types'

// 付箋の色ごとの Tailwind クラス定義（Google Keep 風の Material パステルトーン）
export const NOTE_COLORS: NoteColor[] = ['yellow', 'pink', 'blue', 'green', 'purple']

interface ColorClasses {
  background: string
  border: string
  swatch: string
}

export const NOTE_COLOR_CLASSES: Record<NoteColor, ColorClasses> = {
  yellow: {
    background: 'bg-[#fff8b8]',
    border: 'border-[#f5e394]',
    swatch: 'bg-[#fff59d]',
  },
  pink: {
    background: 'bg-[#fdcfe8]',
    border: 'border-[#f5abd0]',
    swatch: 'bg-[#f8bbd0]',
  },
  blue: {
    background: 'bg-[#aecbfa]',
    border: 'border-[#8ab0f2]',
    swatch: 'bg-[#a4c8f5]',
  },
  green: {
    background: 'bg-[#ccff90]',
    border: 'border-[#b0e670]',
    swatch: 'bg-[#c8e6c9]',
  },
  purple: {
    background: 'bg-[#d7aefb]',
    border: 'border-[#c397f0]',
    swatch: 'bg-[#e1bee7]',
  },
}
