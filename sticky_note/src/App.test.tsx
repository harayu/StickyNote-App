import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'

beforeEach(() => {
  localStorage.clear()
})

describe('App', () => {
  it('「付箋を追加」をクリックするとボード上の付箋が1件増える', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.queryByTestId(/sticky-note-/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '付箋を追加' }))

    const notes = screen.getAllByTestId(/sticky-note-/)
    expect(notes).toHaveLength(1)
  })

  it('追加した付箋は空のテキストを持つ', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '付箋を追加' }))

    expect(screen.getByPlaceholderText('メモを入力...')).toHaveValue('')
  })
})
