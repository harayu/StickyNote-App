import { beforeEach, describe, expect, it, vi } from 'vitest'
import { load, save } from './storage'
import type { StickyNote } from '@/types'

const sampleNotes: StickyNote[] = [
  { id: '1', text: 'こんにちは', color: 'yellow', x: 10, y: 20, zIndex: 1 },
]

beforeEach(() => {
  localStorage.clear()
})

describe('load', () => {
  it('保存データが存在しない場合は空配列を返す', () => {
    expect(load()).toEqual([])
  })

  it('保存データが壊れている場合は空配列を返す', () => {
    localStorage.setItem('sticky-notes:v1', '{ 不正なJSON')
    expect(load()).toEqual([])
  })

  it('配列以外が保存されている場合は空配列を返す', () => {
    localStorage.setItem('sticky-notes:v1', JSON.stringify({ not: 'array' }))
    expect(load()).toEqual([])
  })
})

describe('save / load', () => {
  it('保存した内容をそのまま復元できる', () => {
    save(sampleNotes)
    expect(load()).toEqual(sampleNotes)
  })

  it('ストレージ書き込みが失敗しても例外を投げない', () => {
    const setItemSpy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('QuotaExceededError')
      })

    expect(() => save(sampleNotes)).not.toThrow()

    setItemSpy.mockRestore()
  })
})
