import { Suspense, lazy, useEffect, type ComponentType, type ReactElement } from 'react'
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
  useLocation,
  useRouteError,
  type RouteObject,
} from 'react-router-dom'
import { useKanbanStore } from '@/shared/api'
import {
  PREFIXED_LOCALES,
  extractPathLocale,
  resolveSupportedLocale,
  stripLocalePrefix,
  useI18nStore,
  useTranslation,
} from '@/shared/i18n'
import { buildBoardPath, resolveFallbackBoardId, type BoardViewRoute } from '@/entities/board'
import { HomePage } from '@/pages/home'
import { APP_ROUTE_PATHS, type AppRoutePath } from '../model/routePaths'
import { useSyncBoardRoute } from '../model/useSyncBoardRoute'
import { AppShellRoute, BoardRouteSkeleton, CalendarRouteSkeleton } from './AppShellRoute'
import styles from './RouteErrorBoundary.module.css'

type PageModule = { default: ComponentType }

interface NetworkInformationLike {
  readonly saveData?: boolean
  readonly effectiveType?: string
}

const CALENDAR_ROUTE_PATH = /^\/calendar\/[^/]+\/?$/

function isConstrainedConnection(): boolean {
  const connection = (navigator as Navigator & { connection?: NetworkInformationLike }).connection
  if (!connection) return false
  if (connection.saveData === true) return true
  return (
    connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g' || connection.effectiveType === '3g'
  )
}

const loadCalendarPage = (): Promise<PageModule> =>
  import('@/pages/calendar').then((module) => ({ default: module.CalendarPage }))

const CalendarPage = lazy(loadCalendarPage)
const NotFoundPage = lazy(() => import('@/pages/not-found').then((module) => ({ default: module.NotFoundPage })))

function isCalendarNavigationTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false

  const link = target.closest<HTMLAnchorElement>('a[href]')
  if (!link || link.origin !== window.location.origin) return false

  return CALENDAR_ROUTE_PATH.test(stripLocalePrefix(link.pathname))
}

function usePrefetchCalendarOnIntent() {
  useEffect(() => {
    if (isConstrainedConnection()) {
      return undefined
    }

    let loadStarted = false
    const prefetchCalendar = (event: Event) => {
      if (loadStarted || !isCalendarNavigationTarget(event.target)) return

      loadStarted = true
      void loadCalendarPage().catch((error: unknown) => {
        loadStarted = false
        console.warn({ event: 'page-prefetch-failed', page: 'calendar', error })
      })
    }

    document.addEventListener('pointerover', prefetchCalendar)
    document.addEventListener('focusin', prefetchCalendar)

    return () => {
      document.removeEventListener('pointerover', prefetchCalendar)
      document.removeEventListener('focusin', prefetchCalendar)
    }
  }, [])
}

// The error is for whoever debugs and goes to the console; the screen says what happened and what the
// reader can do. #texts-the-interface-says-only-in-english
function RouteErrorBoundary() {
  const { t } = useTranslation()
  const error = useRouteError()

  useEffect(() => {
    console.error('[RouteErrorBoundary]', error)
  }, [error])

  return (
    <div className={styles.container}>
      <h1 className={styles.heading}>{t('error.title')}</h1>
      <p className={styles.message}>{t('error.description')}</p>
      <button type="button" className={styles.reloadButton} onClick={() => window.location.reload()}>
        {t('error.reload')}
      </button>
    </div>
  )
}

function ActiveBoardRedirect({ view }: { view: BoardViewRoute }) {
  const location = useLocation()
  const locale = useI18nStore((state) => state.locale)
  const boards = useKanbanStore((state) => state.boards)
  const activeBoardId = useKanbanStore((state) => state.activeBoardId)
  const targetBoardId = resolveFallbackBoardId(boards, activeBoardId)

  if (!targetBoardId) {
    return view === 'calendar' ? <CalendarRouteSkeleton /> : <BoardRouteSkeleton />
  }

  const queryLocale = resolveSupportedLocale(new URLSearchParams(location.search).get('lang'))
  const targetLocale = queryLocale ?? extractPathLocale(location.pathname) ?? locale

  return <Navigate to={buildBoardPath(view, targetBoardId, targetLocale)} replace />
}

function BoardPageRoute() {
  const isReady = useSyncBoardRoute('board')

  if (!isReady) {
    return <BoardRouteSkeleton />
  }

  return (
    <Suspense fallback={<BoardRouteSkeleton />}>
      <HomePage />
    </Suspense>
  )
}

function CalendarPageRoute() {
  const isReady = useSyncBoardRoute('calendar')

  if (!isReady) {
    return <CalendarRouteSkeleton />
  }

  return (
    <Suspense fallback={<CalendarRouteSkeleton />}>
      <CalendarPage />
    </Suspense>
  )
}

const ROUTE_ELEMENTS: Record<AppRoutePath, ReactElement> = {
  'board/:boardId': <BoardPageRoute />,
  calendar: <ActiveBoardRedirect view="calendar" />,
  'calendar/:boardId': <CalendarPageRoute />,
}

const boardRoutes: RouteObject[] = [
  {
    index: true,
    element: <ActiveBoardRedirect view="board" />,
  },
  ...APP_ROUTE_PATHS.map((path) => ({ path, element: ROUTE_ELEMENTS[path] })),
  {
    path: '*',
    element: <NotFoundPage />,
  },
]

const router = createBrowserRouter([
  {
    path: '/',
    errorElement: <RouteErrorBoundary />,
    element: <AppShellRoute />,
    children: [
      ...boardRoutes,
      ...PREFIXED_LOCALES.map((locale) => ({
        path: locale,
        children: boardRoutes,
      })),
    ],
  },
])

export function AppRouter() {
  usePrefetchCalendarOnIntent()

  return <RouterProvider router={router} />
}
