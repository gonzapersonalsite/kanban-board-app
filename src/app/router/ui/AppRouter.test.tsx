import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { useLocation, useParams } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useKanbanStore } from '@/shared/api'
import { resetPersistedKanbanStore } from '@/test/helpers/storeTestUtils'
import { BOARD_MAIN_ID } from '@/test/fixtures/kanbanFixtures'
import indexHtml from '../../../../index.html?raw'

vi.mock('@dnd-kit/react', () => ({
  DragDropProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DragOverlay: () => null,
  useDroppable: () => ({ ref: () => undefined, isDropTarget: false }),
  useDragOperation: () => ({ source: null, target: null }),
  PointerSensor: {
    configure: () => 'PointerSensor',
  },
  KeyboardSensor: 'KeyboardSensor',
}))

vi.mock('@dnd-kit/react/sortable', () => ({
  useSortable: () => ({
    ref: () => undefined,
    isDragging: false,
    isDropTarget: false,
  }),
}))

// What the board page throws while it renders, for the tests of the screen a failed route leaves.
const boardPage = vi.hoisted(() => ({ failure: null as Error | null }))
const lazyPageLoads = vi.hoisted(() => ({ calendar: 0, notFound: 0 }))
const navigatorConnection = Object.getOwnPropertyDescriptor(navigator, 'connection')

vi.mock('@/pages/home', () => ({
  HomePage: () => {
    const location = useLocation()
    const params = useParams()

    if (boardPage.failure) throw boardPage.failure

    return <div>{`Home Page:${location.pathname}:${params.boardId ?? ''}`}</div>
  },
}))

vi.mock('@/pages/calendar', () => {
  const CalendarPage = () => {
    const location = useLocation()
    const params = useParams()

    return <div>{`Calendar Page:${location.pathname}:${params.boardId ?? ''}`}</div>
  }

  return {
    get CalendarPage() {
      lazyPageLoads.calendar += 1
      return CalendarPage
    },
  }
})

vi.mock('@/pages/not-found', () => {
  return {
    get NotFoundPage() {
      lazyPageLoads.notFound += 1
      return () => <div>Not Found Page</div>
    },
  }
})

vi.mock('@/widgets/header', () => ({
  Header: () => (
    <>
      <div>Persistent Header</div>
      <a href="/de/calendar/board-1">
        <span>Calendar navigation</span>
      </a>
    </>
  ),
}))

