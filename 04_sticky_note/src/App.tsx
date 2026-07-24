import { Toolbar } from '@/components/Toolbar'
import { StickyBoard } from '@/components/StickyBoard'
import { Fab } from '@/components/Fab'
import { useStickyNotes } from '@/hooks/useStickyNotes'

function App() {
  const { notes, addNote, updateText, updateColor, updatePosition, bringToFront, deleteNote } =
    useStickyNotes()

  return (
    <div className="flex h-dvh flex-col">
      <Toolbar />
      <StickyBoard
        notes={notes}
        onTextChange={updateText}
        onColorChange={updateColor}
        onDelete={deleteNote}
        onPositionChange={updatePosition}
        onFocus={bringToFront}
      />
      <Fab onClick={addNote} label="付箋を追加" />
    </div>
  )
}

export default App
