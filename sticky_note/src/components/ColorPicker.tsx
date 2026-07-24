import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { NOTE_COLORS, NOTE_COLOR_CLASSES } from '@/lib/colors'
import type { NoteColor } from '@/types'

interface ColorPickerProps {
  color: NoteColor
  onChange: (color: NoteColor) => void
}

// 付箋の色を選択するスウォッチ付きポップオーバー
export function ColorPicker({ color, onChange }: ColorPickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="色を選択"
          data-no-drag
          className={cn(
            'size-5 rounded-full ring-1 ring-black/10 transition-transform active:scale-90',
            NOTE_COLOR_CLASSES[color].swatch,
          )}
        />
      </PopoverTrigger>
      <PopoverContent className="md-elevation-2 w-auto rounded-xl p-2 shadow-none">
        <div className="flex gap-1.5">
          {NOTE_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              aria-pressed={c === color}
              onClick={() => onChange(c)}
              className={cn(
                'size-6 rounded-full ring-2 ring-offset-2 transition-transform active:scale-90',
                NOTE_COLOR_CLASSES[c].swatch,
                c === color ? 'ring-primary' : 'ring-transparent',
              )}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
