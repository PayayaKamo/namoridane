import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { Icon } from './Icon'
import { LocaleSwitch } from './LocaleSwitch'
import { SiteFooter } from './SiteFooter'
import { ThemeSwitch } from './ThemeSwitch'
import { containDialogKeys, useModalDialog } from './useModalDialog'
import { useStore } from '../state/store'
import { navigate, type Route } from '../lib/router'
import { effectiveDate, parseDateQuery, dayQueryOf } from '../lib/dates'
import { IS_PUBLIC } from '../lib/appMode'
import { restoreFilesFromTrash } from '../lib/trash'
import { useI18n, type MessageKey } from '../i18n'

const NAV_PATHS: Partial<Record<Route['name'], string>> = {
  home: '/',
  archive: '/archive/',
  notes: '/notes/',
  collection: '/collections',
  storyline: '/storylines',
  item: '',
}
const SIDEBAR_KEY = 'namori.sidebar.collapsed'

interface NavEntry {
  path: string
  label: string
  icon: string
  count?: number
  shortLabel?: string
}

function MobileDrawer({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const { t } = useI18n()
  const ref = useModalDialog()
  return (
    <dialog
      ref={ref}
      className="mobile-nav-backdrop"
      aria-label={t('shell.nav.browse')}
      onKeyDown={containDialogKeys}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      {children}
    </dialog>
  )
}

export function Layout({ route, children }: { route: Route; children: ReactNode }) {
  const {
    items,
    itemMap,
    pendingReviewItems,
    annotations,
    tags,
    collections,
    lastDeletion,
    undoDelete,
    notify,
  } = useStore()
  const { t } = useI18n()
  const customTools = route.name === 'archive' || route.name === 'notes' ||
    (route.name === 'reader' && route.query.get('scope') === 'archive')
  const query = customTools || route.name === 'reader' ? '' : route.query.get('q') ?? ''
  const [term, setTerm] = useState(query)
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const mobileSearchRef = useRef<HTMLDivElement>(null)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === '1'
    } catch {
      return false
    }
  })
  const [undoVisible, setUndoVisible] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0')
    } catch {
      // 禁用本地存储时侧栏状态仅在当前页面生效
    }
  }, [collapsed])

  useEffect(() => {
    if (!lastDeletion?.length) {
      setUndoVisible(false)
      return
    }
    setUndoVisible(true)
    const timer = window.setTimeout(() => setUndoVisible(false), 10000)
    return () => window.clearTimeout(timer)
  }, [lastDeletion])

  const handleUndo = async () => {
    if (!lastDeletion?.length) return
    const files = lastDeletion.flatMap((id) => {
      const item = itemMap.get(id)
      return item ? [item.file] : []
    })
    await restoreFilesFromTrash(files)
    undoDelete()
    notify(t('shell.undo.restored', { count: lastDeletion.length }), 'success')
  }

  useEffect(() => {
    setMobileOpen(false)
    setSearchOpen(false)
  }, [route])
  useEffect(() => setTerm(query), [query, route.name])

  // 退出手机布局时释放模态抽屉，避免桌面导航仍被遮住。
  useEffect(() => {
    if (!mobileOpen && !searchOpen) return
    const onResize = () => {
      if (window.innerWidth > 760) {
        setMobileOpen(false)
        setSearchOpen(false)
      }
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [mobileOpen, searchOpen])

  const closeSearch = () => {
    setSearchOpen(false)
    searchButtonRef.current?.focus({ preventScroll: true })
  }

  // 移动端搜索展开时：点空白、Esc 或向下滚动都收起
  useEffect(() => {
    if (!searchOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (mobileSearchRef.current?.contains(event.target as Node)) return
      setSearchOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.isComposing && event.keyCode !== 229) closeSearch()
    }
    const onScroll = () => setSearchOpen(false)
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onScroll)
    }
  }, [searchOpen])

  const pendingCount = useMemo(
    () => items.filter((item) => !effectiveDate(item, annotations[item.id]).confirmed).length,
    [items, annotations],
  )

  const browse: NavEntry[] = [
    { path: '/', label: t('shell.nav.home'), shortLabel: t('shell.mobile.home'), icon: 'home' },
    {
      path: '/gallery',
      label: t('shell.nav.gallery'),
      shortLabel: t('shell.mobile.gallery'),
      icon: 'gallery',
      count: items.length,
    },
    {
      path: '/archive/',
      label: t('shell.nav.archive'),
      shortLabel: t('shell.mobile.archive'),
      icon: 'layers',
      count: __ARCHIVE_COUNT__,
    },
    {
      path: '/notes/',
      label: t('shell.nav.notes'),
      shortLabel: t('shell.mobile.notes'),
      icon: 'essay',
      count: __NOTE_COUNT__,
    },
    { path: '/reader', label: t('shell.nav.reader'), shortLabel: t('shell.mobile.reader'), icon: 'book' },
  ]
  const calendar: NavEntry = {
    path: '/calendar',
    label: t('shell.nav.calendar'),
    shortLabel: t('shell.mobile.calendar'),
    icon: 'calendar',
  }
  const groups: { label: string; items: NavEntry[] }[] = [
    { label: t('shell.nav.browse'), items: browse },
    {
      label: t('shell.nav.diary'),
      items: [
        calendar,
        { path: '/search', label: t('shell.nav.search'), icon: 'search' },
        { path: '/characters', label: t('shell.nav.characters'), icon: 'users' },
        { path: '/storylines', label: t('shell.nav.storylines'), icon: 'sticker' },
        { path: '/stats', label: t('shell.nav.stats'), icon: 'chart' },
      ],
    },
  ]
  if (!IS_PUBLIC) {
    groups.push({
      label: t('shell.nav.organize'),
      items: [
        { path: '/tags', label: t('shell.nav.tags'), icon: 'tag', count: tags.length || undefined },
        { path: '/character-tagging', label: t('shell.nav.characterTagging'), icon: 'eye' },
        { path: '/collections', label: t('shell.nav.collections'), icon: 'folder', count: collections.length || undefined },
        {
          path: '/diary-review',
          label: t('shell.nav.diaryReview'),
          icon: 'checkSquare',
          count: pendingReviewItems.length || undefined,
        },
        { path: '/review', label: t('shell.nav.dateReview'), icon: 'check', count: pendingCount || undefined },
      ],
    })
  }
  groups.push({
    label: IS_PUBLIC ? '' : t('shell.nav.tools'),
    items: [
      ...(IS_PUBLIC ? [] : [{ path: '/data', label: t('shell.nav.data'), icon: 'database' }]),
      { path: '/about', label: t('shell.nav.about'), icon: 'info' },
    ],
  })

  const activePath = NAV_PATHS[route.name] ?? `/${route.name}`

  const title = t(`shell.page.${route.name}.title` as MessageKey)

  const submitSearch = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.keyCode === 229) return
    if (searchOpen) closeSearch()
    const q = term.trim()
    const dateQuery = parseDateQuery(q)
    if (dateQuery) {
      navigate(`/datefind?md=${dayQueryOf(dateQuery)}${dateQuery.year ? `&y=${dateQuery.year}` : ''}`)
      return
    }
    navigate(`/search${q ? `?q=${encodeURIComponent(q)}` : ''}`)
  }

  const openRandom = () => {
    if (!items.length) return
    const pick = items[Math.floor(Math.random() * items.length)]
    navigate(`/item/${pick.id}`)
  }

  const sidebar = (
    <aside id="site-navigation" className={`sidebar${mobileOpen ? ' open' : ''}`}>
      <div className="brand">
        <a
          className="brand-home"
          href="#/"
          aria-label={t('shell.nav.home')}
          onClick={() => setMobileOpen(false)}
        >
          <div className="brand-mark">
            <img src={`${import.meta.env.BASE_URL}namori_icon.webp`} alt="" />
          </div>
          <div className="brand-text">
            <div className="brand-title">{t('shell.siteName')}</div>
            <div className="brand-sub">{t('shell.brandSub')}</div>
          </div>
        </a>
        <button
          className="icon-btn sidebar-close"
          data-initial-focus
          onClick={() => setMobileOpen(false)}
          aria-label={t('shell.aria.closeNav')}
        >
          <Icon name="close" />
        </button>
      </div>
      <nav className="nav" aria-label={t('shell.nav.browse')}>
        {groups.map((group) => (
          <div className="nav-group" key={group.label}>
            {group.label && <div className="nav-label">{group.label}</div>}
            {group.items.map((entry) => (
              <a
                key={entry.path}
                href={`#${entry.path}`}
                className={`nav-item${activePath === entry.path ? ' active' : ''}`}
                aria-current={activePath === entry.path ? 'page' : undefined}
                aria-label={entry.count == null ? entry.label : `${entry.label} · ${entry.count}`}
                title={entry.label}
                onClick={() => setMobileOpen(false)}
              >
                <Icon name={entry.icon} className="nav-icon" size={17} />
                <span className="nav-text">{entry.label}</span>
                {entry.count != null && <span className="nav-badge">{entry.count}</span>}
              </a>
            ))}
          </div>
        ))}
      </nav>
      <div className="sidebar-toggle-bar">
        <button
          className="nav-item sidebar-toggle"
          onClick={() => setCollapsed((value) => !value)}
          title={collapsed ? t('shell.sidebar.expand') : t('shell.sidebar.collapse')}
          aria-label={collapsed ? t('shell.sidebar.expand') : t('shell.sidebar.collapse')}
          aria-pressed={collapsed}
        >
          <Icon name={collapsed ? 'right' : 'left'} className="nav-icon" size={17} />
          <span className="nav-text">{collapsed ? t('shell.sidebar.expand') : t('shell.sidebar.collapse')}</span>
        </button>
      </div>
      <div className="sidebar-foot">
        <div className="sidebar-meta">
          <span>{t('shell.nav.works')}</span>
          <strong>{items.length}</strong>
        </div>
        {!IS_PUBLIC && (
          <div className="sidebar-meta">
            <span>{t('shell.nav.pendingReview')}</span>
            <strong>{pendingReviewItems.length}</strong>
          </div>
        )}
        <LocaleSwitch />
        <ThemeSwitch compact />
      </div>
    </aside>
  )

  return (
    <div className={`app-shell${collapsed ? ' is-collapsed' : ''}`}>
      {mobileOpen ? <MobileDrawer onClose={() => setMobileOpen(false)}>{sidebar}</MobileDrawer> : sidebar}

      <div className="main">
        <header className="topbar">
          <button
            className="icon-btn mobile-menu"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true })
              setMobileOpen(true)
            }}
            aria-label={t('shell.aria.openNav')}
            aria-haspopup="dialog"
            aria-expanded={mobileOpen}
            aria-controls="site-navigation"
          >
            <Icon name="menu" />
          </button>
          <div className="crumb">
            <span>{t('shell.siteName')}</span>
            <Icon name="right" size={12} />
            <b>{title}</b>
          </div>
          {!customTools && (
            <>
              <div className="top-search">
                <Icon name="search" size={15} />
                <input
                  value={term}
                  aria-label={t('shell.nav.search')}
                  placeholder={t('shell.search.placeholder')}
                  onChange={(e) => setTerm(e.target.value)}
                  onKeyDown={submitSearch}
                />
                <kbd>/</kbd>
              </div>
              <button
                ref={searchButtonRef}
                className="icon-btn mobile-search"
                onClick={() => setSearchOpen(true)}
                aria-label={t('shell.aria.openSearch')}
                aria-expanded={searchOpen}
              >
                <Icon name="search" />
              </button>
              {searchOpen && (
                <div className="mobile-search-bar" ref={mobileSearchRef} role="search">
                  <Icon name="search" size={16} />
                  <input
                    autoFocus
                    value={term}
                    aria-label={t('shell.nav.search')}
                    placeholder={t('shell.search.placeholder')}
                    onChange={(e) => setTerm(e.target.value)}
                    onKeyDown={submitSearch}
                  />
                  <button className="icon-btn" onClick={closeSearch} aria-label={t('shell.aria.closeSearch')}>
                    <Icon name="close" size={16} />
                  </button>
                </div>
              )}
              <button className="icon-btn" onClick={openRandom} title={t('shell.random')} aria-label={t('shell.random')}>
                <Icon name="dice" />
              </button>
            </>
          )}
          <LocaleSwitch variant="compact" />
          <button
            className="icon-btn"
            onClick={() => notify(t('shell.search.shortcutTip'), 'default')}
            title={t('shell.shortcuts.title')}
            aria-label={t('shell.aria.shortcuts')}
          >
            <Icon name="info" />
          </button>
        </header>
        <div className="content" role="main">
          {route.name !== 'home' && route.name !== 'about' && route.name !== 'notes' && (
            <h1 className="sr-only">
              {t('shell.siteTitle')} · {title}
            </h1>
          )}
          {children}
          <SiteFooter />
        </div>
      </div>
      {!IS_PUBLIC && undoVisible && lastDeletion?.length ? (
        <div className="undo-bar" role="status">
          <span>{t('shell.undo.deleted', { count: lastDeletion.length })}</span>
          <button className="btn btn-sm btn-primary" onClick={handleUndo}>
            <Icon name="check" size={13} />
            {t('shell.undo.action')}
          </button>
          <button className="icon-btn" onClick={() => setUndoVisible(false)} aria-label={t('shell.aria.close')}>
            <Icon name="close" size={13} />
          </button>
        </div>
      ) : null}

      <nav className="mobile-bottom-nav" aria-label={t('shell.nav.mobileLabel')}>
        {browse.map((entry) => (
          <a
            key={entry.path}
            href={`#${entry.path}`}
            className={activePath === entry.path ? 'active' : ''}
            aria-current={activePath === entry.path ? 'page' : undefined}
            aria-label={entry.label}
          >
            <Icon name={entry.icon} size={19} />
            <span>{entry.shortLabel}</span>
          </a>
        ))}
      </nav>
    </div>
  )
}
