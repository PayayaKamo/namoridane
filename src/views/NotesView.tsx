import { useEffect, useMemo, useState, useRef, useLayoutEffect, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '../components/Icon'
import { Empty } from '../components/Modal'
import { containDialogKeys, useModalDialog } from '../components/useModalDialog'
import { useI18n } from '../i18n'
import { applyNoteSeo, applyRouteSeo } from '../lib/seo'
import { navigate, siteHref, type Route } from '../lib/router'
import {
  notePath,
  noteExcerpt,
  noteImageUrl,
  noteTags,
  filterNotes,
  prepareNotes,
  translatorNotes,
  type NoteArticle,
  type NoteLanguage,
  type NoteImage,
  type NoteFootnote,
  type NoteBlock,
} from '../lib/notes'
import '../styles-notes.css'

const LANG = 'namori.notes.language'
const SIZE = 'namori.notes.size'
const BOOKMARK = 'namori.notes.bookmark'

function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* Reading works even without storage. */
  }
}
function bookmark() {
  try {
    const mark = JSON.parse(read(BOOKMARK) ?? 'null')
    if (
      typeof mark?.key === 'string' &&
      Number.isFinite(mark.ratio) &&
      mark.ratio >= 0 &&
      mark.ratio <= 1
    )
      return { key: mark.key as string, ratio: mark.ratio as number }
  } catch {
    /* Discard a partial or obsolete bookmark. */
  }
}

let cached: NoteArticle[] | undefined

export function NotesView({ route }: { route: Route }) {
  const { t } = useI18n()
  const [articles, setArticles] = useState<NoteArticle[] | undefined>(cached)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (articles) return
    const controller = new AbortController()
    fetch(import.meta.env.BASE_URL + 'notes-data/index.json', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error()
        const data: NoteArticle[] = await response.json()
        if (!Array.isArray(data) || !data.length) throw new Error()
        if (controller.signal.aborted) return
        cached = data
        setArticles(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [attempt, articles])
  if (failed)
    return (
      <Empty
        icon="book"
        title={t('notes.failed')}
        action={
          <button
            className="btn"
            onClick={() => {
              setFailed(false)
              setAttempt((n) => n + 1)
            }}
          >
            {t('notes.retry')}
          </button>
        }
      />
    )
  if (!articles)
    return (
      <div className="page-sub" role="status">
        {t('notes.loading')}
      </div>
    )
  return <Library route={route} articles={articles} />
}

type ReaderLink = { path: string; className?: string; label?: string; children: React.ReactNode }

function NoteLink({ path, label, className, children }: ReaderLink) {
  // Keep real URLs for new tabs, copying and opening the static Pages entry.
  function follow(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return
    event.preventDefault()
    navigate(path)
  }
  return (
    <a className={className} aria-label={label} href={siteHref(path)} onClick={follow}>
      {children}
    </a>
  )
}

function Library({ route, articles }: { route: Route; articles: NoteArticle[] }) {
  const { t, locale } = useI18n()
  const query = route.query
  const index = useMemo(() => prepareNotes(articles), [articles])
  const result = useMemo(() => filterNotes(index, query), [index, query])
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const bar = document.querySelector<HTMLElement>('.topbar')
    if (!bar) return
    const measure = () => root.current?.style.setProperty('--note-offset', bar.offsetHeight + 'px')
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(bar)
    return () => observer.disconnect()
  }, [])
  const position = result.findIndex((a) => a.key === route.param)
  // A shared link still opens its essay if the associated filters have become stale.
  const article = position < 0 ? articles.find((a) => a.key === route.param) : result[position]
  useEffect(() => {
    if (route.param && !article) applyRouteSeo({ ...route, param: '' })
  }, [route, article, locale])
  return (
    <section ref={root} className="notes">
      {!route.param ? (
        <Catalogue articles={articles} result={result} query={query} />
      ) : article ? (
        <Essay
          key={article.key}
          article={article}
          query={query}
          result={result}
          position={position}
        />
      ) : (
        <Empty
          icon="book"
          title={t('notes.missing')}
          action={
            <NoteLink className="btn" path={notePath()}>
              {t('notes.contents')}
            </NoteLink>
          }
        />
      )}
    </section>
  )
}

type CatalogueProps = { articles: NoteArticle[]; result: NoteArticle[]; query: URLSearchParams }

