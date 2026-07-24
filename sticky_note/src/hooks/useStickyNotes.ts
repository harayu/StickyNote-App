import { useEffect, useState } from 'react'
import { load, save } from '@/lib/storage'
import { NOTE_COLORS } from '@/lib/colors'
import type { NoteColor, StickyNote } from '@/types'

// 付箋を追加するたびに少しずつずらして重なりを避けるオフセット
const CASCADE_OFFSET = 24

function nextZIndex(notes: StickyNote[]): number {
  return notes.reduce((max, note) => Math.max(max, note.zIndex), 0) + 1
}

function createNote(existingCount: number): StickyNote {
  const offset = (existingCount % 8) * CASCADE_OFFSET
  return {
    id: crypto.randomUUID(),
    text: '',
    color: NOTE_COLORS[existingCount % NOTE_COLORS.length] as NoteColor,
    x: 120 + offset,
    y: 120 + offset,
    zIndex: existingCount + 1,
  }
}

export function useStickyNotes() {
  const [notes, setNotes] = useState<StickyNote[]>(() => load())

  useEffect(() => {
    save(notes)
  }, [notes])

  function addNote() {
    setNotes((prev) => [...prev, createNote(prev.length)])
  }

  function updateText(id: string, text: string) {
    setNotes((prev) => prev.map((note) => (note.id === id ? { ...note, text } : note)))
  }

  function updateColor(id: string, color: NoteColor) {
    setNotes((prev) => prev.map((note) => (note.id === id ? { ...note, color } : note)))
  }

  function updatePosition(id: string, x: number, y: number) {
    setNotes((prev) => prev.map((note) => (note.id === id ? { ...note, x, y } : note)))
  }

  function bringToFront(id: string) {
    setNotes((prev) => {
      const zIndex = nextZIndex(prev)
      return prev.map((note) => (note.id === id ? { ...note, zIndex } : note))
    })
  }

  function deleteNote(id: string) {
    setNotes((prev) => prev.filter((note) => note.id !== id))
  }

  return { notes, addNote, updateText, updateColor, updatePosition, bringToFront, deleteNote }
}
