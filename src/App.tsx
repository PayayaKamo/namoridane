import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { navigate, parsePath, useRoute } from './lib/router'
import { notePath } from './lib/notes'
import { useStore } from './state/store'
import { useI18n } from './i18n'
import { Layout } from './components/Layout'
import { Modal, Toasts } from './components/Modal'
import { Icon } from './components/Icon'
import { ErrorBoundary, UnhandledRejectionBanner } from './components/ErrorBoundary'
import { StorageBanner } from './components/StorageBanner'
import { HomeView } from './views/HomeView'
import { CalendarView } from './views/CalendarView'
import { GalleryView } from './views/GalleryView'
import { SearchView } from './views/SearchView'
import { StorylineView } from './views/StorylineView'
import { DateFindView } from './views/DateFindView'
import { ReaderView } from './views/ReaderView'
import { CharactersView } from './views/CharactersView'
import { StatsView } from './views/StatsView'
import { AboutView } from './views/AboutView'
import { DetailView } from './views/DetailView'

const NotesView = lazy(() => import('./views/NotesView').then((m) => ({ default: m.NotesView })))
const ArchiveView = lazy(() => import('./views/ArchiveView').then((m) => ({ default: m.ArchiveView })))

// 管理端视图只在 admin 构建中打包；public 构建会把下面的分支整体折叠掉。
const ReviewView =
  __APP_MODE__ === 'public' ? null : lazy(() => import('./views/ReviewView').then((m) => ({ default: m.ReviewView })))
const DiaryReviewView =
  __APP_MODE__ === 'public'
    ? null
    : lazy(() => import('./views/DiaryReviewView').then((m) => ({ default: m.DiaryReviewView })))
const TagsView =
  __APP_MODE__ === 'public' ? null : lazy(() => import('./views/TagsView').then((m) => ({ default: m.TagsView })))
const CollectionsView =
  __APP_MODE__ === 'public'
    ? null
    : lazy(() => import('./views/CollectionsView').then((m) => ({ default: m.CollectionsView })))
const DataView =
  __APP_MODE__ === 'public' ? null : lazy(() => import('./views/DataView').then((m) => ({ default: m.DataView })))
const CharacterTaggingView =
  __APP_MODE__ === 'public'
    ? null
    : lazy(() =>
        import('./views/CharacterTaggingView').then((m) => ({ default: m.CharacterTaggingView })),
      )

function ViewFallback({ admin = false }: { admin?: boolean }) {
  const { t } = useI18n()
  return (
    <div className="loading-screen">
      <div className="spinner" />
      {t(admin ? 'shell.app.adminLoading' : 'shell.app.archiveLoading')}
    </div>
  )
}

function adminOnly(view: JSX.Element | null, fallback: JSX.Element = <HomeView />) {
  return view ? <Suspense fallback={<ViewFallback admin />}>{view}</Suspense> : fallback
}

function CurrentView({ route }: { route: ReturnType<typeof useRoute> }) {
  switch (route.name) {
    case 'home':
      return <HomeView />
    case 'calendar':
      return <CalendarView route={route} />
    case 'gallery':
      return <GalleryView route={route} />
    case 'notes':
      return (
        <Suspense fallback={<div className="page-sub" role="status"><span className="spinner" /></div>}>
          <NotesView route={route} />
        </Suspense>
      )
    case 'archive':
      return (
        <Suspense fallback={<ViewFallback />}>
          <ArchiveView route={route} />
        </Suspense>
      )
    case 'search':
      return <SearchView route={route} />
    case 'review':
      return adminOnly(ReviewView ? <ReviewView /> : null)
    case 'diary-review':
      return adminOnly(DiaryReviewView ? <DiaryReviewView /> : null)
    case 'tags':
      return adminOnly(TagsView ? <TagsView /> : null)
    case 'characters':
      return <CharactersView route={route} />
    case 'character-tagging':
      return adminOnly(CharacterTaggingView ? <CharacterTaggingView /> : null)
    case 'collections':
    case 'collection':
      return adminOnly(CollectionsView ? <CollectionsView route={route} /> : null)
    case 'storylines':
    case 'storyline':
      return <StorylineView />
    case 'datefind':
      return <DateFindView route={route} />
    case 'reader':
      return <ReaderView route={route} />
    case 'stats':
      return <StatsView />
    case 'data':
      return adminOnly(DataView ? <DataView /> : null)
    case 'about':
      return <AboutView />
    case 'item':
      return <GalleryView route={route} />
    default:
      return <HomeView />
  }
}

