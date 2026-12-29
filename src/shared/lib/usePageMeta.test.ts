import { renderHook } from '@testing-library/react'
import { describe, expect, it, onTestFinished } from 'vitest'
import { addShellAddressTags, readAddressTags, shellAddressTags } from '@/test/helpers/shellAddressTags'
import { usePageMeta } from './usePageMeta'

describe('usePageMeta', () => {
  it('sets_document_title', () => {
    renderHook(() => usePageMeta({ title: 'Test Title' }))

    expect(document.title).toBe('Test Title')
  })

  it('sets_meta_description', () => {
    renderHook(() => usePageMeta({ title: 'T', description: 'A test description.' }))

    const meta = document.querySelector('meta[name="description"]')
    expect(meta).toHaveAttribute('content', 'A test description.')
  })

  it('sets_og_title', () => {
    renderHook(() => usePageMeta({ title: 'OG Title' }))

    const meta = document.querySelector('meta[property="og:title"]')
    expect(meta).toHaveAttribute('content', 'OG Title')
  })

  it('sets_og_description', () => {
    renderHook(() => usePageMeta({ title: 'T', description: 'OG desc.' }))

    const meta = document.querySelector('meta[property="og:description"]')
    expect(meta).toHaveAttribute('content', 'OG desc.')
  })

  it('does_not_set_meta_when_description_is_undefined', () => {
    const initialCount = document.querySelectorAll('meta[name="description"]').length

    renderHook(() => usePageMeta({ title: 'T' }))

    expect(document.querySelectorAll('meta[name="description"]').length).toBe(initialCount)
  })

  it('creates_missing_meta_tag_and_sets_content', () => {
    const existing = document.querySelector('meta[name="description"]')
    existing?.remove()

    renderHook(() => usePageMeta({ title: 'T', description: 'Brand new.' }))

    const meta = document.querySelector('meta[name="description"]')
    expect(meta).toBeInTheDocument()
    expect(meta).toHaveAttribute('content', 'Brand new.')
  })

  it('restores_previous_document_title_on_unmount', () => {
    document.title = 'Previous Title'

    const { unmount } = renderHook(() => usePageMeta({ title: 'New Title' }))
    expect(document.title).toBe('New Title')

    unmount()
    expect(document.title).toBe('Previous Title')
  })

  it('restores_previous_description_on_unmount', () => {
    const existing = document.querySelector('meta[name="description"]')
    const previousContent = existing?.getAttribute('content') ?? ''

    const { unmount } = renderHook(() => usePageMeta({ title: 'T', description: 'Temporary.' }))
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', 'Temporary.')

    unmount()
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', previousContent)
  })

  it('restores_previous_og_title_on_unmount', () => {
    const { unmount } = renderHook(() => usePageMeta({ title: 'First' }))
    expect(document.querySelector('meta[property="og:title"]')).toHaveAttribute('content', 'First')

    const { unmount: unmount2 } = renderHook(() => usePageMeta({ title: 'Second' }))
    expect(document.querySelector('meta[property="og:title"]')).toHaveAttribute('content', 'Second')

    unmount2()
    expect(document.querySelector('meta[property="og:title"]')).toHaveAttribute('content', 'First')

    unmount()
  })

  it('does_not_restore_og_description_that_was_never_set', () => {
    renderHook(() => usePageMeta({ title: 'T', description: 'Initial.' }))

    const { unmount } = renderHook(() => usePageMeta({ title: 'T2' }))

    unmount()
    const meta = document.querySelector('meta[property="og:description"]')
    expect(meta).toHaveAttribute('content', 'Initial.')
  })

  it('updates_title_when_props_change', () => {
    const { rerender } = renderHook(({ title }) => usePageMeta({ title }), { initialProps: { title: 'First' } })

    expect(document.title).toBe('First')

    rerender({ title: 'Second' })
    expect(document.title).toBe('Second')
  })

  it('updates_description_when_props_change', () => {
    const { rerender } = renderHook(({ title, description }) => usePageMeta({ title, description }), {
      initialProps: { title: 'T', description: 'First.' },
    })

    expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', 'First.')

    rerender({ title: 'T', description: 'Second.' })
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', 'Second.')
  })

  it('sets_and_removes_robots_meta_when_provided', () => {
    document.querySelector('meta[name="robots"]')?.remove()

    const { unmount } = renderHook(() => usePageMeta({ title: '404', robots: 'noindex' }))
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
    unmount()

    expect(document.querySelector('meta[name="robots"]')).toBeNull()
  })

  it('restores_previous_robots_meta_on_unmount', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('name', 'robots')
    meta.setAttribute('content', 'index,follow')
    document.head.appendChild(meta)

    const { unmount } = renderHook(() => usePageMeta({ title: '404', robots: 'noindex' }))
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
    unmount()

    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'index,follow')
    meta.remove()
  })

  it('keeps_the_address_the_shell_names_on_a_view_with_an_address_of_its_own', () => {
    onTestFinished(() => window.history.pushState({}, '', '/'))
    addShellAddressTags('/en')
    window.history.pushState({}, '', '/en/calendar/board-1')

    renderHook(() => usePageMeta({ title: 'Calendar' }))

    expect(readAddressTags()).toEqual(shellAddressTags('/en'))
  })

  it('names_no_address_while_the_view_asks_not_to_be_indexed', () => {
    addShellAddressTags('/en')

    const { unmount } = renderHook(() => usePageMeta({ title: '404', robots: 'noindex' }))
    const whileShown = readAddressTags()
    unmount()

    expect(whileShown).toEqual([])
    expect(readAddressTags()).toEqual(shellAddressTags('/en'))
  })
})
