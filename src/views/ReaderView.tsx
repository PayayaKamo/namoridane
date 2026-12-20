import { useEffect, useMemo, useRef, useState } from 'react'
import { navigate, type Route } from '../lib/router'
import { useStore } from '../state/store'
import { Icon } from '../components/Icon'
import { ArchivePlayer } from '../components/ArchivePlayer'
import { formatFullDate, weekdayLabel } from '../lib/dates'
import { IS_PUBLIC } from '../lib/appMode'
import { useI18n, type MessageKey } from '../i18n'
import {
  archiveFilters,
  archiveRows,
  mediaUrl,
  prepareWorks,
  useArchiveWorks,
  type ArchiveSource,
} from '../lib/archive'
import {
  archiveReturnPath,
  diaryStartIndex,
  readerKeyTarget,
  readerPath,
  readerScope,
  swipeStep,
  type ReaderScope,
} from '../lib/reader'
import '../styles-reader.css'

const BASE = import.meta.env.BASE_URL

export function ReaderView({ route }: { route: Route }) {
  const { notify } = useStore()
  const { t } = useI18n()
  const scope = readerScope(route.query, IS_PUBLIC)
  const section = scope === 'archive' ? 'archive' : 'diary'
  const saved = useRef({ diary: readerPath('diary'), archive: readerPath('archive') })
  const shell = useRef<HTMLDivElement>(null)
  const [fullscreen, setFullscreen] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    const sync = () => setFullscreen(document.fullscreenElement === shell.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await shell.current?.requestFullscreen()
    } catch {
      notify(t('browse.reader.fullscreenUnsupported'), 'default')
    }
  }

  const switchSection = (next: 'archive' | 'diary') => {
    if (section === next) return
    saved.current[section] = readerPath(scope, route.query.get('start'), route.query)
    navigate(saved.current[next])
  }

  const fullscreenLabel = t(
    fullscreen ? 'browse.reader.exitFullscreen' : 'browse.reader.fullscreen',
  )
  return (
    <div className="reader reader-book" ref={shell}>
      <div className="book-tools">
        <div className="reader-scope" role="group" aria-label={t('browse.reader.scopeAria')}>
          {(['diary', 'archive'] as const).map((value) => (
            <button
              key={value}
              className={section === value ? 'active' : ''}
              aria-pressed={section === value}
              onClick={() => switchSection(value)}
            >
              <Icon name={value === 'diary' ? 'book' : 'layers'} size={15} />
              {t(value === 'diary' ? 'browse.reader.scopeDiary' : 'browse.reader.scopeArchive')}
            </button>
          ))}
        </div>
        {!IS_PUBLIC && section === 'diary' && (
          <label className="book-all">
            <input
              type="checkbox"
              checked={scope === 'all'}
              onChange={(e) =>
                navigate(
                  readerPath(e.target.checked ? 'all' : 'diary', route.query.get('start')),
                  true,
                )
              }
            />
            {t('common.all')}
          </label>
        )}
        <span className="book-hint">{t('browse.reader.hint')}</span>
        <button
          className="icon-btn"
          onClick={toggleFullscreen}
          title={fullscreenLabel}
          aria-label={fullscreenLabel}
        >
          <Icon name={fullscreen ? 'shrink' : 'expand'} size={18} />
        </button>
      </div>
      {scope === 'archive' ? (
        <ArchiveReader query={route.query} />
      ) : (
        <DiaryReader query={route.query} scope={scope} />
      )}
    </div>
  )
}

function DiaryReader({
  query,
  scope,
}: {
  query: URLSearchParams
  scope: Exclude<ReaderScope, 'archive'>
}) {
  const { items, confirmedDiaryItems, itemMap, getDate, annotations, toggleFavorite } = useStore()
  const { t } = useI18n()
  const pool = IS_PUBLIC || scope === 'all' ? items : confirmedDiaryItems
  const ordered = useMemo(
    () =>
      [...pool].sort(
        (a, b) => getDate(a).iso.localeCompare(getDate(b).iso) || a.postIndex - b.postIndex,
      ),
    [pool, getDate],
  )
  const index = diaryStartIndex(ordered, itemMap.get(query.get('start') ?? ''), getDate)
  const item = ordered[index]
  if (!item)
    return (
      <div className="book-message">
        <p>{t(IS_PUBLIC ? 'browse.reader.emptyPublic' : 'browse.reader.empty')}</p>
        <button className="btn" onClick={() => navigate(IS_PUBLIC ? '/' : '/gallery/')}>
          {t(IS_PUBLIC ? 'browse.reader.backHome' : 'browse.reader.goGallery')}
        </button>
      </div>
    )

  const date = getDate(item)
  const next = ordered[index + 1]
  return (
    <Pages
      index={index}
      total={ordered.length}
      move={(n) => navigate(readerPath(scope, ordered[n].id), true)}
      src={BASE + item.large}
      preload={next && BASE + next.large}
      alt={t('browse.reader.imageAlt', { date: date.iso || t('common.dateUnknown') })}
      title={formatFullDate(date.iso)}
      subtitle={[
        weekdayLabel(date.iso),
        t('browse.reader.published', { date: formatFullDate(item.publishedAt) }),
      ]
        .filter(Boolean)
        .join(' · ')}
      detailPath={`/item/${encodeURIComponent(item.id)}/`}
      exitPath="/gallery/"
      exitLabel={t('browse.reader.exit')}
      favorite={annotations[item.id]?.favorite}
      onFavorite={IS_PUBLIC ? undefined : () => toggleFavorite([item.id])}
    />
  )
}

