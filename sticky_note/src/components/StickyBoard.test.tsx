import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { StickyBoard } from './StickyBoard'
import type { StickyNote } from '@/types'

const notes: StickyNote[] = [
  { id: 'note-1', text: '1枚目', color: 'yellow', x: 0, y: 0, zIndex: 1 },
  { id: 'note-2', text: '2枚目', color: 'pink', x: 50, y: 50, zIndex: 2 },
]

describe('StickyBoard', () => {
  it('渡された付箋の数だけ描画する', () => {
    render(
      <StickyBoard
        notes={notes}
        onTextChange={vi.fn()}
        onColorChange={vi.fn()}
        onDelete={vi.fn()}
        onPositionChange={vi.fn()}
        onFocus={vi.fn()}
      />,
    )

    expect(screen.getByTestId('sticky-note-note-1')).toBeInTheDocument()
    expect(screen.getByTestId('sticky-note-note-2')).toBeInTheDocument()
  })

  it('付箋が0件のときは何も描画しない', () => {
    render(
      <StickyBoard
        notes={[]}
        onTextChange={vi.fn()}
        onColorChange={vi.fn()}
        onDelete={vi.fn()}
        onPositionChange={vi.fn()}
        onFocus={vi.fn()}
      />,
    )

    expect(screen.queryByTestId(/sticky-note-/)).not.toBeInTheDocument()
  })
})
