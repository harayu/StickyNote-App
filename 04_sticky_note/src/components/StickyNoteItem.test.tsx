import { createRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { StickyNoteItem } from './StickyNoteItem'
import type { StickyNote } from '@/types'

const baseNote: StickyNote = {
  id: 'note-1',
  text: 'こんにちは',
  color: 'yellow',
  x: 100,
  y: 100,
  zIndex: 1,
}

function setup(note: StickyNote = baseNote) {
  const boardRef = createRef<HTMLDivElement>()
  const onTextChange = vi.fn()
  const onColorChange = vi.fn()
  const onDelete = vi.fn()
  const onPositionChange = vi.fn()
  const onFocus = vi.fn()

  render(
    <StickyNoteItem
      note={note}
      boardRef={boardRef}
      onTextChange={onTextChange}
      onColorChange={onColorChange}
      onDelete={onDelete}
      onPositionChange={onPositionChange}
      onFocus={onFocus}
    />,
  )

  return { onTextChange, onColorChange, onDelete, onPositionChange, onFocus }
}

describe('StickyNoteItem', () => {
  it('付箋のテキストを表示する', () => {
    setup()
    expect(screen.getByDisplayValue('こんにちは')).toBeInTheDocument()
  })

  it('テキストを編集すると onTextChange が呼ばれる', async () => {
    const user = userEvent.setup()
    const { onTextChange } = setup()

    await user.type(screen.getByDisplayValue('こんにちは'), '!')

    expect(onTextChange).toHaveBeenCalledWith('note-1', 'こんにちは!')
  })

  it('削除ボタンをクリックすると onDelete が呼ばれる', async () => {
    const user = userEvent.setup()
    const { onDelete } = setup()

    await user.click(screen.getByRole('button', { name: '付箋を削除' }))

    expect(onDelete).toHaveBeenCalledWith('note-1')
  })

  it('色を選択すると onColorChange が呼ばれる', async () => {
    const user = userEvent.setup()
    const { onColorChange } = setup()

    await user.click(screen.getByRole('button', { name: '色を選択' }))
    await user.click(await screen.findByRole('button', { name: 'pink' }))

    expect(onColorChange).toHaveBeenCalledWith('note-1', 'pink')
  })

  it('Popover はポータル経由で描画されるため、スウォッチ上のポインター操作はドラッグを開始しない', async () => {
    const user = userEvent.setup()
    const { onFocus } = setup()

    await user.click(screen.getByRole('button', { name: '色を選択' }))
    const swatch = await screen.findByRole('button', { name: 'pink' })

    fireEvent.pointerDown(swatch, { clientX: 150, clientY: 150, pointerId: 1 })

    expect(onFocus).not.toHaveBeenCalled()
  })

  it('ドラッグすると onFocus が押下時に、onPositionChange が離した時に呼ばれる', () => {
    const { onFocus, onPositionChange } = setup()
    const target = screen.getByTestId('sticky-note-note-1')

    fireEvent.pointerDown(target, { clientX: 150, clientY: 150, pointerId: 1 })
    expect(onFocus).toHaveBeenCalledWith('note-1')
    expect(onPositionChange).not.toHaveBeenCalled()

    fireEvent.pointerMove(target, { clientX: 250, clientY: 200, pointerId: 1 })
    expect(onPositionChange).not.toHaveBeenCalled()

    fireEvent.pointerUp(target, { clientX: 250, clientY: 200, pointerId: 1 })
    expect(onPositionChange).toHaveBeenCalledWith('note-1', 200, 150)
  })

  it('テキスト領域内でのポインター操作はドラッグを開始しない', () => {
    const { onFocus } = setup()
    const textarea = screen.getByDisplayValue('こんにちは')

    fireEvent.pointerDown(textarea, { clientX: 150, clientY: 150, pointerId: 1 })

    expect(onFocus).not.toHaveBeenCalled()
  })

  it('削除ボタンや色スウォッチ上ではドラッグを開始しない', () => {
    const { onFocus } = setup()

    fireEvent.pointerDown(screen.getByRole('button', { name: '付箋を削除' }), {
      clientX: 150,
      clientY: 150,
      pointerId: 1,
    })
    fireEvent.pointerDown(screen.getByRole('button', { name: '色を選択' }), {
      clientX: 150,
      clientY: 150,
      pointerId: 1,
    })

    expect(onFocus).not.toHaveBeenCalled()
  })

  it('ヘッダーの空き領域からはドラッグを開始できる', () => {
    const { onFocus } = setup()
    const header = screen.getByRole('button', { name: '付箋を削除' }).parentElement!

    fireEvent.pointerDown(header, { clientX: 150, clientY: 150, pointerId: 1 })

    expect(onFocus).toHaveBeenCalledWith('note-1')
  })
})