function ArchiveReader({ query }: { query: URLSearchParams }) {
  const { t } = useI18n()
  const { works, failed, retry } = useArchiveWorks()
  const prepared = useMemo(() => works && prepareWorks(works), [works])
  const { site, category, year, q, ascending } = archiveFilters(query)
  const rows = useMemo(
    () => (prepared ? archiveRows(prepared, { site, category, year, q, ascending }) : []),
    [prepared, site, category, year, q, ascending],
  )
  const start = query.get('start')
  const index = start
    ? Math.max(
        0,
        rows.findIndex((row) => row.work.id === start),
      )
    : 0
  const current = rows[index]
  if (!current)
    return (
      <div className="book-message" role="status">
        <p>{t(failed ? 'archive.failed' : works ? 'archive.none' : 'common.loading')}</p>
        {failed && (
          <button className="btn" onClick={retry}>
            {t('archive.retry')}
          </button>
        )}
        <button className="btn btn-ghost" onClick={() => navigate(archiveReturnPath(query))}>
          {t('browse.reader.backArchive')}
        </button>
      </div>
    )

  const { work, source } = current
  const sourceName = source.site === 'Website' ? t('archive.Website') : source.site
  const title = source.title || t(('archive.categories.' + source.category) as MessageKey)
  const subtitle = [
    sourceName,
    source.date || t('archive.unknown'),
    source.clip && source.title && t(('archive.categories.' + source.category) as MessageKey),
    source.basis && t(('archive.' + source.basis) as MessageKey),
    source.presentation === 'page' && t('archive.postCapture'),
    source.presentation === 'sequence' && t('archive.sourceOrder'),
    source.count &&
      (source.part
        ? t('archive.part', { n: source.part, count: source.count })
        : t('archive.partUnknown', { count: source.count })),
  ]
    .filter(Boolean)
    .join(' · ')
  const next = rows[index + 1]
  return (
    <Pages
      index={index}
      total={rows.length}
      move={(n) => navigate(readerPath('archive', rows[n].work.id, query), true)}
      src={mediaUrl(work, true)}
      video={source.clip ? source : undefined}
      preload={next && mediaUrl(next.work, true)}
      alt={`${title} · ${subtitle}`}
      title={title}
      subtitle={subtitle}
      detailPath={archiveReturnPath(query, index, work.id, true)}
      exitPath={archiveReturnPath(query, index, work.id)}
      exitLabel={t('browse.reader.backArchive')}
    />
  )
}

interface PageProps {
  index: number
  total: number
  move: (position: number) => void
  src: string
  video?: ArchiveSource
  preload?: string
  alt: string
  title: string
  subtitle: string
  detailPath: string
  exitPath: string
  exitLabel: string
  favorite?: boolean
  onFavorite?: () => void
}

