import { useRef, useState, type PointerEvent, type RefObject } from 'react'
import { X } from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import { ColorPicker } from '@/components/ColorPicker'
import { cn } from '@/lib/utils'
import { NOTE_COLOR_CLASSES } from '@/lib/colors'
import { NOTE_SIZE } from '@/lib/constants'
import { useMaterialRipple } from '@/hooks/useMaterialRipple'
import type { NoteColor, StickyNote } from '@/types'

interface StickyNoteItemProps {
  note: StickyNote
  boardRef: RefObject<HTMLDivElement | null>
  onTextChange: (id: string, text: string) => void
  onColorChange: (id: string, color: NoteColor) => void
  onDelete: (id: string) => void
  onPositionChange: (id: string, x: number, y: number) => void
  onFocus: (id: string) => void
}

interface DragState {
  pointerId: number
  offsetX: number
  offsetY: number
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

// 個別の付箋。テキスト編集・色変更・削除・自由ドラッグを担当する
export function StickyNoteItem({
  note,
  boardRef,
  onTextChange,
  onColorChange,
  onDelete,
  onPositionChange,
  onFocus,
}: StickyNoteItemProps) {
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number } | null>(null)
  const dragState = useRef<DragState | null>(null)
  const deleteRipple = useMaterialRipple()

  const position = dragPosition ?? { x: note.x, y: note.y }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!(event.target instanceof HTMLElement)) {
      return
    }

    // Popover などポータル経由で描画される要素はDOM上ではnote要素の子孫ではないため、
    // Reactのイベント伝播だけがここまで届く。その場合はドラッグを開始しない
    if (!event.currentTarget.contains(event.target)) {
      return
    }

    if (event.target.closest('[data-no-drag]')) {
      return
    }

    onFocus(note.id)
    dragState.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - note.x,
      offsetY: event.clientY - note.y,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragState.current || dragState.current.pointerId !== event.pointerId) {
      return
    }

    const board = boardRef.current
    const maxX = board ? Math.max(0, board.clientWidth - NOTE_SIZE) : Infinity
    const maxY = board ? Math.max(0, board.clientHeight - NOTE_SIZE) : Infinity

    setDragPosition({
      x: clamp(event.clientX - dragState.current.offsetX, 0, maxX),
      y: clamp(event.clientY - dragState.current.offsetY, 0, maxY),
    })
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!dragState.current || dragState.current.pointerId !== event.pointerId) {
      return
    }

    event.currentTarget.releasePointerCapture(event.pointerId)
    const finalPosition = dragPosition ?? { x: note.x, y: note.y }
    dragState.current = null
    setDragPosition(null)
    onPositionChange(note.id, finalPosition.x, finalPosition.y)
  }

  return (
    <div
      data-testid={`sticky-note-${note.id}`}
      className={cn(
        'absolute flex touch-none flex-col gap-1.5 rounded-lg border p-2.5 transition-shadow select-none',
        'md-elevation-1',
        NOTE_COLOR_CLASSES[note.color].background,
        NOTE_COLOR_CLASSES[note.color].border,
        dragPosition && 'md-elevation-3 scale-[1.02]',
      )}
      style={{ left: position.x, top: position.y, width: NOTE_SIZE, height: NOTE_SIZE, zIndex: note.zIndex }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <div className="flex cursor-grab items-center justify-between active:cursor-grabbing">
        <ColorPicker color={note.color} onChange={(color) => onColorChange(note.id, color)} />
        <button
          type="button"
          aria-label="付箋を削除"
          data-no-drag
          onClick={() => onDelete(note.id)}
          onPointerDown={deleteRipple.onPointerDown}
          className="md-ripple flex size-7 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-black/10"
        >
          <X className="size-4" />
          {deleteRipple.rippleNodes}
        </button>
      </div>
      <Textarea
        data-no-drag
        value={note.text}
        onChange={(event) => onTextChange(note.id, event.target.value)}
        onDragStart={(event) => event.preventDefault()}
        placeholder="メモを入力..."
        className="flex-1 resize-none border-none bg-transparent p-0 shadow-none focus-visible:ring-0"
      />
    </div>
  )
}
