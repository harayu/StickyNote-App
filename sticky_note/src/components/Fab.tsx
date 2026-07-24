import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useMaterialRipple } from '@/hooks/useMaterialRipple'

interface FabProps {
  onClick: () => void
  label: string
}

// Material Design の FAB（フローティングアクションボタン）。付箋の新規追加を担う
export function Fab({ onClick, label }: FabProps) {
  const { onPointerDown, rippleNodes } = useMaterialRipple()

  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      onPointerDown={onPointerDown}
      className={cn(
        'md-ripple md-elevation-3 fixed right-6 bottom-6 flex size-14 items-center justify-center rounded-2xl',
        'bg-primary text-primary-foreground transition-all hover:brightness-110 active:scale-95',
      )}
    >
      <Plus className="size-6" />
      {rippleNodes}
    </button>
  )
}