function Pages({
  index,
  total,
  move,
  src,
  video,
  preload,
  alt,
  title,
  subtitle,
  detailPath,
  exitPath,
  exitLabel,
  favorite,
  onFavorite,
}: PageProps) {
  const { t } = useI18n()
  const touch = useRef<{ x: number; y: number } | null>(null)
  const go = (position: number) => {
    if (position >= 0 && position < total && position !== index) move(position)
  }
  useEffect(() => {
    if (preload) {
      const image = new Image()
      image.src = preload
    }
  }, [preload])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return
      const target = e.target as HTMLElement | null
      if (target?.isContentEditable || target?.closest?.('input, textarea, select, dialog, video'))
        return
      if (document.querySelector('dialog[open], [aria-modal="true"]')) return
      if (e.key.toLowerCase() === 'f' && !e.repeat) onFavorite?.()
      if (e.key.toLowerCase() === 'r' && !e.repeat) {
        const random = Math.floor(Math.random() * total)
        if (random !== index) move(random)
        return
      }
      const next = readerKeyTarget(e.key, index, total)
      if (next === null) return
      e.preventDefault()
      if (next !== index) move(next)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, total, move, onFavorite])

  return (
    <>
      <div
        className="book-stage"
        onTouchStart={(e) => {
          const p = e.touches[0]
          touch.current = !video && e.touches.length === 1 ? { x: p.clientX, y: p.clientY } : null
        }}
        onTouchCancel={() => {
          touch.current = null
        }}
        onTouchEnd={(e) => {
          const start = touch.current
          touch.current = null
          if (!start || e.touches.length || (window.visualViewport?.scale ?? 1) > 1) return
          const p = e.changedTouches[0]
          go(index + swipeStep(p.clientX - start.x, p.clientY - start.y))
        }}
      >
        {video ? (
          <ArchivePlayer key={video.clip} source={video} poster={src} />
        ) : (
          <PageImage key={src} src={src} alt={alt} />
        )}
      </div>
      <div className="book-caption">
        <div className="book-meta" aria-live="polite" aria-atomic="true">
          <strong title={title}>{title}</strong>
          <span title={subtitle}>{subtitle}</span>
        </div>
        {onFavorite && (
          <button
            className="icon-btn"
            onClick={onFavorite}
            title={t('browse.reader.favorite')}
            aria-label={t('browse.reader.favorite')}
            aria-pressed={!!favorite}
          >
            <Icon name={favorite ? 'heartFill' : 'heart'} size={17} />
          </button>
        )}
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(detailPath)}>
          <Icon name="info" size={15} />
          {t('browse.reader.details')}
        </button>
        <button
          className="btn btn-ghost btn-sm book-exit"
          onClick={() => navigate(exitPath)}
          title={exitLabel}
          aria-label={exitLabel}
        >
          <Icon name="close" size={16} />
          <span>{exitLabel}</span>
        </button>
      </div>
      <div className="book-controls">
        <button
          className="icon-btn"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          aria-label={t('browse.reader.prevPage')}
        >
          <Icon name="left" size={20} />
        </button>
        <Seek index={index} total={total} move={go} />
        <button
          className="icon-btn"
          onClick={() => go(index + 1)}
          disabled={index === total - 1}
          aria-label={t('browse.reader.nextPage')}
        >
          <Icon name="right" size={20} />
        </button>
      </div>
    </>
  )
}

function PageImage({ src, alt }: { src: string; alt: string }) {
  const { t } = useI18n()
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>('loading')
  if (state === 'failed')
    return (
      <div className="book-message">
        <p>{t('browse.reader.imageFailed')}</p>
        <button className="btn" onClick={() => setState('loading')}>
          {t('archive.retry')}
        </button>
      </div>
    )
  return (
    <>
      {state === 'loading' && (
        <span className="spinner" role="status" aria-label={t('common.loading')} />
      )}
      <img
        src={src}
        alt={alt}
        draggable={false}
        onLoad={() => setState('loaded')}
        onError={() => setState('failed')}
        style={{ opacity: state === 'loaded' ? 1 : 0 }}
      />
    </>
  )
}

// Preview the target number while scrubbing, then fetch just the chosen image.
function Seek({ index, total, move }: Pick<PageProps, 'index' | 'total' | 'move'>) {
  const { t } = useI18n()
  const [preview, setPreview] = useState<number | null>(null)
  const dragging = useRef(false)
  const commit = (value: number) => {
    dragging.current = false
    setPreview(null)
    move(value)
  }
  return (
    <>
      <input
        className="book-seek"
        type="range"
        min={1}
        max={total}
        disabled={total < 2}
        value={(preview ?? index) + 1}
        aria-label={t('browse.reader.progress')}
        onPointerDown={(e) => {
          dragging.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerUp={(e) => commit(e.currentTarget.valueAsNumber - 1)}
        onPointerCancel={() => {
          dragging.current = false
          setPreview(null)
        }}
        onBlur={(e) => {
          if (dragging.current) commit(e.currentTarget.valueAsNumber - 1)
        }}
        onChange={(e) => {
          const n = e.currentTarget.valueAsNumber - 1
          if (dragging.current) setPreview(n)
          else move(n)
        }}
      />
      <span className="reader-count num">
        {(preview ?? index) + 1} / {total}
      </span>
    </>
  )
}
