import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '../components/Icon'
import { Empty } from '../components/Modal'
import { useI18n, type MessageKey } from '../i18n'
import { type Route, navigate } from '../lib/router'
import {
  ARCHIVE_PAGE_SIZE,
  archiveRows,
  archiveSites,
  mediaBase,
  mediaUrl,
  prepareWorks,
  sourceKey,
  type Artwork,
  type ArchiveRow,
  type ArchiveSite,
  type ArchiveSource,
} from '../lib/archive'
import '../styles-archive.css'

const siteName = (site: ArchiveSite, website: string) => (site === 'Website' ? website : site)
const categoryKey = (category: string) => ('archive.categories.' + category) as MessageKey

export function ArchiveView({ route }: { route: Route }) {
  const { t } = useI18n()
  const [works, setWorks] = useState<Artwork[]>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    fetch(mediaBase + 'index.json', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error()
        const items: Artwork[] = await response.json()
        if (!Array.isArray(items) || !items.length) throw new Error()
        if (!controller.signal.aborted) setWorks(items)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [attempt])
  if (failed)
    return (
      <Empty
        title={t('archive.failed')}
        action={
          <button
            className="btn btn-soft"
            onClick={() => {
              setFailed(false)
              setAttempt((n) => n + 1)
            }}
          >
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
  const title = useRef<HTMLDivElement>(null)
  const params = route.query
  const site = params.get('site') ?? ''
  const category = params.get('type') ?? ''
  const year = params.get('year') ?? ''
  const q = params.get('q') ?? ''
  const ascending = params.get('order') === 'asc'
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
  const total = Math.max(1, Math.ceil(rows.length / ARCHIVE_PAGE_SIZE))
  const page = Math.min(total, Math.max(1, Math.floor(Number(params.get('page')) || 1)))
  const start = (page - 1) * ARCHIVE_PAGE_SIZE
  const id = params.get('view')
  const current = id ? rows.findIndex((r) => r.work.id === id) : -1
  const update = (changes: Record<string, string>, replace = true) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([key, value]) =>
      value ? next.set(key, value) : next.delete(key),
    )
    navigate('/archive/' + (next.size ? '?' + next.toString() : ''), replace)
  }
  const filter = (key: string, value: string) => update({ [key]: value, page: '', view: '' })
  const changePage = (n: number) => {
    update({ page: n === 1 ? '' : String(n) }, false)
    title.current?.scrollIntoView({ block: 'start' })
  }
  const show = (n: number) => {
    if (n < 0 || n >= rows.length) return
    const p = Math.floor(n / ARCHIVE_PAGE_SIZE) + 1
    update({ view: rows[n].work.id, page: p === 1 ? '' : String(p) }, current >= 0)
  }
  const reset = () => navigate('/archive/', true)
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
      <div ref={title} className="page-head art-intro">
        <div>
          <div className="page-eyebrow">Namori / Archive</div>
          <h2 className="page-title">{t('archive.title')}</h2>
          <p className="page-sub">{t('archive.intro')}</p>
        </div>
        <button
          className="btn btn-soft"
          disabled={!rows.length}
          onClick={() => show(Math.floor(Math.random() * rows.length))}
        >
          <Icon name="shuffle" size={16} />
          {t('archive.random')}
        </button>
      </div>
      <div className="art-sources" role="group" aria-label={t('archive.source')}>
        {(['', ...archiveSites] as const).map((s) => (
          <button
            key={s}
            aria-pressed={site === s}
            onClick={() => update({ site: s, page: '', view: '', type: '', year: '' })}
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
            aria-label={t('archive.placeholder')}
            placeholder={t('archive.placeholder')}
            value={q}
            onChange={(e) => filter('q', e.target.value)}
          />
        </label>
        <select
          className="select"
          aria-label={t('archive.allYears')}
          value={year}
          onChange={(e) => filter('year', e.target.value)}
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
          onChange={(e) => filter('type', e.target.value)}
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
          onChange={(e) => filter('order', e.target.value)}
        >
          <option value="">{t('archive.latest')}</option>
          <option value="asc">{t('archive.earliest')}</option>
        </select>
        <button className="btn btn-ghost" onClick={reset}>
          {t('archive.reset')}
        </button>
      </div>
      <div className="art-results">
        <span role="status">{t('archive.results', { n: rows.length.toLocaleString(locale) })}</span>
        {total > 1 && pager}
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
        <div className="art-grid">
          {rows.slice(start, start + ARCHIVE_PAGE_SIZE).map(({ work, source: s }, i) => (
            <button className="art-card" key={work.id} onClick={() => show(start + i)}>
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
      {total > 1 && <div className="art-bottom">{pager}</div>}
      {current >= 0 && (
        <Viewer
          row={rows[current]}
          position={current}
          variants={index.variants.get(rows[current].work) ?? []}
          total={rows.length}
          group={index.groups.get(sourceKey(rows[current].source)) ?? []}
          onMove={show}
          onSelect={selectSibling}
          onClose={() => update({ view: '' })}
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
        <span>{src.date || t('archive.unknown')}</span>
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
        {src.small && <strong>{t('archive.small')}</strong>}
      </div>
      <div className="art-links">
        <a href={src.url} target="_blank" rel="noopener noreferrer">
          {t('archive.link')} ↗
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
  onClose: () => void
}

function Viewer({ row, group, variants, position, total, onMove, onSelect, onClose }: ViewerProps) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const detail = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(false)
  const { work, source } = row
  const others = work.sources.filter((s) => s !== source)
  useEffect(() => {
    const dialog = ref.current!
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
    }
  }, [])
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
        e.stopPropagation()
        if (e.target instanceof HTMLVideoElement) return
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
          <button className="icon-btn" aria-label={t('archive.close')} onClick={onClose}>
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