export default function App() {
  const { loading, error, toasts, dismissToast, items } = useStore()
  const { t } = useI18n()
  const route = useRoute()
  // Keep the invoking page mounted, including its filters, scroll position and focused card.
  const background = useRef(route.name === 'item' ? parsePath('/gallery') : route)
  useLayoutEffect(() => {
    if (route.name !== 'item') background.current = route
  }, [route])
  const page = route.name === 'item' ? background.current : route
  const [shortcutsOpen, setShortcutsOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (target?.isContentEditable || target?.matches?.('input, textarea, select')) return
      if (document.querySelector('dialog[open], [aria-modal="true"]')) return

      if (e.key === '/') {
        e.preventDefault()
        if (page.name === 'notes') {
          const input = document.querySelector<HTMLInputElement>('[data-notes-search]')
          if (input) input.focus()
          else navigate(notePath('', page.query, { search: '1' }))
          return
        }
        if (page.name === 'archive') {
          document.querySelector<HTMLInputElement>('[data-archive-search]')?.focus()
          return
        }
        const input = document.querySelector<HTMLInputElement>('.topbar .top-search input')
        if (input?.getClientRects().length) input.focus()
        else document.querySelector<HTMLButtonElement>('.topbar .mobile-search')?.click()
      } else if (e.key === '?') {
        setShortcutsOpen(true)
      } else if (e.key.toLowerCase() === 'r' && !e.repeat) {
        if (page.name === 'notes') {
          document.querySelector<HTMLButtonElement>('[data-notes-random]')?.click()
          return
        }
        if (page.name === 'archive') {
          document.querySelector<HTMLButtonElement>('[data-archive-random]')?.click()
          return
        }
        if (page.name === 'reader') return
        if (!items.length) return
        const pick = items[Math.floor(Math.random() * items.length)]
        navigate(`/item/${pick.id}`)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [items, page.name, page.query])

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        {t('shell.app.loading')}
      </div>
    )
  }

  if (error) {
    return (
      <div className="loading-screen" style={{ padding: 40, textAlign: 'center' }}>
        <div className="empty-title">{t('shell.app.noIndexTitle')}</div>
        <div className="muted">
          {t('shell.app.noIndexHintBefore')} <code>npm run data</code>{t('shell.app.noIndexHintAfter', { error })}
        </div>
      </div>
    )
  }

  return (
    <>
      <Layout route={page}>
        <ErrorBoundary key={`${page.name}:${page.param}`}>
          <CurrentView route={page} />
        </ErrorBoundary>
      </Layout>
      {route.name === 'item' && route.param && (
        <ErrorBoundary key={`detail:${route.param}`}>
          <DetailView itemId={route.param} />
        </ErrorBoundary>
      )}
      {shortcutsOpen && (
        <ShortcutPanel
          notes={page.name === 'notes'}
          reading={!!page.param}
          onClose={() => setShortcutsOpen(false)}
        />
      )}
      <Toasts toasts={toasts} onDismiss={dismissToast} />
      <StorageBanner />
      <UnhandledRejectionBanner />
    </>
  )
}

function ShortcutPanel({
  notes,
  reading,
  onClose,
}: {
  notes: boolean
  reading: boolean
  onClose: () => void
}) {
  const { t } = useI18n()
  const rows: [string, string][] = []
  if (notes) {
    if (reading) {
      rows.push(['← / →', t('notes.previous') + ' / ' + t('notes.next')], ['Esc', t('notes.back')])
    } else {
      rows.push(['R', t('notes.random')])
    }
    rows.push(['/', t('notes.search')], ['?', t('shell.shortcuts.panel')])
  } else {
    rows.push(
      ['← / →', t('shell.shortcuts.prevNext')],
      ['Esc', t('shell.shortcuts.close')],
      ['/', t('shell.shortcuts.focusSearch')],
      ['R', t('shell.shortcuts.random')],
      ...(__APP_MODE__ === 'public' ? [] : [['F', t('shell.shortcuts.favorite')] as [string, string]]),
      ['1 / 2', t('shell.shortcuts.tabs')],
      ['?', t('shell.shortcuts.panel')],
    )
  }
  return (
    <Modal title={t('shell.shortcuts.title')} onClose={onClose}>
      <div className="shortcut-list">
        {rows.map(([key, desc]) => (
          <div key={key} className="shortcut-row">
            <kbd>{key}</kbd>
            <span>{desc}</span>
            <Icon name="info" size={14} />
          </div>
        ))}
      </div>
    </Modal>
  )
}
