import type { StickyNote } from '@/types'

const STORAGE_KEY = 'sticky-notes:v1'

// localStorage から付箋一覧を復元する。キー不在やデータ破損時は空配列を返す
export function load(): StickyNote[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) {
    return []
  }

  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as StickyNote[]) : []
  } catch {
    return []
  }
}

// 付箋一覧を localStorage に保存する。容量超過等の書き込み失敗はログのみでUIを止めない
export function save(notes: StickyNote[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
  } catch (error) {
    console.error('付箋データの保存に失敗しました', error)
  }
}
