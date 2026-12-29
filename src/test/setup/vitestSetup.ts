import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeAll, vi } from 'vitest'

// The tests name the texts of the interface in English, and a first visit is in Spanish: the app of each test file
// loads for a visitor who chose English, and its tests start with nothing saved.
localStorage.setItem('i18n-locale', JSON.stringify({ state: { locale: 'en' }, version: 0 }))
beforeAll(() => {
  localStorage.clear()
})

vi.stubGlobal(
  'ResizeObserver',
  vi.fn(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  })),
)

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function showModal(this: HTMLDialogElement) {
    this.open = true
  })
  HTMLDialogElement.prototype.close = vi.fn(function close(this: HTMLDialogElement) {
    this.open = false
  })
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})
