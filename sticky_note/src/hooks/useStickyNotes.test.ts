import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useStickyNotes } from './useStickyNotes'
import * as storage from '@/lib/storage'
import type { StickyNote } from '@/types'

beforeEach(() => {
  localStorage.clear()
})

describe('useStickyNotes', () => {
  it('localStorage に保存済みの付箋を初期状態として復元する', () => {
    const existing: StickyNote[] = [
      { id: 'note-1', text: '既存メモ', color: 'blue', x: 5, y: 5, zIndex: 1 },
    ]
    storage.save(existing)

    const { result } = renderHook(() => useStickyNotes())

    expect(result.current.notes).toEqual(existing)
  })

  it('addNote で付箋が1件増え、既定値を持つ', () => {
    const { result } = renderHook(() => useStickyNotes())

    act(() => {
      result.current.addNote()
    })

    expect(result.current.notes).toHaveLength(1)
    const note = result.current.notes[0]
    expect(note.text).toBe('')
    expect(note.id).toBeTruthy()
    expect(typeof note.x).toBe('number')
    expect(typeof note.y).toBe('number')
  })

  it('addNote した内容が localStorage にも保存される', () => {
    const { result } = renderHook(() => useStickyNotes())

    act(() => {
      result.current.addNote()
    })

    expect(storage.load()).toHaveLength(1)
  })

  it('updateText でテキストが更新される', () => {
    const { result } = renderHook(() => useStickyNotes())

    act(() => {
      result.current.addNote()
    })
    const id = result.current.notes[0].id

    act(() => {
      result.current.updateText(id, '更新後のテキスト')
    })

    expect(result.current.notes[0].text).toBe('更新後のテキスト')
  })

  it('updateColor で色が更新される', () => {
    const { result } = renderHook(() => useStickyNotes())

    act(() => {
      result.current.addNote()
    })
    const id = result.current.notes[0].id

    act(() => {
      result.current.updateColor(id, 'purple')
    })

    expect(result.current.notes[0].color).toBe('purple')
  })

  it('updatePosition で座標が更新される', () => {
    const { result } = renderHook(() => useStickyNotes())

    act(() => {
      result.current.addNote()
    })
    const id = result.current.notes[0].id

    act(() => {
      result.current.updatePosition(id, 123, 456)
    })

    expect(result.current.notes[0].x).toBe(123)
    expect(result.current.notes[0].y).toBe(456)
  })

  it('bringToFront で対象の zIndex が最大になる', () => {
    const { result } = renderHook(() => useStickyNotes())

    act(() => {
      result.current.addNote()
      result.current.addNote()
    })
    const [first, second] = result.current.notes

    act(() => {
      result.current.bringToFront(first.id)
    })

    const updatedFirst = result.current.notes.find((n) => n.id === first.id)!
    const updatedSecond = result.current.notes.find((n) => n.id === second.id)!
    expect(updatedFirst.zIndex).toBeGreaterThan(updatedSecond.zIndex)
  })

  it('deleteNote で付箋が削除される', () => {
    const { result } = renderHook(() => useStickyNotes())

    act(() => {
      result.current.addNote()
    })
    const id = result.current.notes[0].id

    act(() => {
      result.current.deleteNote(id)
    })

    expect(result.current.notes).toHaveLength(0)
  })

  it('存在しないIDへの操作は何も起こさない', () => {
    const { result } = renderHook(() => useStickyNotes())

    act(() => {
      result.current.addNote()
    })
    const before = result.current.notes

    act(() => {
      result.current.updateText('存在しないID', 'x')
      result.current.deleteNote('存在しないID')
    })

    expect(result.current.notes).toEqual(before)
  })
})
