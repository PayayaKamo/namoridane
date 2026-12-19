import { useCallback, useLayoutEffect, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { containDialogKeys, useModalDialog } from '../components/useModalDialog'
import { Icon } from '../components/Icon'
import { Empty } from '../components/Modal'
import { useI18n, type MessageKey } from '../i18n'
import { type Route, navigate } from '../lib/router'
import {
  ARCHIVE_PAGE_SIZE,
  archiveFilters,
  archiveRows,
  archiveSites,
  useArchiveWorks,
  mediaUrl,
  prepareWorks,
  sourceKey,
  type Artwork,
  type ArchiveRow,
  type ArchiveSite,
  type ArchiveSource,
} from '../lib/archive'
import {
  ARCHIVE_LAYOUT_KEY,
  archivePage,
  packArchive,
  readArchiveLayout,
  type ArchiveLayout,
} from '../lib/archiveLayout'
import { readerPath } from '../lib/reader'
import '../styles-archive.css'

const siteName = (site: ArchiveSite, website: string) => (site === 'Website' ? website : site)
const categoryKey = (category: string) => ('archive.categories.' + category) as MessageKey

export function ArchiveView({ route }: { route: Route }) {
  const { t } = useI18n()
  const { works, failed, retry } = useArchiveWorks()
  if (failed)
    return (
      <Empty
        title={t('archive.failed')}
        action={
          <button className="btn btn-soft" onClick={retry}>
            {t('archive.retry')}
          </button>
        }
      />
    )
  if (!works)
    return (
      <div role="status" className="page-sub">
        {t('archive.title')}…
      </div>
    )
  return <Collection works={works} route={route} />
}

function Collection({ works, route }: { works: Artwork[]; route: Route }) {
  const { t, locale } = useI18n()
  const anchor = useRef<HTMLDivElement>(null)
  const params = route.query
  const { site, category, year, q, ascending } = archiveFilters(params)
  const index = useMemo(() => prepareWorks(works), [works])
  const rows = useMemo(
    () => archiveRows(index, { site, category, year, q, ascending }),
    [index, site, category, year, q, ascending],
  )
  const options = useMemo(() => {
    const types = new Set<string>(),
      years = new Set<string>()
    for (const work of works)
      for (const source of work.sources) {
        if (!site || source.site === site) {
          types.add(source.category)
          years.add(source.date?.slice(0, 4) ?? 'unknown')
        }
      }
    return {
      types: [...types],
      years: [...years].sort((a, b) =>
        a === 'unknown' ? 1 : b === 'unknown' ? -1 : b.localeCompare(a),
      ),
    }
  }, [works, site])
  const layout = readArchiveLayout(params)
  const masonry = layout === 'masonry'
  const { page, start, end, total } = archivePage(rows, params, layout)
  const visible = useMemo(() => rows.slice(start, end), [rows, start, end])
  const id = params.get('view')
  const current = id ? rows.findIndex((r) => r.work.id === id) : -1
  const focus = params.get('focus')
  const toolbar = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const more = useRef<HTMLButtonElement>(null)
  const [refining, setRefining] = useState(false)
  const [width, setWidth] = useState(0)
  const packed = useMemo(
    () => (masonry && width > 0 ? packArchive(visible, width) : null),
    [masonry, visible, width],
  )

  useLayoutEffect(() => {
    const bar = toolbar.current!
    const section = bar.parentElement!
    const header = document.querySelector<HTMLElement>('.topbar')!
    const measure = () => {
      section.style.setProperty('--art-offset', header.offsetHeight + 'px')
      section.style.setProperty('--art-bar', bar.offsetHeight + 'px')
      setWidth(bar.clientWidth)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(header)
    observer.observe(bar)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const selected = toolbar.current?.querySelector<HTMLButtonElement>(
      '.art-sources [aria-pressed=true]',
    )
    if (selected && selected.parentElement) {
      const strip = selected.parentElement
      const left = selected.offsetLeft
      if (
        left < strip.scrollLeft ||
        left + selected.offsetWidth > strip.scrollLeft + strip.clientWidth
      )
        strip.scrollLeft = left - (strip.clientWidth - selected.offsetWidth) / 2
    }
  }, [site, width])

  const ready = !masonry || !!packed
  useLayoutEffect(() => {
    if (!focus || id || !ready) return
    const target = list.current?.querySelector<HTMLElement>(
      '[data-art-id="' + CSS.escape(focus) + '"]',
    )
    if (!target) return
    target.focus({ preventScroll: true })
    const rect = target.getBoundingClientRect()
    if (
      rect.top < (toolbar.current?.getBoundingClientRect().bottom ?? 0) ||
      rect.bottom > window.innerHeight - 66
    )
      target.scrollIntoView({ block: 'center' })
  }, [focus, id, ready, layout])

  const update = useCallback(
    (changes: Record<string, string>, replace = true) => {
      const next = new URLSearchParams(params)
      next.delete('focus')
      Object.entries(changes).forEach(([key, value]) =>
        value ? next.set(key, value) : next.delete(key),
      )
      navigate('/archive/' + (next.size ? '?' + next.toString() : ''), replace)
    },
    [params],
  )

  useEffect(() => {
    const button = more.current
    if (!button || id || !ready || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && button.isConnected && !document.querySelector('dialog[open]')) {
          observer.disconnect()
          update({ page: String(page + 1) })
        }
      },
      { rootMargin: '0px 0px 320px' },
    )
    observer.observe(button)
    return () => observer.disconnect()
  }, [page, id, ready, update])

  // Anchor the controls, rather than the whole page, while refining a long result list.
  const firstResults = () => {
    const marker = anchor.current
    if (
      marker &&
      marker.getBoundingClientRect().top < (toolbar.current?.getBoundingClientRect().top ?? 0) - 1
    )
      marker.scrollIntoView({ block: 'start' })
  }
  const filter = (changes: Record<string, string>) => {
    firstResults()
    update({ ...changes, page: '', view: '' })
  }
  const changePage = (n: number) => {
    firstResults()
    update({ page: n === 1 ? '' : String(n) }, false)
  }
  const firstVisible = () => {
    const top = toolbar.current?.getBoundingClientRect().bottom ?? 0
    const cards = list.current?.querySelectorAll<HTMLElement>('[data-art-id]') ?? []
    for (const card of cards) {
      if (card.getBoundingClientRect().bottom > top + 16) return card.dataset.artId
    }
    return visible[0]?.work.id
  }
  const changeLayout = (next: ArchiveLayout) => {
    if (next === layout) return
    try {
      localStorage.setItem(ARCHIVE_LAYOUT_KEY, next)
    } catch {
      // URL state alone is enough for the current visit.
    }
    const first = firstVisible()
    const atTop =
      (list.current?.getBoundingClientRect().top ?? 0) >=
      (toolbar.current?.getBoundingClientRect().bottom ?? 0)
    const firstPage = Math.floor(rows.findIndex((r) => r.work.id === first) / ARCHIVE_PAGE_SIZE) + 1
    update({
      layout: next,
      focus: atTop && firstPage <= 1 ? '' : (first ?? ''),
      page: firstPage <= 1 ? '' : String(firstPage),
    })
  }
  const read = (startId = firstVisible()) => {
    if (!startId) return
    const query = new URLSearchParams(params)
    query.set('layout', layout)
    navigate(readerPath('archive', startId, query))
  }
  const show = (n: number) => {
    if (n < 0 || n >= rows.length) return
    const p = Math.max(masonry ? page : 1, Math.floor(n / ARCHIVE_PAGE_SIZE) + 1)
    update({ view: rows[n].work.id, page: p === 1 ? '' : String(p) }, current >= 0)
  }
  const reset = () => filter({ site: '', q: '', type: '', year: '', order: '' })
  const selectSibling = (s: ArchiveRow) => {
    const n = rows.findIndex((r) => r.source === s.source)
    if (n >= 0) show(n)
    else
      update(
        { site: s.source.site, q: s.source.key, year: '', type: '', page: '', view: s.work.id },
        false,
      )
  }
  const pager = (
    <nav className="art-pager" aria-label={t('archive.pages')}>
      <button
        className="icon-btn"
        disabled={page <= 1}
        aria-label={t('archive.previous')}
        onClick={() => changePage(page - 1)}
      >
        <Icon name="left" size={16} />
      </button>
      <span>
        {page} / {total}
      </span>
      <button
        className="icon-btn"
        disabled={page >= total}
        aria-label={t('archive.next')}
        onClick={() => changePage(page + 1)}
      >
        <Icon name="right" size={16} />
      </button>
    </nav>
  )
  return (
    <section className="art-archive">
      <div className="page-head art-intro">
        <div>
          <div className="page-eyebrow">Namori / Archive</div>
          <h2 className="page-title">{t('archive.title')}</h2>
          <p className="page-sub">{t('archive.intro')}</p>
        </div>
      </div>
      <div className="art-anchor" ref={anchor} />
      <div className="art-toolbar" ref={toolbar}>
        <div className="art-sources" role="group" aria-label={t('archive.source')}>
          {(['', ...archiveSites] as const).map((s) => (
            <button
              key={s}
              aria-pressed={site === s}
              onClick={() => filter({ site: s, type: '', year: '' })}
            >
              {s ? siteName(s, t('archive.Website')) : t('archive.all')}{' '}
              <span>{s ? index.countBySite.get(s) : works.length}</span>
            </button>
          ))}
        </div>
        <div className="art-filters">
          <label>
            <Icon name="search" size={16} />
            <input
              type="search"
              data-archive-search
              aria-label={t('archive.placeholder')}
              placeholder={t('archive.placeholder')}
              value={q}
              onChange={(e) => filter({ q: e.target.value })}
            />
          </label>
          <button
            className="btn btn-sm art-refine"
            aria-controls="archive-options"
            aria-expanded={refining}
            onClick={() => setRefining(!refining)}
          >
            <Icon name="filter" size={14} />
            {t('archive.refine')}
            {(year || category || ascending) && (
              <b>{[year, category, ascending].filter(Boolean).length}</b>
            )}
          </button>
          <div id="archive-options" className={'art-options' + (refining ? ' expanded' : '')}>
            <select
              className="select"
              aria-label={t('archive.allYears')}
              value={year}
              onChange={(e) => filter({ year: e.target.value })}
            >
              <option value="">{t('archive.allYears')}</option>
              {options.years.map((y) => (
                <option key={y} value={y}>
                  {y === 'unknown' ? t('archive.unknown') : y}
                </option>
              ))}
            </select>
            <select
              className="select"
              aria-label={t('archive.allTypes')}
              value={category}
              onChange={(e) => filter({ type: e.target.value })}
            >
              <option value="">{t('archive.allTypes')}</option>
              {options.types.map((c) => (
                <option key={c} value={c}>
                  {t(categoryKey(c))}
                </option>
              ))}
            </select>
            <select
              className="select"
              aria-label={t('archive.order')}
              value={ascending ? 'asc' : ''}
              onChange={(e) => filter({ order: e.target.value })}
            >
              <option value="">{t('archive.latest')}</option>
              <option value="asc">{t('archive.earliest')}</option>
            </select>
          </div>
          <button className="btn btn-ghost btn-sm art-reset" onClick={reset}>
            {t('archive.reset')}
          </button>
        </div>
        <div className="art-results">
          <span className="art-count" role="status">
            {t('archive.results', { n: rows.length.toLocaleString(locale) })}
          </span>
          <div className="art-layout" role="group" aria-label={t('archive.layout')}>
            {(['grid', 'masonry'] as const).map((mode) => (
              <button
                key={mode}
                aria-pressed={layout === mode}
                aria-label={t(mode === 'grid' ? 'archive.grid' : 'archive.masonry')}
                title={t(mode === 'grid' ? 'archive.grid' : 'archive.masonry')}
                onClick={() => changeLayout(mode)}
              >
                <Icon name={mode} size={15} />
                <span>{t(mode === 'grid' ? 'archive.grid' : 'archive.masonry')}</span>
              </button>
            ))}
          </div>
          <button
            className="btn btn-ghost btn-sm art-random"
            data-archive-random
            aria-label={t('archive.random')}
            title={t('archive.random')}
            disabled={!rows.length}
            onClick={() => show(Math.floor(Math.random() * rows.length))}
          >
            <Icon name="dice" size={17} />
            <span>{t('archive.random')}</span>
          </button>
          <button
            className="btn btn-soft btn-sm art-read"
            disabled={!rows.length}
            onClick={() => read()}
          >
            <Icon name="book" size={15} />
            {t('archive.read')}
          </button>
          {!masonry && total > 1 && pager}
          {masonry && (
            <button
              className="icon-btn art-top"
              title={t('archive.backTop')}
              aria-label={t('archive.backTop')}
              onClick={() => window.scrollTo(0, 0)}
            >
              <Icon name="up" size={17} />
            </button>
          )}
        </div>
      </div>
      {!rows.length ? (
        <Empty
          title={t('archive.none')}
          action={
            <button className="btn btn-soft" onClick={reset}>
              {t('archive.reset')}
            </button>
          }
        />
      ) : (
        <div
          ref={list}
          className={packed ? 'art-grid is-masonry' : 'art-grid'}
          style={packed ? { height: packed.height } : undefined}
        >
          {visible.map(({ work, source: s }, i) => (
            <button
              className="art-card"
              key={work.id}
              data-art-id={work.id}
              style={packed?.positions[i]}
              onClick={() => show(start + i)}
            >
              <span className="art-frame">
                <img
                  src={mediaUrl(work)}
                  alt=""
                  loading={i < 8 ? 'eager' : 'lazy'}
                  decoding="async"
                  width={work.w}
                  height={work.h}
                />
                {s.clip && <span className="art-stack">▶ GIF</span>}
                {s.count && (
                  <span className="art-stack">
                    {s.presentation === 'page' && t('archive.postCapture')}
                    <Icon name="layers" size={13} />
                    {s.part ? s.part + '/' : ''}
                    {s.count}
                  </span>
                )}
              </span>
              <span className="art-caption">
                <span className="art-byline">
                  <b>{siteName(s.site, t('archive.Website'))}</b>
                  <span>{s.date || t('archive.unknown')}</span>
                </span>
                <span className="art-label" lang={s.title ? 'ja' : locale} title={s.title}>
                  {s.title || t(categoryKey(s.category))}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
      {masonry && rows.length > 0 && (
        <div className="art-bottom">
          <span>{t('archive.loaded', { n: end, total: rows.length })}</span>
          {page < total && (
            <button
              className="btn btn-soft"
              ref={more}
              onClick={() => update({ page: String(page + 1) })}
            >
              {t('archive.loadMore')}
            </button>
          )}
          <button className="btn btn-ghost" onClick={() => window.scrollTo(0, 0)}>
            <Icon name="up" size={16} />
            {t('archive.backTop')}
          </button>
        </div>
      )}
      {!masonry && total > 1 && <div className="art-bottom">{pager}</div>}
      {current >= 0 && (
        <Viewer
          row={rows[current]}
          position={current}
          variants={index.variants.get(rows[current].work) ?? []}
          total={rows.length}
          group={index.groups.get(sourceKey(rows[current].source)) ?? []}
          onMove={show}
          onSelect={selectSibling}
          onRead={() => read(rows[current].work.id)}
          onClose={() => update({ view: '', focus: rows[current].work.id })}
        />
      )}
    </section>
  )
}

function SourceInfo({ src }: { src: ArchiveSource }) {
  const { t } = useI18n()
  return (
    <section className="art-record">
      <div className="art-byline">
        <b>{siteName(src.site, t('archive.Website'))}</b>
        <span>
          {src.date || t('archive.unknown')}
          {src.postedJst && ' · ' + src.postedJst + ' JST'}
        </span>
      </div>
      {src.title && <p lang="ja">{src.title}</p>}
      <div className="art-attributes">
        <span>{t(categoryKey(src.category))}</span>
        {src.count && (
          <span>
            {src.part
              ? t('archive.part', { n: src.part, count: src.count })
              : t('archive.partUnknown', { count: src.count })}
          </span>
        )}
        {src.basis && <span>{t(('archive.' + src.basis) as MessageKey)}</span>}
        {src.via && <span>{t(('archive.' + src.via) as MessageKey)}</span>}
        {src.presentation === 'page' && <strong>{t('archive.postCapture')}</strong>}
        {src.presentation === 'sequence' && <span>{t('archive.sourceOrder')}</span>}
        {src.small && <strong>{t('archive.small')}</strong>}
      </div>
      <div className="art-links">
        {src.site === 'note' && (
          <a className="art-essay-link" href={'#/notes/' + src.key + '/'}>
            <Icon name="essay" size={15} />
            {t('archive.readEssay')}
          </a>
        )}
        {src.reference && (
          <a href={src.reference} target="_blank" rel="noopener noreferrer">
            {t('archive.reference')} ↗
          </a>
        )}
        <a href={src.url} target="_blank" rel="noopener noreferrer">
          {src.site === 'Pixiv' ? t('archive.pixivLink') : t('archive.link')} ↗
        </a>
        {src.related && (
          <a href={src.related} target="_blank" rel="noopener noreferrer">
            {t('archive.related')}
            {src.inferred ? ' · ' + t('archive.matched') : ''} ↗
          </a>
        )}
      </div>
      <small>{src.key}</small>
    </section>
  )
}

interface ViewerProps {
  row: ArchiveRow
  group: ArchiveRow[]
  variants: ArchiveRow[]
  position: number
  total: number
  onMove: (position: number) => void
  onSelect: (s: ArchiveRow) => void
  onRead: () => void
  onClose: () => void
}

function Viewer({
  row,
  group,
  variants,
  position,
  total,
  onMove,
  onSelect,
  onRead,
  onClose,
}: ViewerProps) {
  const { t } = useI18n()
  const ref = useModalDialog()
  const detail = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(false)
  const { work, source } = row
  const others = work.sources.filter((s) => s !== source)
  useEffect(() => {
    setZoom(false)
    if (detail.current) {
      detail.current.scrollTop = 0
      detail.current.closest('.art-pane')?.scrollTo(0, 0)
    }
  }, [row])
  const move = (n: number) => {
    if (n >= 0 && n < total) onMove(n)
  }
  return createPortal(
    <dialog
      className="art-viewer"
      ref={ref}
      aria-label={t('archive.title')}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onKeyDown={(e) => {
        containDialogKeys(e)
        if (e.defaultPrevented || e.target instanceof HTMLVideoElement) return
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          move(position + (e.key === 'ArrowLeft' ? -1 : 1))
        }
      }}
    >
      <div className="art-pane">
        <div className="art-head">
          <b>{t('archive.title')}</b>
          <button
            className="icon-btn"
            aria-label={t('archive.prevImg')}
            disabled={position === 0}
            onClick={() => move(position - 1)}
          >
            <Icon name="left" />
          </button>
          <span>
            {position + 1} / {total}
          </span>
          <button
            className="icon-btn"
            aria-label={t('archive.nextImg')}
            disabled={position === total - 1}
            onClick={() => move(position + 1)}
          >
            <Icon name="right" />
          </button>
          <button
            data-initial-focus
            className="icon-btn"
            aria-label={t('archive.close')}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
        <div className={'art-stage' + (zoom ? ' is-zoomed' : '')} key={work.id}>
          {source.clip ? (
            <video
              aria-label={t('archive.play')}
              controls
              playsInline
              loop
              preload="none"
              poster={mediaUrl(work, true)}
              src={'https://video.twimg.com/tweet_video/' + source.clip + '.mp4'}
            />
          ) : (
            <button
              aria-label={t('archive.zoom')}
              aria-pressed={zoom}
              onClick={() => setZoom(!zoom)}
            >
              <img
                src={mediaUrl(work, true)}
                alt={source.title || t(categoryKey(source.category))}
                width={work.w}
                height={work.h}
              />
            </button>
          )}
        </div>
        <div className="art-notes" ref={detail}>
          {source.clip && <p className="page-sub">{t('archive.play')}</p>}
          <button className="btn btn-soft art-read-here" onClick={onRead}>
            <Icon name="book" size={16} /> {t('archive.readHere')}
          </button>
          <SourceInfo src={source} />
          {variants.map((other) => (
            <button
              className="btn btn-soft art-version"
              key={other.work.id}
              onClick={() => onSelect(other)}
            >
              {t('archive.matched')} · {other.source.site} {other.work.w} × {other.work.h}
              <Icon name="right" size={14} />
            </button>
          ))}
          {group.length > 1 && (
            <>
              <h3>{t('archive.more')}</h3>
              <div className="art-strip">
                {group.map((s, i) => (
                  <button
                    key={s.work.id + '-' + i}
                    aria-pressed={s.work.id === work.id}
                    aria-label={t('archive.part', { n: i + 1, count: group.length })}
                    onClick={() => onSelect(s)}
                  >
                    <img src={mediaUrl(s.work)} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            </>
          )}
          {!!others.length && (
            <>
              <h3>{t('archive.other')}</h3>
              {others.map((s, i) => (
                <SourceInfo key={i} src={s} />
              ))}
            </>
          )}
          <p className="page-sub">{t('archive.hint')}</p>
        </div>
      </div>
    </dialog>,
    document.body,
  )
}