const editions = [
  { file: 'namori-note.pdf', label: 'notes.pdfNote', hint: 'notes.pdfNoteHint' },
  { file: 'namori-web.pdf', label: 'notes.pdfWeb', hint: 'notes.pdfWebHint' },
] as const

export function NoteDownloads() {
  const { t } = useI18n()
  return (
    <div className="notes-downloads" role="group" aria-label={t('notes.pdfDownload')}>
      <div>
        <strong>{t('notes.pdfDownload')}</strong>
        <small>{t('notes.pdfSpecs')}</small>
      </div>
      <div className="notes-editions">
        {editions.map(({ file, label, hint }) => (
          <a
            key={file}
            className="btn"
            href={import.meta.env.BASE_URL + 'notes-data/' + file}
            download={file}
            aria-label={t('notes.pdfDownload') + ' · ' + t(label)}
            title={t(hint)}
          >
            <Icon name="download" size={16} />
            {t(label)}
          </a>
        ))}
      </div>
    </div>
  )
}

function Catalogue({ articles, result, query }: CatalogueProps) {
  const { t, locale } = useI18n()
  const language = locale === 'zh' ? 'zh' : 'ja'
  const q = query.get('q') ?? ''
  const tag = query.get('tag') ?? ''
  const year = query.get('year') ?? ''
  const month = query.get('month') ?? ''
  const order = query.get('order') === 'asc' ? 'asc' : ''
  const years = Array.from(new Set(articles.map((a) => a.date.slice(0, 4))))
    .sort()
    .reverse()
  const months = Array.from(
    new Set(
      articles.filter((a) => !year || a.date.startsWith(year)).map((a) => a.date.slice(5, 7)),
    ),
  ).sort()
  const search = useRef<HTMLInputElement>(null)
  const cards = useRef<HTMLDivElement>(null)
  const prev = useMemo(bookmark, [])
  const featured =
    articles.find((a) => a.key === prev?.key) ??
    articles.find((a) => a.key === 'nfbedebedff43') ??
    articles[0]
  const resume = prev?.key === featured.key
  const focus = query.get('focus')
  const searching = query.has('search')
  useLayoutEffect(() => {
    if (searching) {
      window.scrollTo(0, 0)
      search.current?.focus({ preventScroll: true })
      return
    }
    if (!focus) return
    const current = cards.current?.querySelector<HTMLAnchorElement>(
      '[data-essay="' + CSS.escape(focus) + '"] a',
    )
    if (!current) return
    current.focus({ preventScroll: true })
    current.scrollIntoView({ block: 'center' })
  }, [focus, searching])
  const filters = useRef<HTMLDivElement>(null)
  const change = (changes?: Record<string, string>) => {
    const header = filters.current
    if (
      header &&
      header.getBoundingClientRect().top <= parseFloat(getComputedStyle(header).top) + 1
    ) {
      const intro = header.previousElementSibling
      if (intro)
        window.scrollBy(
          0,
          intro.getBoundingClientRect().bottom - parseFloat(getComputedStyle(header).top),
        )
    }
    navigate(changes ? notePath('', query, changes) : notePath(), true)
  }
  const reset = () => change()
  const choose = () => {
    const article = result[Math.floor(Math.random() * result.length)]
    if (article) navigate(notePath(article.key, query))
  }
  return (
    <>
      <div className="notes-intro">
        <div>
          <div className="page-eyebrow">
            なもり · note &nbsp; {years[years.length - 1]} — {years[0]}
          </div>
          <h1 className="page-title">{t('notes.title')}</h1>
          <p>{t('notes.lead', { count: articles.length })}</p>
        </div>
        <NoteLink
          path={notePath(featured.key, undefined, resume ? { resume: '1' } : {})}
          className="notes-pick"
        >
          <img
            width={featured.cover.w}
            height={featured.cover.h}
            src={noteImageUrl(featured.cover)}
            alt=""
          />
          <span>
            <small>
              {t(resume ? 'notes.resume' : 'notes.pick')}
              {resume && prev.ratio > 0 && ' · ' + Math.round(prev.ratio * 100) + '%'}
            </small>
            <strong lang={language}>{featured.title[language]}</strong>
          </span>
          <Icon name="right" size={16} />
        </NoteLink>
      </div>
      <NoteDownloads />
      <div ref={filters} className="notes-filters">
        <div className="notes-topics" role="group" aria-label={t('notes.tagList')}>
          {(['', ...noteTags] as const).map((topic) => (
            <button key={topic} aria-pressed={topic === tag} onClick={() => change({ tag: topic })}>
              {topic ? t(`notes.${topic}`) : t('notes.allTags')}
            </button>
          ))}
        </div>
        <div className="notes-fields">
          <label>
            <Icon name="search" size={16} />
            <input
              ref={search}
              data-notes-search
              type="search"
              value={q}
              placeholder={t('notes.placeholder')}
              aria-label={t('notes.search')}
              onChange={(e) => change({ q: e.target.value })}
            />
          </label>
          <select
            className="select"
            value={year}
            onChange={(e) => change({ year: e.target.value, month: '' })}
            aria-label={t('notes.year')}
          >
            <option value="">{t('notes.year')}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={month}
            onChange={(e) => change({ month: e.target.value })}
            aria-label={t('notes.month')}
          >
            <option value="">{t('notes.month')}</option>
            {months.map((m) => (
              <option key={m} value={m}>
                {new Intl.DateTimeFormat(locale, { month: 'short' }).format(
                  new Date(2000, Number(m) - 1),
                )}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={order}
            onChange={(e) => change({ order: e.target.value })}
            aria-label={t('notes.sort')}
          >
            <option value="">{t('notes.newest')}</option>
            <option value="asc">{t('notes.oldest')}</option>
          </select>
          <button className="btn btn-ghost btn-sm" onClick={reset}>
            {t('notes.reset')}
          </button>
        </div>
        <div className="notes-status">
          <span role="status">{t('notes.results', { count: result.length })}</span>
          <button
            data-notes-random
            className="btn btn-sm btn-ghost"
            onClick={choose}
            disabled={!result.length}
          >
            <Icon name="dice" size={16} />
            {t('notes.random')}
          </button>
        </div>
      </div>
      {!result.length && (
        <Empty
          icon="search"
          title={t('notes.empty')}
          action={
            <button className="btn" onClick={reset}>
              {t('notes.reset')}
            </button>
          }
        />
      )}
      <div className="notes-list" ref={cards}>
        {result.map((article, i) => {
          const { cover, title, date } = article
          const excerpt = noteExcerpt(article, language, q)
          return (
            <article key={article.key} data-essay={article.key}>
              <NoteLink path={notePath(article.key, query)} className="notes-card">
                <img
                  alt=""
                  loading={i < 6 ? 'eager' : 'lazy'}
                  decoding="async"
                  width={cover.w}
                  height={cover.h}
                  src={noteImageUrl(cover)}
                />
                <div className="notes-preview">
                  <div className="notes-byline">
                    <time dateTime={date}>{date}</time>
                    <span>{t(`notes.${article.tag}`)}</span>
                  </div>
                  <h2 lang={language}>{title[language]}</h2>
                  <p lang={excerpt.lang}>{excerpt.text}</p>
                </div>
              </NoteLink>
            </article>
          )
        })}
      </div>
      {result.length > 4 && (
        <button className="btn notes-top" onClick={() => window.scrollTo(0, 0)}>
          <Icon name="up" size={16} />
          {t('notes.top')}
        </button>
      )}
    </>
  )
}

type EssayProps = Omit<CatalogueProps, 'articles'> & { article: NoteArticle; position: number }

function Essay({ article, query, result, position }: EssayProps) {
  const { locale, t } = useI18n()
  const [language, setLanguage] = useState<NoteLanguage>(() => {
    const saved = read(LANG)
    return saved === 'zh' || saved === 'ja' || saved === 'pair'
      ? saved
      : locale === 'zh'
        ? 'zh'
        : 'ja'
  })
  const [size, setSize] = useState(() => {
    const saved = Number(read(SIZE))
    return saved >= 15 && saved <= 23 ? saved : 17
  })
  const [expanded, setExpanded] = useState<NoteImage>()
  const content = useRef<HTMLElement>(null)
  const progress = useRef<HTMLProgressElement>(null)
  const primary = language === 'zh' ? 'zh' : 'ja'
  const annotations = translatorNotes(article)
  const before = position > 0 ? result[position - 1] : undefined
  const after = position >= 0 ? result[position + 1] : undefined
  const back = notePath('', query, { focus: article.key })
  const resume = query.has('resume')
  const go = (a: NoteArticle) => notePath(a.key, query)
  useEffect(() => applyNoteSeo(article), [article, locale])
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.repeat ||
        document.querySelector('dialog[open], [aria-modal="true"]') ||
        (e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable]'))
      )
        return
      const adjacent = e.key === 'ArrowLeft' ? before : e.key === 'ArrowRight' ? after : undefined
      const path = adjacent ? notePath(adjacent.key, query) : e.key === 'Escape' ? back : ''
      if (path) {
        e.preventDefault()
        navigate(path)
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [before, after, back, query])
  useLayoutEffect(() => {
    const paper = content.current!
    const length = () =>
      Math.max(0, paper.getBoundingClientRect().bottom + window.scrollY - window.innerHeight)
    const mark = resume ? bookmark() : undefined
    const initial = mark?.key === article.key ? mark.ratio : 0
    window.scrollTo(0, initial * length())
    paper.querySelector('h1')?.focus({ preventScroll: true })
    let last = -1
    const update = () => {
      const distance = length()
      const ratio = distance ? Math.min(1, Math.max(0, window.scrollY / distance)) : 1
      if (progress.current) progress.current.value = ratio
      if (Math.round(ratio * 100) === last) return
      last = Math.round(ratio * 100)
      save(BOOKMARK, JSON.stringify({ key: article.key, ratio }))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(paper)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [article.key, resume])
  function resize(value: number) {
    setSize(value)
    save(SIZE, String(value))
  }
  let figure = 0
  return (
    <>
      <div className="notes-tools">
        <div>
          <NoteLink path={back} className="btn btn-ghost btn-sm notes-back" label={t('notes.back')}>
            <Icon name="gallery" size={17} />
            <span>{t('notes.contents')}</span>
          </NoteLink>
          <div className="segmented" role="group" aria-label={t('notes.language')}>
            {(['zh', 'ja', 'pair'] as const).map((lang) => (
              <button
                key={lang}
                className={lang === language ? 'active' : ''}
                aria-pressed={lang === language}
                onClick={() => {
                  setLanguage(lang)
                  save(LANG, lang)
                }}
              >
                {t(`notes.${lang}`)}
              </button>
            ))}
          </div>
          <div className="notes-size">
            <button
              className="icon-btn"
              disabled={size <= 15}
              aria-label={t('notes.smaller')}
              title={t('notes.smaller')}
              onClick={() => resize(size - 2)}
            >
              A<Icon name="minus" size={12} />
            </button>
            <button
              className="icon-btn"
              disabled={size >= 23}
              aria-label={t('notes.larger')}
              title={t('notes.larger')}
              onClick={() => resize(size + 2)}
            >
              A<Icon name="plus" size={12} />
            </button>
          </div>
          {position >= 0 && (
            <nav aria-label={t('notes.nav')}>
              <button
                className="icon-btn"
                disabled={!before}
                aria-label={t('notes.previous')}
                title={t('notes.previous') + ' (←)'}
                onClick={() => before && navigate(go(before))}
              >
                <Icon name="left" size={18} />
              </button>
              <span>
                {position + 1} / {result.length}
              </span>
              <button
                className="icon-btn"
                disabled={!after}
                aria-label={t('notes.next')}
                title={t('notes.next') + ' (→)'}
                onClick={() => after && navigate(go(after))}
              >
                <Icon name="right" size={18} />
              </button>
            </nav>
          )}
        </div>
        <progress ref={progress} max={1} aria-label={t('notes.progress')} />
      </div>
      <article className={'notes-paper notes-' + language} ref={content} style={{ fontSize: size }}>
        <header>
          <div className="notes-byline">
            <time dateTime={article.date}>{article.date}</time>
            <span>{t(`notes.${article.tag}`)}</span>
          </div>
          <h1 lang={primary} tabIndex={-1}>
            {article.title[primary]}
          </h1>
          {language === 'pair' && <p lang="zh">{article.title.zh}</p>}
          <div className="notes-author">
            <span>{t('notes.credit')}</span>
            <a href={article.url} target="_blank" rel="noopener noreferrer">
              {t('notes.original')} ↗
            </a>
          </div>
        </header>
        {language !== 'ja' && <Annotation notes={annotations.get(-1)} />}
        {article.blocks.map((block, i) => {
          if (block.type === 'image') figure++
          return (
            <div key={i} className={block.spaceBefore ? 'notes-block notes-spaced' : 'notes-block'}>
              {block.type === 'p' ? (
                <TextBlock block={block} language={language} />
              ) : (
                <figure>
                  <button
                    style={{ width: 'min(' + block.w + 'px, ' + (82 * block.w) / block.h + 'vh)' }}
                    aria-label={t('notes.enlarge') + ' · ' + t('notes.art', { n: figure })}
                    onClick={() => setExpanded(block)}
                  >
                    <img
                      width={block.w}
                      height={block.h}
                      loading={i > 3 ? 'lazy' : 'eager'}
                      src={noteImageUrl(block, true)}
                      alt={block[primary] || t('notes.art', { n: figure })}
                    />
                    <Icon name="expand" size={18} />
                  </button>
                  {(block.ja || block.zh) && (
                    <figcaption>
                      <TextBlock block={block} language={language} />
                    </figcaption>
                  )}
                  {language !== 'ja' && block.handwriting && (
                    <div className="notes-handwriting">
                      <span>{t('notes.handwriting')}</span>
                      <span lang="zh">{block.handwriting}</span>
                    </div>
                  )}
                </figure>
              )}
              {language !== 'ja' && <Annotation notes={annotations.get(i)} />}
            </div>
          )
        })}
        <footer>
          {language !== 'ja' && <p>{t('notes.translation')}</p>}
          <button className="btn btn-ghost btn-sm" onClick={() => window.scrollTo(0, 0)}>
            <Icon name="up" size={16} />
            {t('notes.top')}
          </button>
        </footer>
      </article>
      <nav className="notes-neighbors" aria-label={t('notes.nav')}>
        {before && (
          <NoteLink path={go(before)}>
            <small>
              <Icon name="left" size={14} />
              {t('notes.previous')}
            </small>
            <strong lang={primary}>{before.title[primary]}</strong>
          </NoteLink>
        )}
        {after && (
          <NoteLink path={go(after)} className="notes-next">
            <small>
              {t('notes.next')}
              <Icon name="right" size={14} />
            </small>
            <strong lang={primary}>{after.title[primary]}</strong>
          </NoteLink>
        )}
      </nav>
      {expanded && (
        <Lightbox
          image={expanded}
          label={expanded[primary] || article.title[primary]}
          close={() => setExpanded(undefined)}
        />
      )}
    </>
  )
}

function TextBlock({ block, language }: { block: NoteBlock; language: NoteLanguage }) {
  const link = block.type === 'p' ? block.links?.[0]?.url : undefined
  return (
    <>
      {(['ja', 'zh'] as const).map((lang) => {
        if ((language !== 'pair' && lang !== language) || !block[lang]) return null
        return (
          <p key={lang} lang={lang}>
            {link ? (
              <a href={link} target="_blank" rel="noopener noreferrer">
                {block[lang]} ↗
              </a>
            ) : (
              block[lang]
            )}
          </p>
        )
      })}
    </>
  )
}

function Annotation({ notes }: { notes?: NoteFootnote[] }) {
  const { t } = useI18n()
  return (
    <>
      {notes?.map((n) => (
        <details key={n.term} className="notes-annotation">
          <summary>
            {t('notes.annotation')} · <span lang="zh">{n.term}</span>
          </summary>
          <p lang="zh">{n.text}</p>
          {n.url && (
            <a href={n.url} target="_blank" rel="noopener noreferrer">
              {t('notes.reference')} ↗
            </a>
          )}
        </details>
      ))}
    </>
  )
}

function Lightbox({ image, label, close }: { image: NoteImage; label: string; close: () => void }) {
  const { t } = useI18n()
  const ref = useModalDialog()
  const [zoom, setZoom] = useState(false)
  return createPortal(
    <dialog
      ref={ref}
      className="notes-lightbox"
      aria-label={label}
      onKeyDown={containDialogKeys}
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <button
        data-initial-focus
        className="icon-btn"
        aria-label={t('common.close')}
        onClick={close}
      >
        <Icon name="close" size={20} />
      </button>
      <button
        className={zoom ? 'notes-zoomed' : ''}
        aria-label={t('notes.enlarge')}
        aria-pressed={zoom}
        onClick={() => setZoom(!zoom)}
      >
        <img alt={label} src={noteImageUrl(image, true)} />
      </button>
    </dialog>,
    document.body,
  )
}
