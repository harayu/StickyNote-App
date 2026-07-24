// Material Design の Top App Bar。タイトルのみを表示する（付箋の追加はFABが担う）
export function Toolbar() {
  return (
    <header className="flex h-16 shrink-0 items-center border-b border-border bg-background px-4">
      <h1 className="text-xl font-medium text-foreground">付箋メモ</h1>
    </header>
  )
}