describe('AppRouter', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    if (navigatorConnection === undefined) {
      Reflect.deleteProperty(navigator, 'connection')
    } else {
      Object.defineProperty(navigator, 'connection', navigatorConnection)
    }
    boardPage.failure = null
    lazyPageLoads.calendar = 0
    lazyPageLoads.notFound = 0
    window.history.pushState({}, '', '/')
  })

  it('says_what_happened_in_the_language_of_the_interface_when_a_route_fails_to_render', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    boardPage.failure = new Error('Invalid time value')
    resetPersistedKanbanStore(useKanbanStore.setState)
    window.history.pushState({}, '', `/board/${BOARD_MAIN_ID}`)
    vi.resetModules()
    const { AppRouter } = await import('./AppRouter')

    render(<AppRouter />)

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Algo ha ido mal' })).toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: 'Recargar la página' })).toBeInTheDocument()
  })

  it('keeps_the_message_of_a_failed_route_off_the_screen_and_leaves_it_in_the_console', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    boardPage.failure = new Error('Invalid time value')
    resetPersistedKanbanStore(useKanbanStore.setState)
    window.history.pushState({}, '', `/board/${BOARD_MAIN_ID}`)
    vi.resetModules()
    const { AppRouter } = await import('./AppRouter')

    render(<AppRouter />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Recargar la página' })).toBeInTheDocument()
    })
    expect(screen.queryByText(/Invalid time value/)).toBeNull()
    expect(consoleError).toHaveBeenCalledWith('[RouteErrorBoundary]', boardPage.failure)
  })

  it('redirects_root_to_the_spanish_active_board_route_by_default', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    resetPersistedKanbanStore(useKanbanStore.setState)
    window.history.pushState({}, '', '/')
    vi.resetModules()
    const { AppRouter } = await import('./AppRouter')

    render(<AppRouter />)

    await waitFor(() => {
      expect(screen.getByText('Persistent Header')).toBeInTheDocument()
      expect(screen.getByText(`Home Page:/board/${BOARD_MAIN_ID}:${BOARD_MAIN_ID}`)).toBeInTheDocument()
    })
  })

  it('redirects_root_to_the_prefixed_board_route_when_browser_language_is_english', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US')
    resetPersistedKanbanStore(useKanbanStore.setState)
    window.history.pushState({}, '', '/')
    vi.resetModules()
    const { AppRouter } = await import('./AppRouter')

    render(<AppRouter />)

    await waitFor(() => {
      expect(screen.getByText('Persistent Header')).toBeInTheDocument()
      expect(screen.getByText(`Home Page:/en/board/${BOARD_MAIN_ID}:${BOARD_MAIN_ID}`)).toBeInTheDocument()
    })
  })

  it('redirects_calendar_root_to_the_active_board_calendar_route', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    resetPersistedKanbanStore(useKanbanStore.setState)
    window.history.pushState({}, '', '/calendar')
    vi.resetModules()
    const { AppRouter } = await import('./AppRouter')

    render(<AppRouter />)

    await waitFor(() => {
      expect(screen.getByText('Persistent Header')).toBeInTheDocument()
      expect(screen.getByText(`Calendar Page:/calendar/${BOARD_MAIN_ID}:${BOARD_MAIN_ID}`)).toBeInTheDocument()
    })
  })

  it('redirects_prefixed_locale_roots_to_their_localized_board_and_calendar_routes', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    resetPersistedKanbanStore(useKanbanStore.setState)
    window.history.pushState({}, '', '/de/calendar')
    vi.resetModules()
    const { AppRouter } = await import('./AppRouter')

    render(<AppRouter />)

    await waitFor(() => {
      expect(screen.getByText(`Calendar Page:/de/calendar/${BOARD_MAIN_ID}:${BOARD_MAIN_ID}`)).toBeInTheDocument()
    })
  })

  it('syncs_store_with_a_valid_board_route', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    resetPersistedKanbanStore(useKanbanStore.setState)
    useKanbanStore.getState().addBoard('Secondary')
    const secondaryBoardId = useKanbanStore.getState().boards.find((board) => board.title === 'Secondary')!.id
    useKanbanStore.getState().setActiveBoard(BOARD_MAIN_ID)
    window.history.pushState({}, '', `/board/${secondaryBoardId}`)
    vi.resetModules()
    const { AppRouter } = await import('./AppRouter')

    render(<AppRouter />)

    await waitFor(() => {
      expect(screen.getByText(`Home Page:/board/${secondaryBoardId}:${secondaryBoardId}`)).toBeInTheDocument()
    })
  })

  it('redirects_an_invalid_board_route_to_a_valid_fallback', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    resetPersistedKanbanStore(useKanbanStore.setState)
    window.history.pushState({}, '', '/board/missing-board')
    vi.resetModules()
    const { AppRouter } = await import('./AppRouter')

    render(<AppRouter />)

    await waitFor(() => {
      expect(screen.getByText(`Home Page:/board/${BOARD_MAIN_ID}:${BOARD_MAIN_ID}`)).toBeInTheDocument()
    })
  })

  it('applies_lang_query_override_cleans_url_and_syncs_pathname_on_locale_changes', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    resetPersistedKanbanStore(useKanbanStore.setState)
    window.history.pushState({}, '', `/board/${BOARD_MAIN_ID}?lang=de`)
    vi.resetModules()
    const { useI18nStore } = await import('@/shared/i18n')
    const { AppRouter } = await import('./AppRouter')

    render(<AppRouter />)

    await waitFor(() => {
      expect(screen.getByText(`Home Page:/de/board/${BOARD_MAIN_ID}:${BOARD_MAIN_ID}`)).toBeInTheDocument()
      expect(useI18nStore.getState().locale).toBe('de')
    })

    act(() => {
      useI18nStore.getState().setLocale('es')
    })

    await waitFor(() => {
      expect(screen.getByText(`Home Page:/board/${BOARD_MAIN_ID}:${BOARD_MAIN_ID}`)).toBeInTheDocument()
    })
  })

  it('replaces_the_initial_html_startup_indicator_when_react_mounts', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    resetPersistedKanbanStore(useKanbanStore.setState)
    window.history.pushState({}, '', `/board/${BOARD_MAIN_ID}`)
    vi.resetModules()
    const { AppRouter } = await import('./AppRouter')
    const doc = new DOMParser().parseFromString(indexHtml, 'text/html')
    const root = doc.getElementById('root')!
    document.body.append(root)

    expect(within(root).getByRole('progressbar', { name: 'Cargando Tablero Kanban' })).toBeInTheDocument()

    render(<AppRouter />, { container: root })

    await waitFor(() => {
      expect(root.querySelector('.app-startup')).toBeNull()
      expect(screen.getByText(`Home Page:${`/board/${BOARD_MAIN_ID}`}:${BOARD_MAIN_ID}`)).toBeInTheDocument()
    })
  })

  it('renders_the_board_route_skeleton_on_board_routes_and_calendar_route_skeleton_on_calendar_routes_while_resolving', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    const { MemoryRouter } = await import('react-router-dom')
    const { BoardRouteSkeleton, CalendarRouteSkeleton, RouteContentFallback } = await import('./AppShellRoute')

    const { unmount } = render(
      <MemoryRouter initialEntries={['/board/board-1']}>
        <RouteContentFallback />
      </MemoryRouter>,
    )

    expect(screen.getByTestId('board-route-skeleton')).toBeInTheDocument()
    expect(screen.queryByTestId('calendar-route-skeleton')).toBeNull()
    unmount()

    render(
      <MemoryRouter initialEntries={['/en/calendar/board-1']}>
        <RouteContentFallback />
      </MemoryRouter>,
    )

    expect(screen.getByTestId('calendar-route-skeleton')).toBeInTheDocument()
    expect(screen.queryByTestId('board-route-skeleton')).toBeNull()
    expect(BoardRouteSkeleton).toBeTypeOf('function')
    expect(CalendarRouteSkeleton).toBeTypeOf('function')
  })

  it('prefetches_only_the_calendar_route_when_its_link_gets_pointer_intent', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    const requestIdleCallback = vi.fn<(callback: IdleRequestCallback) => number>().mockImplementation((callback) => {
      callback({ didTimeout: false, timeRemaining: () => 50 })
      return 1
    })
    const cancelIdleCallback = vi.fn()
    vi.stubGlobal('requestIdleCallback', requestIdleCallback)
    vi.stubGlobal('cancelIdleCallback', cancelIdleCallback)
    resetPersistedKanbanStore(useKanbanStore.setState)
    window.history.pushState({}, '', `/board/${BOARD_MAIN_ID}`)
    vi.resetModules()
    const { AppRouter } = await import('./AppRouter')

    const { unmount } = render(<AppRouter />)

    await waitFor(() => {
      expect(screen.getByText(`Home Page:/board/${BOARD_MAIN_ID}:${BOARD_MAIN_ID}`)).toBeInTheDocument()
    })
    expect(requestIdleCallback).not.toHaveBeenCalled()
    expect(lazyPageLoads).toEqual({ calendar: 0, notFound: 0 })

    fireEvent.pointerOver(screen.getByText('Calendar navigation'))

    await waitFor(() => {
      expect(lazyPageLoads.calendar).toBe(1)
    })
    expect(lazyPageLoads.notFound).toBe(0)
    unmount()
  })

  it('prefetches_the_calendar_route_when_its_link_gets_keyboard_focus', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    resetPersistedKanbanStore(useKanbanStore.setState)
    window.history.pushState({}, '', `/board/${BOARD_MAIN_ID}`)
    vi.resetModules()
    const { AppRouter } = await import('./AppRouter')

    render(<AppRouter />)

    await waitFor(() => {
      expect(screen.getByText(`Home Page:/board/${BOARD_MAIN_ID}:${BOARD_MAIN_ID}`)).toBeInTheDocument()
    })
    expect(lazyPageLoads).toEqual({ calendar: 0, notFound: 0 })

    fireEvent.focusIn(screen.getByRole('link', { name: 'Calendar navigation' }))

    await waitFor(() => {
      expect(lazyPageLoads.calendar).toBe(1)
    })
    expect(lazyPageLoads.notFound).toBe(0)
  })

  it.each([
    { condition: 'save_data', connection: { saveData: true } },
    { condition: 'a_slow_2g_connection', connection: { effectiveType: '2g' } },
  ])('does_not_prefetch_calendar_on_$condition', async ({ connection }) => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    Object.defineProperty(navigator, 'connection', { configurable: true, value: connection })
    resetPersistedKanbanStore(useKanbanStore.setState)
    window.history.pushState({}, '', `/board/${BOARD_MAIN_ID}`)
    vi.resetModules()
    const { AppRouter } = await import('./AppRouter')

    const { unmount } = render(<AppRouter />)

    await waitFor(() => {
      expect(screen.getByText(`Home Page:/board/${BOARD_MAIN_ID}:${BOARD_MAIN_ID}`)).toBeInTheDocument()
    })
    fireEvent.pointerOver(screen.getByText('Calendar navigation'))

    expect(lazyPageLoads).toEqual({ calendar: 0, notFound: 0 })
    unmount()
  })
})
