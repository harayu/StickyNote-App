import { useRef } from 'react'
import { StickyNoteItem } from '@/components/StickyNoteItem'
import type { NoteColor, StickyNote } from '@/types'

interface StickyBoardProps {
  notes: StickyNote[]
  onTextChange: (id: string, text: string) => void
  onColorChange: (id: string, color: NoteColor) => void
  onDelete: (id: string) => void
  onPositionChange: (id: string, x: number, y: number) => void
  onFocus: (id: string) => void
}

// 付箋を自由配置するドラッグ可能なボード領域
export function StickyBoard({
  notes,
  onTextChange,
  onColorChange,
  onDelete,
  onPositionChange,
  onFocus,
}: StickyBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={boardRef} className="relative min-h-0 flex-1 overflow-hidden bg-muted/30">
      {notes.map((note) => (
        <StickyNoteItem
          key={note.id}
          note={note}
          boardRef={boardRef}
          onTextChange={onTextChange}
          onColorChange={onColorChange}
          onDelete={onDelete}
          onPositionChange={onPositionChange}
          onFocus={onFocus}
        />
      ))}
    </div>
  )
}
