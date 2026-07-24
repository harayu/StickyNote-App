// 付箋の色バリエーション
export type NoteColor = 'yellow' | 'pink' | 'blue' | 'green' | 'purple'

export interface StickyNote {
  id: string
  text: string
  color: NoteColor
  x: number
  y: number
  zIndex: number
}
